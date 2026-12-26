import { studioSeats, studioLayout } from './studioVisual.js';
import { lerp, smooth } from './freelancerAnimation.js';

// World-space isometric geometry; no baked image of the office.
const studioProject=(x,y,z=0)=>[420+.76*(x-y),230+.38*(x+y)-z];
let sequence=0;
export function createIsoOffice({project=studioProject,stations:configuredSeats=null,canvasWidth=1000,canvasHeight=720,hintX=490,hintY=718,layout=studioLayout}={}){
const P=project;
const shade=(c,d)=>{const a=n=>Math.max(0,Math.min(255,n+d));return(a(c>>16&255)<<16)|(a(c>>8&255)<<8)|a(c&255)};
const poly=(g,ps,c,a=1)=>{g.fillStyle(c,a).beginPath().moveTo(...ps[0]);ps.slice(1).forEach(p=>g.lineTo(...p));g.closePath().fillPath()};
const line=(g,ps,c,w=1,a=1)=>{g.lineStyle(w,c,a).beginPath().moveTo(...ps[0]);ps.slice(1).forEach(p=>g.lineTo(...p));g.strokePath()};
const floor=(g,x,y,w,d,z,c,a=1)=>poly(g,[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c,a);
const wallX=(g,x,y,w,z,h,c,a=1)=>poly(g,[P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c,a);
const wallY=(g,x,y,d,z,h,c,a=1)=>poly(g,[P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],c,a);
const box=(g,x,y,w,d,z,h,c)=>{wallX(g,x,y+d,w,z,h,shade(c,-31));wallY(g,x+w,y,d,z,h,shade(c,-47));floor(g,x,y,w,d,z+h,shade(c,8));line(g,[P(x,y+d,z+h),P(x+w,y+d,z+h),P(x+w,y,z+h)],shade(c,25),.8,.65)};
const oval=(g,x,y,w,h,c,a=1)=>g.fillStyle(c,a).fillEllipse(x,y,w,h);
const dot=(g,x,y,r,c,a=1)=>g.fillStyle(c,a).fillCircle(x,y,r);
const glow=(g,x,y,r,c,a=.13)=>{for(let i=10;i>0;i--)dot(g,x,y,r*i/10,c,a/10)};
const shadow=(g,x,y,w,d)=>{const [a,b]=P(x+w/2,y+d/2);oval(g,a,b+4,(w+d)*.83,(w+d)*.26,0x151b23,.27);oval(g,a,b+3,(w+d)*.68,(w+d)*.16,0x161b22,.24)};
const limb=(g,a,b,w,c)=>{line(g,[a,b],shade(c,-15),w+1);dot(g,...a,w/2,c);line(g,[a,b],c,w);dot(g,...b,w*.44,c)};
const seats=[
  {x:112,y:56,founder:true},
  {x:265,y:126},{x:407,y:126},{x:549,y:126},
  {x:265,y:306},{x:407,y:306},{x:549,y:306}
];
const palettes={founder:0x435f70,junior:0x8c9da1,middle:0x476879,senior:0x8b7c65,pm:0xa18b69,marketer:0x826b7c};
return class IsoOfficeRoom{
  constructor(scene,state){
    this.scene=scene;this.state=state;this.iso={P,shade,poly,line,floor,wallX,wallY,box,oval,dot,glow,shadow};this.container=scene.add.container();this.layers=[];this.textures=[];this.id=++sequence;
    this.motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
    this.panel=document.querySelector('#panel');this.lastFrame=-1;this.feedbackUntil=0;this.completedUntil=0;this.clicked=0;this.signature='';
    this.environment=this.layer();this.architecture();this.cache(this.environment,'office');
    this.wallSign();
    this.weather=this.layer();this.board=this.layer();this.decor=this.layer();this.addBoardLabel();
    // Furniture, screens, bodies and head images remain separate Phaser objects.
    this.stations=(configuredSeats??seats).map((s,i)=>{const base=this.layer(),screen=this.layer(),body=this.layer();this.desk(base,s);this.cache(base,'desk-'+i);
      const head=scene.add.image(0,0,s.founder?'freelancer-head':'studio-head-'+((i-1)%6+1)).setOrigin(.64,.5);head.setScale(32/head.height);this.container.add(head)
      return {...s,screen,body,head,role:null,zone:null};});
    this.effects=this.layer();this.reward=this.label('',0,0,20,'#b9e5bf').setVisible(false);
    this.hint=this.label('',hintX,hintY,14,'#9fb5c3');
    this.stations.forEach((s,i)=>{const [x,y]=P(s.x+57,s.y+12,100);s.hitX=x;s.hitY=y;s.zone=scene.add.zone(0,0,1,1).setInteractive({useHandCursor:true});s.zone.on('pointerdown',()=>{this.clicked=i;window.dispatchEvent(new CustomEvent('laptop-click'))})});
    this.panelObserver=new MutationObserver(()=>this.setLayout());this.panelObserver.observe(this.panel,{attributes:true,attributeFilter:['class']});
    this.panelResize=new ResizeObserver(()=>this.setLayout());this.panelResize.observe(this.panel);
    this.setLayout(true);this.update(scene.time.now,true);
  }
  layer(){const g=this.scene.add.graphics();this.container.add(g);this.layers.push(g);return g}
  label(t,x,y,size,color='#b5d3d5',angle=0){const node=this.scene.add.text(x,y,t,{fontFamily:'system-ui',fontSize:size+'px',fontStyle:'650',color}).setOrigin(.5).setAngle(angle);this.container.add(node);return node}
  addBoardLabel(){this.label('ПЛАН РАБОТ',...P(190,19,143),10,'#e1e9e3',26)}
  cache(g,name){
    const id='studio-'+this.id+'-'+name, canvas=document.createElement('canvas');canvas.width=canvasWidth;canvas.height=canvasHeight;
    g.generateTexture(canvas,canvasWidth,canvasHeight);
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),pixels=ctx.getImageData(0,0,canvasWidth,canvasHeight).data;
    let x0=canvasWidth-1,y0=canvasHeight-1,x1=0,y1=0;for(let y=0;y<canvasHeight;y++)for(let x=0;x<canvasWidth;x++)if(pixels[(y*canvasWidth+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
    const cropped=document.createElement('canvas');cropped.width=Math.max(1,x1-x0+1);cropped.height=Math.max(1,y1-y0+1);cropped.getContext('2d').drawImage(canvas,x0,y0,cropped.width,cropped.height,0,0,cropped.width,cropped.height);
    this.scene.textures.addCanvas(id,cropped);const p=this.scene.add.image(x0,y0,id).setOrigin(0);this.container.addAt(p,this.container.getIndex(g)+1);g.setVisible(false);this.textures.push(id)
  }
  wallSign(){
    // Project the whole sign onto the left wall: baseline follows the wall,
    // while glyph uprights stay vertical instead of rotating with the baseline.
    const width=134,height=126,canvas=document.createElement('canvas');
    canvas.width=width*2;canvas.height=height*2;
    const ctx=canvas.getContext('2d');ctx.scale(2,2);
    ctx.transform(1,-.5,0,1,5,65);
    ctx.strokeStyle='#c2eaff';ctx.fillStyle='#c2eaff';ctx.lineWidth=2.3;
    ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor='#69b9e3';ctx.shadowBlur=5;
    ctx.beginPath();ctx.moveTo(49,4);ctx.lineTo(39,12);ctx.lineTo(49,20);
    ctx.moveTo(67,2);ctx.lineTo(57,22);
    ctx.moveTo(75,4);ctx.lineTo(85,12);ctx.lineTo(75,20);ctx.stroke();
    ctx.font='700 14px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('CODE STUDIO',62,38);
    const id='studio-'+this.id+'-sign';this.scene.textures.addCanvas(id,canvas);
    const [x,y]=P(4,109,119);
    const sign=this.scene.add.image(x,y,id).setOrigin(.5).setDisplaySize(width,height);
    this.container.add(sign);this.textures.push(id);
  }
  architecture(){
    const g=this.environment;
    for(let i=12;i>0;i--)oval(g,490,463,860+i*10,450+i*8,0x070c15,.025);
    box(g,0,0,690,530,-17,17,0x665045);
    for(let y=0;y<530;y+=29)for(let x=0;x<690;){let w=Math.min((x===0&&Math.floor(y/29)%2?44:86),690-x),n=(x*11+y*17)%19-9;floor(g,x+.5,y+.5,w-1,Math.min(28,529-y),0,shade(0x987454,n));line(g,[P(x+3,y+17),P(x+w-4,y+17)],0x5d4838,.65,.3);x+=w}
    wallY(g,0,0,530,0,181,0x48515d);wallX(g,0,0,690,0,181,0x394857);
    floor(g,-7,0,7,530,181,0x929ca2);floor(g,-7,-7,697,7,181,0x9ca5aa);
    wallY(g,1,0,530,0,9,0x7d8485);wallX(g,0,1,690,0,9,0x7c8689);
    // Warm brick accent on the left, quiet blue glass on the rear wall.
    for(let z=18;z<169;z+=13)for(let y=(z/13%2>1?-17:0);y<278;y+=35){const yy=Math.max(2,y),d=Math.min(34,278-yy);if(d>4)wallY(g,2,yy,d,z,11,shade(0x806055,((y*7+z*13)%23)-11))}
    this.window(g,277,348);
    // Bookshelf and storage, task board, indoor greenery and lounge.
    for(let z=37;z<155;z+=39){box(g,7,196,31,86,z,5,0xa37e57);for(let i=0;i<5;i++)box(g,9,201+i*15,23,11,z+5,16+(i*7)%12,[0x8caba9,0xc0ad8e,0x768da0,0x9b7363,0x637b77][i])}
    box(g,7,196,31,5,0,150,0x785b45);box(g,7,277,31,5,0,150,0x785b45);
    shadow(g,15,79,44,103);box(g,7,24,46,148,0,50,0x716657);box(g,5,22,50,152,50,6,0xa18262);
    for(let y=34;y<165;y+=48){wallY(g,55,y,40,9,34,0x635d55);line(g,[P(56,y+14,32),P(56,y+27,32)],0xa9aea2,2)}
    // Framed office planning board (text and progress marks are live above).
    box(g,128,6,122,10,57,102,0x2d3e4c);wallX(g,133,17,112,62,92,0xb7bcb4);box(g,125,23,8,7,0,62,0x45535b);box(g,245,23,8,7,0,62,0x45535b);
    floor(g,226,103,450,382,1,0x555966);floor(g,233,110,436,368,2,0x687075);floor(g,242,119,418,350,2,0x555e68);
    for(let y=129;y<466;y+=17)line(g,[P(249,y,3),P(656,y,3)],0x899097,.55,.18);
    // Lounge along the long wall, coffee table on a separate little rug.
    floor(g,12,343,186,174,2,0x6d7069);floor(g,20,351,170,158,3,0x858477);
    shadow(g,18,358,67,140);box(g,19,355,61,148,3,24,0x354956);box(g,19,355,17,148,27,42,0x354454);box(g,36,359,43,13,27,27,0x3f515e);box(g,36,488,43,13,27,27,0x3f515e);
    for(let y=375;y<480;y+=37){box(g,38,y,39,34,27,13,0x576a75);box(g,35,y,12,34,40,25,0x495b68)}
    box(g,47,384,13,28,48,17,0xc3a36a);
    shadow(g,101,405,78,59);for(const x of [104,166])for(const y of [407,452])box(g,x,y,5,5,2,29,0x5e493a);box(g,97,399,83,64,29,7,0xa17a55);box(g,106,407,27,18,36,3,0x8f9ea1);box(g,145,430,23,16,36,4,0xc0b292);
    // Small hanging plant softens the shelves and carries the warm room palette.
    box(g,9,244,20,20,155,8,0x966d50);
    for(let i=0;i<8;i++){let [px,py]=P(20,254+i*2,167),end=py+13+(i%3)*9;line(g,[[px,py],[px+Math.sin(i)*7,end]],0x557657,1.8);oval(g,px+Math.sin(i)*8,end,8,5,[0x658f63,0x87a671,0x527f58][i%3])}
    this.plant(g,56,315,14);this.plant(g,649,42,17);this.plant(g,198,480,12);this.plant(g,664,500,18);
    this.lamp(g,20,490);this.lamp(g,652,66);
    // Warm lamps at the shelves and seating corner; cool window spill.
    for(let i=0;i<7;i++){const a=7-i;wallY(g,3,300+i*5,170-i*12,15+i*4,120-i*12,0xffbb78,.015);wallX(g,285+i*10,3,330-i*20,13+i*5,115-i*10,0x9ac4e5,.009);}
    const [lx,ly]=P(42,114,80);glow(g,lx,ly,33,0xffd69a,.17);line(g,[[lx,ly],[lx,ly-24],[lx+7,ly-28]],0xa78a65,2);poly(g,[[lx+2,ly-28],[lx+13,ly-28],[lx+18,ly-16],[lx-3,ly-16]],0xf0cd91);

    // Light spilling onto the timber and rug.
    for(let i=0;i<8;i++){floor(g,20+i*3,312+i*3,174-i*10,190-i*9,3,0xffc882,.013);floor(g,280+i*8,20+i*8,355-i*13,130-i*10,3,0x80b5db,.013)}
  }
  window(g,x,w){
    wallX(g,x,2,w,38,127,0x182634);
    wallX(g,x+5,3,w-10,43,117,0x36536c);
    for(let i=0;i<12;i++){let b=x+8+i*28,h=33+(i*29)%65;wallX(g,b,5,24,45,h,shade(0x263e52,i%3*4));for(let z=51;z<45+h-4;z+=10)for(let j=3;j<21;j+=8)if((i+j+z)%4)wallX(g,b+j,6,4,z,4,(i+z)%3?0xe0b57d:0x77a4bb,.8)}
    for(let j=0;j<4;j++)wallX(g,x+j*w/3-2,8,5,38,127,0x84949b);
    wallX(g,x,9,w,38,6,0x87969b);wallX(g,x,9,w,160,6,0x98a0a1);wallX(g,x,10,w,95,4,0x768a93);
    for(let z=133;z<160;z+=4)wallX(g,x,12,w,z,2,0x536673,.96);
    box(g,x-4,2,w+8,17,32,6,0xa0a7a5);
  }
  plant(g,x,y,r){shadow(g,x-r,y-r,r*2,r*2);const [px,py]=P(x,y);poly(g,[[px-r,py-16],[px+r,py-16],[px+r*.68,py],[px-r*.68,py]],0x818b87);oval(g,px,py-16,r*2,r*.76,0xb0b6af);oval(g,px,py-17,r*1.6,r*.57,0x403e38);for(let i=0;i<7;i++){const a=i*2.39,xx=px+Math.cos(a)*r*1.25,yy=py-24-r*(1.15+i%3*.45);line(g,[[px,py-19],[xx,yy]],0x5c815e,2);oval(g,xx,yy,r*1.16,r*.8,[0x557c56,0x81a06d,0x728c59][i%3])}}
  lamp(g,x,y){const [px,py]=P(x,y);oval(g,px,py,22,10,0x3b4146);line(g,[[px,py],[px,py-71],[px+10,py-78]],0xa08263,2.4);glow(g,px+12,py-64,55,0xffc57d,.28);poly(g,[[px+4,py-82],[px+20,py-82],[px+26,py-59],[px-2,py-59]],0xe3b777);oval(g,px+12,py-59,28,8,0xffdca0)}
  desk(g,s){
    const{x,y}=s;shadow(g,x,y,114,114);
    for(const a of [x+4,x+105])for(const b of [y+5,y+62])box(g,a,b,6,6,0,57,0x514943);
    box(g,x+85,y+4,26,62,5,52,0x70685d);for(let z=17;z<54;z+=12)line(g,[P(x+88,y+67,z),P(x+108,y+67,z)],0x494848,1.5);
    box(g,x,y,116,72,57,7,0x9a7553);box(g,x,y,116,72,64,3,0xc09a70);
    for(let i=0;i<4;i++)line(g,[P(x+3,y+8+i*12,67.1),P(x+113,y+8+i*12,67.1)],0x8e6d4d,.7,.25);
    // Monitor feet and keyboard sit on the same tabletop as the hands.
    box(g,x+38,y+16,40,20,67,2,0x35424d);box(g,x+55,y+20,6,6,69,12,0x45515c);
    box(g,x+25,y+9,66,5,81,39,0x263641);wallX(g,x+28,y+15,60,84,33,0x1e3c52);line(g,[P(x+27,y+15,119),P(x+90,y+15,119)],0x778893,1.3);
    box(g,x+36,y+42,45,19,67,2,0x33414b);for(let i=0;i<7;i++)for(let j=0;j<3;j++)floor(g,x+39+i*5.4,y+44+j*5,4,3.8,70,0x778286,.66);
    box(g,x+89,y+43,11,16,67,3,0x42545a);
    box(g,x+8,y+42,21,16,67,2,0xd1c4a8);
    const [cx,cy]=P(x+12,y+18,67);oval(g,cx,cy,11,5,0x332a28,.35);poly(g,[[cx-5,cy-10],[cx+5,cy-10],[cx+4,cy],[cx-4,cy]],0xc9c8b7);oval(g,cx,cy-10,10,5,0xe0d9c4);oval(g,cx,cy-10,6,3,0x775541);
    // Chair and wheels are visible even when the station is empty.
    const q=x+58,r=y+96;shadow(g,q-20,r-20,40,40);
    for(let i=0;i<5;i++){let a=i*2*Math.PI/5;line(g,[P(q,r,7),P(q+19*Math.cos(a),r+19*Math.sin(a),4)],0x34434c,3);dot(g,...P(q+19*Math.cos(a),r+19*Math.sin(a),4),3,0x19262f)}
    line(g,[P(q,r,7),P(q,r,29)],0x43545d,5);box(g,q-16,r-14,32,29,28,7,0x465964);
  }
  drawBoard(){
    const g=this.board;g.clear();const done=this.state.purchases.has('studio-processes'),active=this.state.activeContract;
    // Status stickers are illustrative, not extra progression counters.
    wallX(g,139,18,99,137,12,0x71898b);for(let i=0;i<4;i++){let z=126-i*17;wallX(g,139,18,8,z,8,0x667d80);wallX(g,141,19,4,z+2,4,done&&i<3?0x7dda96:i===0&&active?0x79aacf:0xbfc4b7);wallX(g,152,18,53-i*5,z+4,2,0x536265);wallX(g,215,18,17,z,9,[0xbfc49a,0xd8b37c,0x9bb7ba,0xb9a68c][i])}
    const u=this.state.purchases;const d=this.decor;d.clear();
    if(u.has('studio-crm')){box(d,70,18,47,20,49,6,0x849794);wallX(d,73,40,40,57,30,0x253d4a);for(let i=0;i<4;i++)wallX(d,77,41,20+(i%3)*6,80-i*5,2,0x91c5b8)}
    if(u.has('studio-ads')){wallY(d,5,31,74,25,41,0x2d495a);wallY(d,6,37,62,31,28,0x648f94);for(let i=0;i<4;i++)wallY(d,7,44+i*13,8,34,8+i*4,0xc6d4ad)}
    if(u.has('studio-cloud')){box(d,628,70,40,40,0,59,0x394c5b);for(let z=8;z<52;z+=11){wallX(d,631,111,34,z,7,0x223342);wallX(d,635,112,5,z+2,3,0x8ad8ae)}}
    if(u.has('studio-sales')){box(d,27,176,35,27,0,46,0x38545c);wallY(d,63,179,21,25,16,0x1c3741);line(d,[P(34,190,46),P(34,190,62)],0x899ca1,2.8);dot(d,...P(34,190,63),4,0x92e4b7)}
  }
  sync(){
    const roles=studioSeats(this.state.staff,6),u=this.state.purchases;
    const signature=JSON.stringify([roles,[...u].filter(x=>x.startsWith('studio-')).sort(),!!this.state.activeContract]);
    if(signature===this.signature)return false;
    this.signature=signature;this.stations.forEach((s,i)=>s.role=i===0?'founder':roles[i-1]);this.drawBoard();return true;
  }
  drawPerson(s,i,t,active,reduced,celebrate){
    const g=s.body;g.clear();const x=s.x+58,y=s.y+96,p=reduced?0:t/1000+i*2.37,role=s.role;
    s.head.setVisible(Boolean(role));if(!role){box(g,x-16,y+11,32,5,36,33,0x354752);line(g,[P(x-13,y+16,66),P(x+13,y+16,66)],0x687a80,1.4);return}
    const skin=[0xdcb393,0xc99a7e,0xe1bda0,0xb8886e][i%4],cloth=palettes[role]||palettes.junior;
    const lean=active?4+(reduced?0:Math.sin(p*.9)*1.5):reduced?0:Math.sin(p*.6)*2,breath=reduced?0:Math.sin(p*1.8)*.9;
    const shoulderY=y-13-lean,shoulderZ=75+breath,head=P(x+(reduced?0:Math.sin(p*.7)*1.0),shoulderY-2,shoulderZ+22);
    for(const side of [-1,1]){
      const hip=P(x+side*8,y-5,38),knee=P(x+side*10,y-28,37),ankle=P(x+side*10,y-21,6),toe=P(x+side*10,y-34,4);
      limb(g,hip,knee,11,0x34434d);limb(g,knee,ankle,9,0x34434d);limb(g,ankle,toe,8,0x202c35);line(g,[[ankle[0],ankle[1]+3],[toe[0],toe[1]+3]],0x9da2a0,1.2,.7);
    }
    const arm=side=>{const tap=active&&!reduced?Math.sin(p*15+side*1.5)*1.5:0,lift=celebrate&&!reduced&&side>0?Math.sin(Math.PI*celebrate)*18:0;
      const a=P(x+side*13,shoulderY,shoulderZ-3),b=P(x+side*17,y-18,65+tap*.3),c=P(x+side*11,y-42+(active?0:8),72+tap+lift);
      limb(g,a,b,10,shade(cloth,side<0?14:-7));limb(g,b,c,8,cloth);dot(g,...c,3.5,skin)};
    arm(-1);
    poly(g,[P(x-10,y-5,39),P(x+10,y-5,39),P(x+15,shoulderY,shoulderZ-5),P(x+9,shoulderY,shoulderZ),P(x-9,shoulderY,shoulderZ),P(x-15,shoulderY,shoulderZ-5)],cloth);
    line(g,[P(x-9,y-5,45),P(x-12,shoulderY,shoulderZ-7)],shade(cloth,34),1.2,.65);arm(1);
    // Neck, head and hairstyle follow the same shoulder joint as the arms.
    const [nx,ny]=P(x,shoulderY,shoulderZ+5);oval(g,nx,ny,9,11,shade(skin,-9));
    // Soft shaded independent head sprite, with the neck hidden by the collar.
    s.head.setPosition(...head);
    const [hx,hy]=P(x,shoulderY,shoulderZ+3);poly(g,[[hx-11,hy+2],[hx-15,hy+7],[hx-10,hy+15],[hx,hy+17],[hx+9,hy+7],[hx+5,hy+3]],shade(cloth,-17));line(g,[[hx-12,hy+5],[hx-9,hy+12],[hx,hy+15]],shade(cloth,25),1.2,.65);
    for(const side of [-1,1])line(g,[P(x+side*18,y+4,36),P(x+side*18,y+3,51),P(x+side*18,y-12,51)],0x52636c,3);
    box(g,x-17,y+12,34,5,36,37,0x354752);wallX(g,x-14,y+18,28,40,28,0x4e626c);line(g,[P(x-12,y+18,64),P(x+12,y+18,64)],0x819398,1.2);
  }
  drawScreen(s,i,t,active,reduced){
    const g=s.screen;g.clear();if(!s.role)return;
    const x=s.x,y=s.y,p=reduced?0:t/1000+i*1.93,cycle=Math.floor(p*(active?2.3:.24));
    wallX(g,x+29,y+16,58,84,33,0x28465a);
    for(let k=0;k<6;k++){const w=11+(k*17+cycle*7+i*4)%35;wallX(g,x+32+(k%3)*3,y+17,w,110-k*4.25,1.6,[0x85c3bd,0x91aecd,0xe1b382,0xaabb8c][(k+i)%4],.9)}
    if(reduced||Math.floor(p*1.7)%2===0)wallX(g,x+74,y+17,2,88,4,0xcce3db);
    const[cx,cy]=P(x+12,y+18,81);if(!reduced){for(let j=0;j<2;j++){let v=(p*.4+j*.5)%1;line(g,[[cx+j*2,cy-v*8],[cx+Math.sin(p+j)*2,cy-v*8-4]],0xd9d8c6,1,(1-v)*.25)}}
  }
  setLayout(immediate=false){
    const width=this.scene.scale.width,height=this.scene.scale.height,open=!this.panel.classList.contains('hidden'),desktop=width>820;
    this.layoutTo=layout({width,height,panelOpen:open,panelWidth:this.panel.offsetWidth,panelTop:this.panel.offsetTop,eventOnLeft:open&&(this.panel.classList.contains('event-window')||this.panel.classList.contains('company-event-window')),active:Boolean(this.state.activeContract)});
    if(immediate||!this.layoutFrom||this.motion?.matches){this.layoutFrom={...this.layoutTo};this.layoutStart=null;this.container.setPosition(this.layoutTo.x,this.layoutTo.y).setScale(this.layoutTo.scale)}
    else{this.layoutFrom={x:this.container.x,y:this.container.y,scale:this.container.scaleX};this.layoutStart=this.scene.time.now}
    document.documentElement.classList.toggle('studio-compact-sheet',open&&!desktop&&this.panel.offsetTop<210);
    this.panel.inert=!open;this.hint.setVisible(!open);this.hint.setFontSize(Math.max(14,12/this.layoutTo.scale));this.reward.setFontSize(Math.max(20,15/this.layoutTo.scale));
    this.stations.forEach(s=>s.zone.input.enabled=!(open&&!desktop));this.layoutHits();
  }
  layoutHits(){const k=this.container.scaleX;this.stations.forEach(s=>{s.zone.setPosition(this.container.x+s.hitX*k,this.container.y+s.hitY*k).setSize(60*k,55*k);s.zone.input.hitArea.setTo(0,0,60*k,55*k)})}
  feedback(){this.feedbackUntil=this.scene.time.now+500;this.update(this.scene.time.now,true)}
  completed(earned){this.feedbackUntil=0;this.completedUntil=this.scene.time.now+2100;this.reward.setText(Number.isFinite(earned)?'+'+Math.round(earned).toLocaleString('ru-RU')+' ₽':'Контракт выполнен');this.update(this.scene.time.now,true)}
  update(t,force=false){
    if(this.layoutStart!=null){const p=this.motion?.matches?1:smooth((t-this.layoutStart)/260),a=this.layoutFrom,b=this.layoutTo;this.container.setPosition(lerp(a.x,b.x,p),lerp(a.y,b.y,p)).setScale(lerp(a.scale,b.scale,p));this.layoutHits();if(p===1)this.layoutStart=null}
    const activeNow=Boolean(this.state.activeContract);if(activeNow!==this.lastActive){this.lastActive=activeNow;this.setLayout()}
    const changed=this.sync(),reduced=Boolean(this.motion?.matches),frame=Math.floor(t/(reduced?400:60));if(!force&&!changed&&frame===this.lastFrame)return;this.lastFrame=frame;
    const active=!!this.state.activeContract,celebrate=t<this.completedUntil?1-(this.completedUntil-t)/2100:0;
    this.updateAmbient(t,reduced);
    this.stations.forEach((s,i)=>{this.drawScreen(s,i,t,active,reduced);this.drawPerson(s,i,t,active,reduced,celebrate)});
    this.effects.clear();const g=this.effects;
    if(t<this.feedbackUntil){const s=this.stations[this.clicked]||this.stations[0],a=(this.feedbackUntil-t)/500;glow(g,s.hitX,s.hitY,37,0x9de8e7,a*.28);this.reward.setVisible(true).setText(this.feedbackText()).setPosition(s.hitX,s.hitY-28).setAlpha(a)}
    else if(t<this.completedUntil){const s=this.stations[0];this.reward.setVisible(true).setPosition(s.hitX,s.hitY-35-celebrate*16).setAlpha(1-celebrate*.4)}
    else this.reward.setVisible(false).setAlpha(1);
    this.drawRoomEffects(g,t,reduced);
    const status=this.statusText(active);
    if(this.hint.text!==status)this.hint.setText(status);
    this.hint.setVisible(!active&&this.panel.classList.contains('hidden'));
  }
  updateAmbient(t,reduced){
    this.weather.clear();if(!reduced){for(let j=0;j<20;j++){const x=282+(j*43)%333,z=48+((j*23-t*(.007+(j%3)*.002))%77+77)%77;if(Math.abs(z-95)>5)line(this.weather,[P(x,12,z),P(x+1.5,12,z-7)],0xb1ccda,.7,.22)}for(let i=0;i<5;i++){let x=295+i*61,z=59+i%3*13;wallX(this.weather,x,11,4,z,4,Math.sin(t/5000+i)>0?0xe4c28b:0x385068,.72)}}
  }
  drawRoomEffects(g,t,reduced){
    if(this.state.purchases.has('studio-cloud'))for(let i=0;i<4;i++)dot(g,...P(637,112,10+11*i),2,0x8ee5ba,reduced?.9:.55+.4*Math.sin(t/350+i));
  }
  statusText(active){return active?'Контракт выполняется · нажимай на любой монитор':`Команда: ${this.state.employeeCount}/6 · выбери контракт в «Работа»`;}
  feedbackText(){return '−0,3 с'}
  destroy(){this.panelObserver.disconnect();this.panelResize.disconnect();this.panel.inert=false;document.documentElement.classList.remove('studio-compact-sheet');this.stations.forEach(s=>s.zone.destroy());this.container.destroy(true);for(const id of this.textures)this.scene.textures.remove(id)}
}

}
export const StudioRoom=createIsoOffice();
