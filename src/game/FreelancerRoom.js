// A presentation-only isometric room. Nothing here changes the economy or save format.
// Every purchased prop and working state is derived from the existing GameState.
const project = (x, y, z = 0) => [500 + .87 * (x - y), 238 + .44 * (x + y) - z];
const P = project;
let roomSequence = 0;
const mix = (color, delta) => {
  const c = n => Math.max(0, Math.min(255, n + delta));
  return (c(color >> 16 & 255) << 16) | (c(color >> 8 & 255) << 8) | c(color & 255);
};
function polygon(g, points, color, alpha = 1, stroke = null) {
  g.fillStyle(color, alpha).beginPath().moveTo(...points[0]);
  points.slice(1).forEach(p => g.lineTo(...p)); g.closePath().fillPath();
  if (stroke !== null) { g.lineStyle(1, stroke, .65).strokePath(); }
}
function line(g, pts, color, width = 1, alpha = 1) {
  g.lineStyle(width, color, alpha).beginPath().moveTo(...pts[0]);
  pts.slice(1).forEach(p => g.lineTo(...p)); g.strokePath();
}
function plane(g, x,y,w,d,z,color,alpha=1) { polygon(g,[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],color,alpha); }
function box(g,x,y,w,d,z,h,color, edge = false) {
  const a=P(x,y,z),b=P(x+w,y,z),c=P(x+w,y+d,z),e=P(x,y+d,z);
  const A=P(x,y,z+h),B=P(x+w,y,z+h),C=P(x+w,y+d,z+h),E=P(x,y+d,z+h);
  polygon(g,[e,c,C,E],mix(color,-32),1,edge?mix(color,-45):null);
  polygon(g,[b,c,C,B],mix(color,-51),1,edge?mix(color,-65):null);
  polygon(g,[A,B,C,E],mix(color,8),1,edge?mix(color,-29):null);
}
function wallX(g,x,y,w,z,h,color,alpha=1) {polygon(g,[P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],color,alpha);}
function wallY(g,x,y,d,z,h,color,alpha=1) {polygon(g,[P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],color,alpha);}
function oval(g,x,y,w,h,color,alpha=1) {g.fillStyle(color,alpha).fillEllipse(x,y,w,h);}
function disk(g,x,y,r,color,alpha=1) {g.fillStyle(color,alpha).fillCircle(x,y,r);}
function shadow(g,x,y,w,d) {const [px,py]=P(x+w/2,y+d/2,0);oval(g,px,py+5,(w+d)*.9,(w+d)*.28,0x151720,.24);oval(g,px,py+2,(w+d)*.72,(w+d)*.17,0x151720,.23);}
function glow(g,x,y,r,color,strength=.16){for(let i=40;i>=1;i--)disk(g,x,y,r*i/40,color,strength/40);}
function makeLayer(scene, parent) {const g=scene.add.graphics();parent.add(g);return g;}

export class FreelancerRoom {
  constructor(scene, state) {
    this.scene=scene;this.state=state;this.container=scene.add.container(0,0);
    this.motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
    this.lastFrame=-1;this.clickUntil=0;this.completedUntil=0;
    this.texturePrefix=`freelancer-room-${++roomSequence}`;this.cachedLayers=new Map();
    this.panel=document.querySelector('#panel');this.panelObserver=new MutationObserver(()=>this.setLayout());this.panelObserver.observe(this.panel,{attributes:true,attributeFilter:['class']});
    this.floor=makeLayer(scene,this.container);this.drawArchitecture();
    this.wallObjects=makeLayer(scene,this.container);this.drawWalls();
    this.ambient=makeLayer(scene,this.container);this.drawAmbient();
    this.furniture=makeLayer(scene,this.container);this.drawFurniture();
    this.desk=makeLayer(scene,this.container);this.drawDesk();
    this.character=makeLayer(scene,this.container);
    this.front=makeLayer(scene,this.container);this.drawForeground();
    // Cache separate static vector layers to individual textures. Dynamic character,
    // rain, steam, screen graphics and input remain live Phaser objects.
    this.cacheLayer('environment',[this.floor,this.wallObjects,this.ambient,this.furniture]);
    this.cacheLayer('desk',[this.desk]);this.cacheLayer('front',[this.front]);
    this.effects=makeLayer(scene,this.container);
    this.reward=scene.add.text(0,0,'',{fontFamily:'system-ui',fontSize:'22px',fontStyle:'700',color:'#b8e3b1',backgroundColor:'#1f3a35',padding:{x:10,y:6}}).setOrigin(.5).setVisible(false);this.container.add(this.reward);
    this.caption=scene.add.text(500,676,'',{fontFamily:'system-ui',fontSize:'14px',color:'#9cb0c4',fontStyle:'500'}).setOrigin(.5);this.container.add(this.caption);
    this.setLayout();
    this.hit=scene.add.zone(0,0,1,1).setInteractive({useHandCursor:true});
    this.hit.on('pointerdown',()=>this.click());this.hit.on('pointerover',()=>{this.hover=true;}); this.hit.on('pointerout',()=>{this.hover=false;});
    this.layoutHit();this.update(0,true);
  }
  cacheLayer(name,layers){
    const key=`${this.texturePrefix}-${name}`; const cached=this.cachedLayers.get(name);
    // Composite the immutable environment once, keep equipment and foreground separate.
    // Tight alpha bounds avoid repeatedly blending a full room-sized transparent desk layer.
    const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=700;
    for(const g of layers){g.setVisible(true);g.generateTexture(canvas,1000,700);g.setVisible(false);}
    const ctx=canvas.getContext('2d',{willReadFrequently:true});const pixels=ctx.getImageData(0,0,1000,700).data;
    let x0=999,y0=699,x1=0,y1=0;for(let y=0;y<700;y++)for(let x=0;x<1000;x++){if(pixels[(y*1000+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
    const w=Math.max(1,x1-x0+1),h=Math.max(1,y1-y0+1);const cropped=document.createElement('canvas');cropped.width=w;cropped.height=h;cropped.getContext('2d').drawImage(canvas,x0,y0,w,h,0,0,w,h);
    if(cached)this.scene.textures.remove(key);
    this.scene.textures.addCanvas(key,cropped);
    if(cached){cached.bitmap.setTexture(key).setPosition(x0,y0);}
    else{const bitmap=this.scene.add.image(x0,y0,key).setOrigin(0);this.container.addAt(bitmap,this.container.getIndex(layers.at(-1))+1);this.cachedLayers.set(name,{key,bitmap});}
  }
  setLayout(){
    const width=this.scene.scale.width,height=this.scene.scale.height;
    // Leave room for top HUD and the contract card below; on phones, use full width.
    const open=!this.panel.classList.contains('hidden'), desktop=width>640;
    const eventOnLeft=open&&desktop&&this.panel.classList.contains('event-window');
    const areaW=open&&desktop?Math.max(320,width-455):width;
    const areaH=open&&!desktop?Math.max(160,height-this.panel.getBoundingClientRect().height):height;
    const reserve=desktop?116:122;
    const scale=Math.min((areaW-18)/840,Math.max(120,areaH-reserve)/700,1.30);
    const safe=Math.max(.12,open&&!desktop?Math.min(scale,.145):scale);
    const left=open&&!desktop?areaW*.78-500*safe:(areaW-1000*safe)/2+(eventOnLeft?width-areaW:0);
    const top=open&&!desktop?57:Math.max(32,(areaH-700*safe-35)/2);
    this.container.setScale(safe).setPosition(left,top);
    this.reward.setFontSize(Math.max(22,16/safe));
    this.caption.setFontSize(Math.max(14,13/safe)).setWordWrapWidth((areaW-28)/safe,true).setAlign('center');
    this.caption.setVisible(!(open&&!desktop));this.layoutHit();if(this.hit)this.hit.input.enabled=!(open&&!desktop);
  }
  layoutHit(){if(!this.hit)return;const [x,y]=P(329,96,98),s=this.container.scaleX;this.hit.setPosition(this.container.x+x*s,this.container.y+y*s).setSize(140*s,112*s);this.hit.input.hitArea.setTo(0,0,140*s,112*s);}
  drawArchitecture(){
    const g=this.floor;
    // A very soft ambient halo behind the cutaway keeps the art separated from the HUD.
    for(let i=20;i>=1;i--)oval(g,500,355,48*i,32*i,0x405668,.011);
    // Floating cutaway foundation and timber floor, individually shaded planks.
    for(let i=10;i>=1;i--) { const [x,y]=P(240,210);oval(g,x,y+21,800+i*15,390+i*9,0x080e17,.025); }
    box(g,0,0,480,420,-19,18,0x514339,true);
    for(let y=0;y<420;y+=30){for(let x=0;x<480;){const w=Math.min(88-((y/30)%2)*37*(x===0),480-x);const n=((x*43+y*19)%23)-11;plane(g,x+.5,y+.5,w-1,29,0,mix(0x916a4e,n));line(g,[P(x+5,y+22),P(x+w-4,y+22)],0x5b4538,.6,.35);if(w>18){line(g,[P(x+7,y+6),P(x+w*.6,y+6),P(x+w-5,y+8)],0xd3a56e,.65,.27);line(g,[P(x+11,y+17),P(x+w*.6,y+17)],0x5c4235,.7,.25);}x+=w;}}
    // Two perpendicular walls with thickness, cornice and skirting.
    wallY(g,0,0,420,0,196,0x33465a);wallX(g,0,0,480,0,196,0x465467);
    wallY(g,0,0,420,0,8,0x71808b);wallX(g,0,0,480,0,8,0x75808b);
    plane(g,-7,0,7,420,196,0x8e9ba3);plane(g,-7,-7,487,7,196,0x9ca5ac);
    wallX(g,-7,420,7,0,196,0x89969f);wallY(g,480,-7,7,0,196,0x83909c);
    // Distant warm light on right wall and blue shadows on left.
    for(let i=0;i<32;i++){const z=i*6;wallX(g,0,1,480,z,6,0x111c29,.065*(1-i/32));wallY(g,1,0,420,z,6,0x142738,.08*(1-i/32));}
    for(let i=0;i<12;i++){const delta=(12-i)*7;wallX(g,260-delta,2,130+2*delta,35-delta*.22,110+delta*.44,0xf4c48a,.012);}
    for(let i=0;i<30;i++){wallX(g,i*16,0,16,8,188,mix(0x9a8b78,-Math.floor(Math.abs(i-18)*2)),.09);}
    for(let i=0;i<28;i++){wallY(g,0,i*15,15,8,188,0x141d2a,.035+i*.002);}
    // Woven rug with nested borders, fringe, and a quiet geometric motif.
    plane(g,92,155,248,207,1,0x39464d);plane(g,98,161,236,195,2,0x506660);plane(g,106,169,220,179,2,0x435c58);plane(g,116,179,200,159,2,0x526862);
    for(let i=0;i<16;i++){line(g,[P(113+i*13,155,1),P(113+i*13,147,1)],0xaaa18b,1,.6);line(g,[P(113+i*13,361,1),P(113+i*13,369,1)],0xaaa18b,1,.6);}
    for(let i=0;i<4;i++){const x=139+i*44,y=242;polygon(g,[P(x,y-20,2),P(x+20,y,2),P(x,y+20,2),P(x-20,y,2)],0x607a70,.5);}
  }
  drawWalls(){
    const g=this.wallObjects;
    // Window on the left wall: whole assembly is drawn in world-space, not a backdrop.
    wallY(g,1,41,173,45,131,0x202c3b);wallY(g,2,48,159,51,119,0x365877);
    for(let i=0;i<12;i++)wallY(g,3,48,159,51+i*9.9,10,mix(0x2a455e,Math.floor(i*1.6)));
    // City silhouettes and lit windows behind rain.
    [ [53,22,44],[75,16,64],[91,28,40],[119,25,78],[146,19,55],[166,16,71],[183,22,35] ].forEach(([y,d,h],i)=>{wallY(g,4,y,d,53,h, i%2?0x20364b:0x263e54);for(let z=59;z<53+h-5;z+=12)for(let k=4;k<d-2;k+=8)if((z+k+i)%3!==0)wallY(g,5,y+k,3,z,3,(z+k)%2?0xf3cb8b:0x82bed1,.7);});
    wallY(g,7,45,5,45,131,0x8e9a9b);wallY(g,7,207,5,45,131,0x8e9a9b);wallY(g,7,45,167,45,6,0xb4bab7);wallY(g,7,45,167,170,6,0xb4bab7);
    wallY(g,9,125,5,51,119,0x99a8ad);wallY(g,9,48,159,109,4,0x99a8ad);box(g,0,39,13,181,42,6,0x9b9b8d);
    // Curtain rod and softly folded linen curtains.
    // A slim sill radiator below the window.
    wallY(g,5,72,114,8,31,0x707e83);for(let i=0;i<12;i++)wallY(g,7,74+i*9,6,11,26,0x8c999d);line(g,[P(9,72,39),P(9,186,39)],0xb0b7b2,1.4);
    line(g,[P(13,36,185),P(13,219,185)],0xc5b6a1,3);
    for(let i=0;i<4;i++){wallY(g,14,39+i*5,5,45,136,mix(0x8a9b9b,i%2?12:-12));wallY(g,14,195+i*5,5,45,136,mix(0x8a9b9b,i%2?12:-12));}
    // Right wall floating shelving; book spines are vertical, with warm wood shelf.
    box(g,208,3,132,22,138,7,0x976f50);box(g,217,5,6,16,124,14,0x655346);box(g,320,5,6,16,124,14,0x655346);
    [0x7d8f8a,0x996c57,0xd1ad78,0x536e83,0x9d8e6e,0x74667c,0x658383].forEach((c,i)=>box(g,218+i*13,6,10,16,145,20+(i*7)%12,c,true));
    box(g,319,7,16,15,145,17,0x9c7658); const [px,py]=P(327,14,166);disk(g,px-3,py,8,0x5e8a68);disk(g,px+4,py-7,7,0x9bb388);disk(g,px+8,py,6,0x7f9d79);
    // Framed geometric art and a personal 'things to do' note board.
    wallX(g,58,2,68,107,70,0x513f33);wallX(g,62,3,60,111,62,0xc0ad8e);wallX(g,67,4,50,116,52,0x5b7182);
    polygon(g,[P(67,4,116),P(90,4,155),P(117,4,116)],0x9a866d);polygon(g,[P(84,4,116),P(108,4,145),P(117,4,116)],0xd3c0a3);
    wallX(g,369,3,59,103,54,0x4e3f36);wallX(g,373,4,51,107,46,0x9a8062);
    [[379,132,0xdec99d],[402,124,0xb8c9bc],[380,111,0xcbbb99]].forEach(([x,z,c])=>wallX(g,x,5,18,z,15,c));
  }
  drawAmbient(){const g=this.ambient; // Light spill on the floor, made of translucent projected planes.
    for(let j=0;j<7;j++)polygon(g,[P(12,65+j*4,1),P(140+j*8,83+j*3,1),P(210+j*7,172+j*8,1),P(12,190+j*2,1)],0x87c9e6,.023);
    for(let j=0;j<6;j++)polygon(g,[P(259-j*4,32,1),P(420+j*6,48,1),P(426+j*6,175+j*7,1),P(235-j*6,120+j*8,1)],0xf2bc73,.025);
  }
  drawFurniture(){const g=this.furniture;
    // Bed against the left wall, layered bedding and pillow.
    shadow(g,15,232,115,171);box(g,19,234,98,162,0,14,0x795b44,true);box(g,21,236,94,158,14,18,0xbaafa1);box(g,18,231,102,7,0,47,0x805b43,true);
    box(g,25,247,85,40,32,11,0xc6c7bc);box(g,24,290,88,103,32,10,0x667e8c);box(g,24,290,88,16,42,4,0x899ca1);for(let i=0;i<5;i++)line(g,[P(29+i*16,310,43),P(29+i*16,388,43)],0xa9bbc0,1,.22);
    // Beside the bed: bedside cabinet, book, and small analogue clock.
    shadow(g,135,333,49,49);box(g,136,331,47,47,0,37,0x886345,true);box(g,134,329,51,51,37,5,0xa9835b);box(g,143,337,32,21,42,4,0xa6a27d);box(g,145,339,29,18,46,2,0x596f75);const [cx,cy]=P(171,337,47);disk(g,cx,cy-7,8,0x333f49);disk(g,cx,cy-7,6,0xd1bc92);line(g,[[cx,cy-12],[cx,cy-7],[cx+3,cy-6]],0x684e3b,1.5);
    // Desk-side plant behind the workstation.
    this.plant(g,446,42,17,47);
  }
  plant(g,x,y,r,ht){shadow(g,x-r,y-r,r*2,r*2);const [px,py]=P(x,y,0);oval(g,px,py-4,r*2,r*.92,0x594a44); polygon(g,[[px-r,py-17],[px+r,py-17],[px+r*.73,py],[px-r*.73,py]],0x94735e);oval(g,px,py-17,r*2,r*.85,0xba9477);oval(g,px,py-18,r*1.55,r*.56,0x463d35);for(let i=0;i<7;i++){const a=i*2.39,yoff=ht*(.6+(i%3)*.14),xoff=Math.cos(a)*r*1.35;line(g,[[px,py-20],[px+xoff,py-20-yoff]],0x58745a,2);oval(g,px+xoff,py-20-yoff,r*(.9+i%2*.3),r*.65,[0x64896b,0x86a37b,0x496e58][i%3]);}}
  drawDesk(){const g=this.desk;g.clear();const u=this.state.purchases;const laptop=u.has('laptop2'),monitor=u.has('monitor');
    shadow(g,236,36,178,88);
    for(const [x,y] of [[244,43],[402,43],[244,113],[402,113]])box(g,x,y,9,9,0,66,0x53504a);
    box(g,233,34,186,91,64,10,0x9e754e,true);box(g,233,34,186,91,74,3,0xba9162);
    // Drawer and cable tray.
    box(g,367,43,43,72,17,46,0x755b49,true);for(let z=28;z<=57;z+=15)line(g,[P(370,116,z),P(405,116,z)],0x453e39,1.5);
    // Work laptop: display stands upright on its actual keyboard plane.
    const lx=291,ly=58,lw=laptop?67:60;
    box(g,lx,ly,lw,39,77,4,laptop?0x8d99a1:0x465565,true);
    wallX(g,lx,ly,lw,81,laptop?47:40,0x192a38);wallX(g,lx+3,ly+1,lw-6,84,laptop?40:33,0x24445a);
    line(g,[P(lx,ly,81),P(lx,ly,121+(laptop?7:0)),P(lx+lw,ly,121+(laptop?7:0))],laptop?0xa9b8c2:0x546574,2);
    for(let row=0;row<4;row++)for(let col=0;col<10;col++)plane(g,lx+4+col*(lw-8)/10,ly+5+row*4.5,(lw-8)/10-1,3.3,82,0x273440);
    plane(g,lx+lw*.35,ly+25,lw*.3,9,82,0x7c8990,.9);
    if(monitor){box(g,366,49,33,23,77,3,0x535d62);box(g,379,53,6,6,80,17,0x3e4c54);wallX(g,350,48,68,97,46,0x152633);wallX(g,354,49,60,101,38,0x25445a);}
    // Desk lamp: a copper articulated arm, cone shade, warm luminous edge.
    const [a,b]=P(250,53,78),[c,d]=P(246,46,132),[e,f]=P(269,56,145);oval(g,a,b,24,10,0x514a44);line(g,[[a,b-2],[c,d],[e,f]],0x574839,5);line(g,[[a,b-4],[c,d-2],[e,f-2]],0xc8a36e,2);polygon(g,[[e-6,f-5],[e+9,f-1],[e+13,f+18],[e-13,f+12]],0xb18a57);oval(g,e,f+14,27,9,0xffdb94,.95);glow(g,e,f+20,72,0xffba70,.30);polygon(g,[[e-12,f+16],[e+12,f+20],P(301,108,77),P(235,100,77)],0xffc777,.08);for(let j=7;j>=1;j--){const [tx,ty]=P(268,72,77);oval(g,tx,ty,13*j,6*j,0xffc77d,.028);}
    // Mug, notebook, closed reference book and pencil.
    const [mx,my]=P(275,106,77);oval(g,mx,my,15,6,0x372b25,.6);polygon(g,[[mx-7,my-13],[mx+7,my-13],[mx+6,my],[mx-6,my]],0xb5b7a3);oval(g,mx,my-13,14,6,0xe4ded0);oval(g,mx,my-13,10,3.5,0x72503b);line(g,[[mx+7,my-10],[mx+11,my-9],[mx+11,my-4],[mx+6,my-3]],0xd7d3c4,2);
    box(g,367,89,29,21,77,3,u.has('experience1')?0x769888:0x536f80);plane(g,369,91,25,17,81,0xd4c9a9);line(g,[P(371,95,82),P(392,95,82)],0x869395,1);line(g,[P(380,91,83),P(388,105,83)],0xd0a367,2);
    if(u.has('dev1')){box(g,366,77,26,10,77,3,0x8c785f);plane(g,368,78,22,8,81,0x9fb7aa);}
    if(this.state.automation){box(g,423,71,29,32,0,48,0x314959,true);box(g,426,74,23,26,48,2,0x557183);for(let z=8;z<=40;z+=9){wallX(g,425,103,25,z,5,0x172b3b);wallX(g,430,104,4,z+1,2,0x78bda5);}}
    if(this.cachedLayers.has('desk'))this.cacheLayer('desk',[g]);
  }
  drawForeground(){const g=this.front;this.plant(g,385,365,23,67);}
  click(){window.dispatchEvent(new CustomEvent('laptop-click'));this.clickUntil=this.scene.time.now+500;this.update(this.scene.time.now,true);}
  completed(earned){this.completedUntil=this.scene.time.now+1800;this.reward.setText(Number.isFinite(earned)?`+${Number(earned).toLocaleString('ru-RU')} ₽`:'Заказ выполнен');}
  update(time,force=false){
    const reduced=this.motion?.matches;const frame=Math.floor(time/(reduced?500:100));if(!force&&frame===this.lastFrame)return;this.lastFrame=frame;
    const state=this.state, active=Boolean(state.activeContract), intensive=active&&time<this.clickUntil;
    const g=this.character;g.clear();
    const phase=reduced?0:time/1000,working=active||(!reduced&&Math.floor(phase/12)%2===0),rest=!active&&!working;
    const breathing=reduced?0:Math.sin(phase*2)*.65;
    const typing=reduced?0:Math.sin(phase*(intensive?22:14))*1.65;
    // Seat and joints are expressed in the same x/y/z space as the desk, not screen offsets.
    // Hips sit on the chair, knees bend below the worktop, shoes touch the floor, shoulders
    // sit above the keyboard, and each elbow has a distinct bend as the forearms type.
    const cx=322,seatY=140,seatZ=43,lean=rest?7:0;
    const floor=P(cx,seatY,0);
    oval(g,floor[0],floor[1]+4,61,23,0x151b20,.27);
    // Five-point swivel base with caster wheels; the chair is firmly on the floor.
    for(let i=0;i<5;i++){const angle=i*2*Math.PI/5+.3,foot=P(cx+22*Math.cos(angle),seatY+22*Math.sin(angle),4);
      line(g,[P(cx,seatY,7),foot],0x293740,4);oval(g,foot[0],foot[1]+2,10,5,0x171f28);oval(g,foot[0]-1,foot[1]+1,5,2,0x52636c,.8);}
    line(g,[P(cx,seatY,7),P(cx,seatY,seatZ-6)],0x3f515b,7);
    box(g,cx-20,seatY-17,40,34,seatZ-8,8,0x394b54,true);
    // Bent legs (hips -> knees -> ankles). Shoes point toward the desk and rest at z=0.
    for(const side of [-1,1]){
      const hip=P(cx+side*10,seatY-3,seatZ+1),knee=P(cx+side*13,107,39),ankle=P(cx+side*13,111,5),toe=P(cx+side*13,97,4);
      const contact=P(cx+side*13,103,0);oval(g,contact[0],contact[1]+1,19,7,0x211c1b,.39);
      const jeans=side<0?0x344653:0x425969;
      line(g,[hip,knee,ankle],0x22343e,15);line(g,[hip,knee,ankle],jeans,12);disk(g,knee[0],knee[1],5.5,jeans);
      line(g,[ankle,toe],0x172531,10);oval(g,toe[0]+1,toe[1],9,6,0x263645);line(g,[[ankle[0],ankle[1]+4],[toe[0],toe[1]+4]],0x819091,2,.75);
    }
    const neck=P(cx,seatY-13+lean,101+breathing);
    const torso=[P(cx-13,seatY-2,seatZ+8),P(cx+13,seatY-2,seatZ+8),P(cx+22,seatY-10+lean,88+breathing),P(cx+13,seatY-12+lean,99+breathing),P(cx-14,seatY-12+lean,99+breathing),P(cx-22,seatY-10+lean,88+breathing)];
    polygon(g,torso,0x376d78,1,0x254751);polygon(g,[torso[0],torso[4],torso[5],P(cx-7,seatY-2,seatZ+9)],0x4d8991);polygon(g,[torso[1],torso[2],torso[3],P(cx+5,seatY-8+lean,seatZ+12)],0x2a5665,.9);
    // Hoodie hem and seam, visible below the shoulders when leaning forward.
    line(g,[P(cx-11,seatY+2,seatZ+12),P(cx+10,seatY+2,seatZ+12)],0x264f5a,3);line(g,[P(cx,seatY+1,seatZ+13),P(cx,seatY-8+lean,89+breathing)],0x6a9ca0,1,.4);
    for(const side of [-1,1]){
      const upper=P(cx+side*19,seatY-10+lean,91+breathing),elbow=P(cx+side*21,rest?seatY+1:126,rest?68:74+typing*side*.2),wrist=rest?P(cx+side*13,seatY-15,seatZ+13):P(cx+side*13,84+(side===1?2:0),82+typing*side);
      const sleeve=side<0?0x4a8791:0x396f7b;
      line(g,[upper,elbow,wrist],0x254b56,12);line(g,[upper,elbow,wrist],sleeve,10);disk(g,elbow[0],elbow[1],5,sleeve);
      const hand=rest?P(cx+side*13,seatY-17,seatZ+13):P(cx+side*13,78+(side===1?2:0),82+typing*side);
      line(g,[wrist,hand],side<0?0xe0b28f:0xd19b79,7);oval(g,hand[0],hand[1],8,5,side<0?0xe8c0a0:0xd7a588);
      line(g,[[hand[0]+2,hand[1]-1],[hand[0]+4,hand[1]-2]],0x9d715b,1,.65);
    }
    // Neck, hood and head: a 3/4 rear view looking towards the laptop, not at the camera.
    oval(g,neck[0],neck[1]+5,23,11,0x204c59);oval(g,neck[0]-2,neck[1]+3,21,10,0x4f8a91);oval(g,neck[0]+2,neck[1]-2,11,13,0xc99675);
    const head=P(cx+1,seatY-15+lean,117+breathing);
    oval(g,head[0],head[1],29,32,0xc79273);oval(g,head[0]+3,head[1]-1,25,29,0xe0b08b);
    oval(g,head[0]-4,head[1]-4,27,29,0x483633);oval(g,head[0]-5,head[1]-9,24,17,0x654b3f);
    polygon(g,[[head[0]-15,head[1]-3],[head[0]-8,head[1]+7],[head[0]+1,head[1]+11],[head[0]+8,head[1]+4],[head[0]+12,head[1]-6],[head[0]+4,head[1]-14]],0x493932);
    line(g,[[head[0]-12,head[1]-7],[head[0]-6,head[1]-10],[head[0]+2,head[1]-8]],0x89654e,1.4,.75);
    oval(g,head[0]+10,head[1]+3,7,10,0xd4a37e);line(g,[[head[0]+10,head[1]+1],[head[0]+11,head[1]+4]],0xa9765d,1.25);
    // Side armrests and the padded backrest sit behind the lower back, not under it.
    for(const side of [-1,1]){const support=P(cx+side*24,seatY+6,seatZ),arm=P(cx+side*24,seatY+5,seatZ+21),tip=P(cx+side*24,seatY-13,seatZ+21);line(g,[support,arm,tip],0x2c3c45,4);line(g,[arm,tip],0x53646c,5);}
    const chairBack=[P(cx-21,seatY+19,seatZ+5),P(cx+21,seatY+19,seatZ+5),P(cx+20,seatY+17,80),P(cx+15,seatY+16,85),P(cx-15,seatY+16,85),P(cx-20,seatY+17,80)];
    polygon(g,chairBack,0x283b45,1,0x162831);polygon(g,[P(cx-17,seatY+20,seatZ+10),P(cx+17,seatY+20,seatZ+10),P(cx+16,seatY+18,79),P(cx-16,seatY+18,79)],0x465b63);
    line(g,[P(cx-14,seatY+18,76),P(cx+14,seatY+18,76)],0x74898b,1.5,.7);line(g,[P(cx-14,seatY+20,seatZ+14),P(cx+14,seatY+20,seatZ+14)],0x354953,1.2,.8);
    this.drawEffects(time,phase,working,intensive,reduced);
    const status=time<this.completedUntil?'Заказ выполнен':active?(intensive?'Интенсивная работа':'Работа над заказом'):(state.automation?'Автоматизация работает · +50 ₽/сек':'Свободное время');
    this.caption.setText(active?`${status} · нажимайте на ноутбук`:`${status} · выберите заказ в разделе «Работа»`);
  }
  drawEffects(time,phase,working,intensive,reduced){const g=this.effects;g.clear();
    const laptop=this.state.purchases.has('laptop2'),lw=laptop?67:60,lines=laptop?7:6;
    // A code editor follows each monitor's perspective. The text is artwork, not fake game metrics.
    const colors=[0x92c4c0,0xe2b080,0x83aacc,0xa3bd8f];for(let i=0;i<lines;i++){const shift=working?Math.floor(phase*(intensive?5:1.5)):0;const len=12+((i*17+shift*7)%Math.floor(lw-22));const z=111+(laptop?6:0)-i*4.4;wallX(g,297+(i%3)*3,60,len,z,1.6,colors[(i+shift)%4],.9);}
    if(this.state.purchases.has('monitor')){for(let i=0;i<6;i++)wallX(g,358+(i%2)*2,50,22+((i*11+Math.floor(phase))%25),134-i*5,2,colors[i%4],.8);}
    // Rain on glass and steam appear only when motion is enabled.
    if(!reduced){for(let i=0;i<20;i++){const y=55+(i*37)%140,z=55+(i*31-phase*22+10000)%109;line(g,[P(10,y,z),P(10,y+2,z-9)],0x9cc8d8,.75,.32);}const [x,y]=P(275,106,77);for(let i=0;i<3;i++){let p=(phase*.52+i/3)%1;line(g,[[x+i*3-3,y-17-p*20],[x+i*3-4+Math.sin(phase*2+i)*3,y-22-p*20],[x+i*3-1,y-27-p*20]],0xdcd5c7,1.4,(1-p)*.33);}}
    if(this.state.automation){const [x,y]=P(437,104,38);glow(g,x,y,9,0x9ae3a7,.25);disk(g,x,y,2.4,0xa2e3b2,reduced?1:.65+.35*Math.sin(phase*3));}
    if(this.hover||time<this.clickUntil){const [x,y]=P(321,71,112);glow(g,x,y,58,0x80e0f0,time<this.clickUntil?.20:.09);}
    this.reward.setVisible(time<this.completedUntil);if(time<this.completedUntil){const [x,y]=P(329,96,135);const p=1-(this.completedUntil-time)/1800;this.reward.setPosition(x,y-34-(reduced?0:p*25)).setAlpha(reduced?1:1-p*.4);}
  }
  destroy(){this.panelObserver?.disconnect();this.hit?.destroy();this.container?.destroy(true);for(const {key} of this.cachedLayers.values())this.scene.textures.remove(key);this.cachedLayers.clear();}
}
