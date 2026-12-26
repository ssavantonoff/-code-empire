import { freelancerPose, smooth, lerp, coffeeCupPosition, mobileRoomLayout } from './freelancerAnimation.js';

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
function limb(g,a,b,width,color) {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1,nx=-dy/length,ny=dx/length;
  disk(g,a[0],a[1],width*.49,mix(color,-18));
  polygon(g,[[a[0]+nx*width*.5,a[1]+ny*width*.5],[b[0]+nx*width*.39,b[1]+ny*width*.39],[b[0]-nx*width*.39,b[1]-ny*width*.39],[a[0]-nx*width*.5,a[1]-ny*width*.5]],color);
  disk(g,b[0],b[1],width*.39,color);
  line(g,[[a[0]-nx*width*.27,a[1]-ny*width*.27],[b[0]-nx*width*.22,b[1]-ny*width*.22]],mix(color,25),1.2,.65);
}
function cup(g,x,y,lift) {
  if(lift<.05)oval(g,x,y,15,6,0x372b25,.32);
  polygon(g,[[x-7,y-13],[x+7,y-13],[x+6,y],[x-6,y]],0xb5b7a3);
  oval(g,x,y-13,14,6,0xe4ded0);oval(g,x,y-13,10,3.5,0x72503b);
  line(g,[[x-7,y-10],[x-11,y-9],[x-11,y-4],[x-6,y-3]],0xd7d3c4,2);
}
const blendPoint=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function softGlow(g,x,y,r,color,strength){for(let i=8;i>0;i--)disk(g,x,y,r*i/8,color,strength/8);}
function makeLayer(scene, parent) {const g=scene.add.graphics();parent.add(g);return g;}

export class FreelancerRoom {
  constructor(scene, state) {
    this.scene=scene;this.state=state;this.container=scene.add.container(0,0);
    this.motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
    this.lastFrame=-1;this.clickUntil=0;this.completedUntil=0;this.idleSince=scene.time.now;this.wasActive=false;this.pose=null;this.lastPoseAt=scene.time.now;
    this.texturePrefix=`freelancer-room-${++roomSequence}`;this.cachedLayers=new Map();
    this.panel=document.querySelector('#panel');this.panelObserver=new MutationObserver(()=>this.setLayout());this.panelObserver.observe(this.panel,{attributes:true,attributeFilter:['class']});
    this.panelResize=new ResizeObserver(()=>this.setLayout());this.panelResize.observe(this.panel);
    this.floor=makeLayer(scene,this.container);this.drawArchitecture();
    this.wallObjects=makeLayer(scene,this.container);this.drawWalls();
    this.ambient=makeLayer(scene,this.container);this.drawAmbient();
    this.furniture=makeLayer(scene,this.container);this.drawFurniture();
    this.weather=makeLayer(scene,this.container);
    this.seatedBase=makeLayer(scene,this.container);
    this.desk=makeLayer(scene,this.container);this.drawDesk();
    this.screen=makeLayer(scene,this.container);
    this.character=makeLayer(scene,this.container);
    // Independent approved character sprite, following the existing head pose.
    // The global preloaded texture outlives the room, not its display object.
    this.head=scene.add.image(0,0,'freelancer-head').setOrigin(.64,.5);
    this.head.setScale(38/this.head.height);this.container.add(this.head);
    this.front=makeLayer(scene,this.container);this.drawForeground();
    // Cache separate static vector layers to individual textures. Dynamic character,
    // rain, steam, screen graphics and input remain live Phaser objects.
    this.cacheLayer('environment',[this.floor,this.wallObjects,this.ambient,this.furniture]);
    this.cacheLayer('desk',[this.desk]);this.cacheLayer('front',[this.front]);
    this.effects=makeLayer(scene,this.container);
    this.reward=scene.add.text(0,0,'',{fontFamily:'system-ui',fontSize:'22px',fontStyle:'700',color:'#b8e3b1',backgroundColor:'#1f3a35',padding:{x:10,y:6}}).setOrigin(.5).setVisible(false);this.container.add(this.reward);
    this.caption=scene.add.text(500,676,'',{fontFamily:'system-ui',fontSize:'14px',color:'#9cb0c4',fontStyle:'500'}).setOrigin(.5);this.container.add(this.caption);
    this.clickLabel=scene.add.text(0,0,'Ускорение +0,3 с',{fontFamily:'system-ui',fontSize:'19px',fontStyle:'700',color:'#b8e4ed',backgroundColor:'#1f3540',padding:{x:8,y:4}}).setOrigin(.5).setVisible(false);this.container.add(this.clickLabel);
    this.setLayout(true);
    this.hit=scene.add.zone(0,0,1,1).setInteractive({useHandCursor:true});
    this.hit.on('pointerdown',()=>this.click());this.hit.on('pointerover',()=>{this.hover=true;}); this.hit.on('pointerout',()=>{this.hover=false;});
    this.layoutHit();this.update(scene.time.now,true);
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
  setLayout(immediate=false){
    const width=this.scene.scale.width,height=this.scene.scale.height;
    const open=!this.panel.classList.contains('hidden'), desktop=width>820;
    const eventOnLeft=open&&desktop&&this.panel.classList.contains('event-window');
    const areaW=open&&desktop?Math.max(260,width-this.panel.offsetWidth-26):width;
    const areaH=open&&!desktop?Math.max(0,this.panel.offsetTop):height;
    const reserve=desktop?116:122;
    const scale=Math.min((areaW-18)/840,Math.max(86,areaH-(open&&!desktop?52:reserve))/700,1.30);
    const target=desktop?{x:(areaW-1000*Math.max(.12,scale))/2+(eventOnLeft?width-areaW:0),y:Math.max(32,(height-700*Math.max(.12,scale)-35)/2),scale:Math.max(.12,scale)}:mobileRoomLayout({width,height,sheetTop:open?areaH:null});
    const {x:left,y:top,scale:safe}=target;
    document.documentElement.classList.toggle('freelancer-compact-sheet',open&&!desktop&&areaH<200);
    const old=this.layoutTarget;
    if(!old||immediate||this.motion?.matches){
      this.layoutTarget=target;this.layoutStart=null;this.container.setScale(safe).setPosition(left,top);this.layoutHit();
    }else if(Math.abs(old.x-left)+Math.abs(old.y-top)+Math.abs(old.scale-safe)*100>.8){
      this.layoutStart={x:this.container.x,y:this.container.y,scale:this.container.scaleX,time:this.scene.time.now};this.layoutTarget=target;
    }
    this.panel.inert=!open;
    this.reward.setFontSize(Math.max(22,16/safe));
    this.caption.setFontSize(Math.max(14,13/safe)).setWordWrapWidth((areaW-28)/safe,true).setAlign('center');
    this.captionAllowed=!(open&&!desktop);this.caption.setVisible(this.captionAllowed&&!this.state.activeContract);
    if(this.hit)this.hit.input.enabled=!(open&&!desktop);
  }
  animateLayout(time){
    if(!this.layoutStart)return;
    const a=this.layoutStart,b=this.layoutTarget,p=this.motion?.matches?1:smooth((time-a.time)/260);
    this.container.setPosition(lerp(a.x,b.x,p),lerp(a.y,b.y,p)).setScale(lerp(a.scale,b.scale,p));this.layoutHit();
    if(p===1)this.layoutStart=null;
  }
  layoutHit(){if(!this.hit)return;const [x,y]=P(329,76,100),s=this.container.scaleX;this.hit.setPosition(this.container.x+x*s,this.container.y+y*s).setSize(105*s,104*s);this.hit.input.hitArea.setTo(0,0,105*s,104*s);}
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
    if(laptop){line(g,[P(lx+3,ly+38,82),P(lx+lw-3,ly+38,82)],0xd3dadb,1.3);disk(g,...P(lx+lw-5,ly+34,82),1.6,0x9ce3b9);}
    if(monitor){box(g,366,49,33,23,77,3,0x535d62);box(g,379,53,6,6,80,17,0x3e4c54);wallX(g,350,48,68,97,46,0x152633);wallX(g,354,49,60,101,38,0x25445a);}
    // Desk lamp: a copper articulated arm, cone shade, warm luminous edge.
    const [a,b]=P(250,53,78),[c,d]=P(246,46,132),[e,f]=P(269,56,145);oval(g,a,b,24,10,0x514a44);line(g,[[a,b-2],[c,d],[e,f]],0x574839,5);line(g,[[a,b-4],[c,d-2],[e,f-2]],0xc8a36e,2);polygon(g,[[e-6,f-5],[e+9,f-1],[e+13,f+18],[e-13,f+12]],0xb18a57);oval(g,e,f+14,27,9,0xffdb94,.95);glow(g,e,f+20,72,0xffba70,.30);polygon(g,[[e-12,f+16],[e+12,f+20],P(301,108,77),P(235,100,77)],0xffc777,.08);for(let j=7;j>=1;j--){const [tx,ty]=P(268,72,77);oval(g,tx,ty,13*j,6*j,0xffc77d,.028);}
    // Mug, notebook, closed reference book and pencil.

    box(g,367,89,29,21,77,3,u.has('experience1')?0x769888:0x536f80);plane(g,369,91,25,17,81,0xd4c9a9);line(g,[P(371,95,82),P(392,95,82)],0x869395,1);line(g,[P(380,91,83),P(388,105,83)],0xd0a367,2);
    if(u.has('dev1')){
      // A reference book and notes visibly mark the programming skill upgrade.
      box(g,353,98,27,17,77,5,0x50736e,true);plane(g,355,100,23,13,83,0x89b0a3);
      line(g,[P(358,103,84),P(373,103,84)],0x355b61,1.2);
    }
    if(u.has('experience1')){
      box(g,390,77,19,13,77,4,0x9c805e);plane(g,392,79,15,9,82,0xd0c49f);
      line(g,[P(394,82,83),P(404,82,83)],0x84775f,1);
      wallX(g,376,6,37,120,21,0xd8c39d);wallX(g,379,7,30,123,15,0x8f9c86);
      line(g,[P(386,8,130),P(402,8,130)],0xe5d6a5,1.6);
    }
    if(this.state.automation){box(g,423,71,29,32,0,48,0x314959,true);box(g,426,74,23,26,48,2,0x557183);for(let z=8;z<=40;z+=9){wallX(g,425,103,25,z,5,0x172b3b);wallX(g,430,104,4,z+1,2,0x78bda5);}}
    if(this.cachedLayers.has('desk'))this.cacheLayer('desk',[g]);
  }
  drawForeground(){const g=this.front;this.plant(g,385,365,23,67);}
  click(){window.dispatchEvent(new CustomEvent('laptop-click'));}
  feedback(){this.clickUntil=this.scene.time.now+500;this.clickLabel.setText('−0,3 с до завершения');this.update(this.scene.time.now,true);}
  completed(earned){this.completedUntil=this.scene.time.now+2100;this.reward.setText(Number.isFinite(earned)?`+${Number(earned).toLocaleString('ru-RU')} ₽`:'Заказ выполнен');this.update(this.scene.time.now,true);}
  update(time,force=false){
    this.animateLayout(time);
    const reduced=Boolean(this.motion?.matches),active=Boolean(this.state.activeContract);
    const frame=Math.floor(time/(reduced?500:50));
    if(!force&&frame===this.lastFrame&&active===this.wasActive)return;
    this.lastFrame=frame;
    if(this.wasActive&&!active)this.idleSince=time;
    this.wasActive=active;
    const target=freelancerPose({time,idleSince:this.idleSince,active,clickUntil:this.clickUntil,completedUntil:this.completedUntil,reduced});
    // Smoothly interrupt coffee/rest motions on a real contract start. This is only
    // interpolation of rendered joints, never a second game state.
    if(!this.pose||reduced)this.pose=target;
    else{const k=Math.min(1,Math.max(.25,(time-this.lastPoseAt)/105));for(const key of Object.keys(target))this.pose[key]=typeof target[key]==='number'?lerp(this.pose[key],target[key],k):target[key];}
    this.lastPoseAt=time;
    const pose=this.pose,phase=reduced?0:time/1000;
    if(!this.baseDrawn){this.drawSeatedBase();this.baseDrawn=true;}
    this.drawScreen(time,phase,pose,reduced);
    this.drawCharacter(pose,phase,reduced);
    this.drawWeather(phase,reduced);
    this.drawEffects(time,phase,pose,reduced);
    const status=pose.finished?'Заказ выполнен':active?(pose.accelerated?'Заказ ускорен':'Работа над заказом'):(this.state.automation?'Автоматизация работает · +50 ₽/сек':'Свободное время');
    const caption=active?`${status} · нажимайте на ноутбук`:pose.finished?status:`${status} · выберите заказ в разделе «Работа»`;
    if(this.caption.text!==caption)this.caption.setText(caption);
    this.caption.setVisible(this.captionAllowed&&!active&&!pose.finished);
  }
  drawSeatedBase(){
    const g=this.seatedBase;g.clear();
    const cx=322,y=139,z=39,floor=P(cx,y,0);
    oval(g,floor[0],floor[1]+4,61,23,0x151b20,.27);
    for(let i=0;i<5;i++){
      const angle=i*2*Math.PI/5+.3,foot=P(cx+22*Math.cos(angle),y+22*Math.sin(angle),4);
      line(g,[P(cx,y,7),foot],0x293740,4);oval(g,foot[0],foot[1]+2,10,5,0x171f28);oval(g,foot[0]-1,foot[1]+1,5,2,0x52636c,.8);
    }
    line(g,[P(cx,y,7),P(cx,y,z-6)],0x3f515b,7);
    box(g,cx-19,y-17,38,34,z-8,8,0x394b54,true);
    // Hips are on the cushion, thighs go beneath the tabletop and both soles are
    // on the floor. Drawing under the desk layer gives the correct occlusion.
    for(const side of [-1,1]){
      const hip=P(cx+side*9,y-4,z+3),knee=P(cx+side*12,113,z+1),ankle=P(cx+side*12,117,6),toe=P(cx+side*12,104,4);
      const jeans=side<0?0x344653:0x425969;
      limb(g,hip,knee,15,jeans);limb(g,knee,ankle,12,jeans);
      const contact=P(cx+side*12,110,0);oval(g,contact[0],contact[1]+2,19,7,0x211c1b,.4);
      line(g,[ankle,toe],0x172531,10);oval(g,toe[0]+1,toe[1],9,6,0x263645);
      line(g,[[ankle[0],ankle[1]+4],[toe[0],toe[1]+4]],0x819091,2,.75);
    }
  }
  drawCharacter(p,phase,reduced){
    const g=this.character;g.clear();
    const cx=322,y=139,z=39,sy=121-p.lean,sz=91+p.breath+p.stretch*1.5+p.celebration*2;
    const neck=P(cx,sy-1,sz+7),head=P(cx+p.glance,sy-5,sz+24+p.nod);
    const torso=[P(cx-12,y-3,z+10),P(cx+12,y-3,z+10),P(cx+17,sy,sz-4),P(cx+12,sy-2,sz+4),P(cx-12,sy-2,sz+4),P(cx-17,sy,sz-4)];
    const skin=0xd7a889,mug=coffeeCupPosition(P(356,118,77),head,p.coffeeLift);
    // Cup and steam are behind arms/head/chair, so no foreground decal can pass
    // over the face. The right hand closes around the left-facing handle.
    if(!reduced){const [x,y]=mug;for(let i=0;i<3;i++){const a=(phase*.43+i/3)%1;line(g,[[x+i*3-3,y-17-a*17],[x+i*3-2+Math.sin(phase*1.7+i)*2.5,y-22-a*17],[x+i*3+1,y-28-a*17]],0xdcd5c7,1.3,(1-a)*.31*(1-p.coffeeLift*.6));}}
    cup(g,...mug,p.coffeeLift);
    // Far arm behind the body: compact upper arm and forearm, each joint is in
    // the same world coordinates as the keyboard and desk.
    const handFor=side=>{
      const tap=side<0?p.leftTap:p.rightTap;
      let hand=P(cx+side*12,79+(side===1?2:0),82+tap);
      let elbow=P(cx+side*20,111,76+tap*.3);
      if(!p.active)hand=P(cx+side*13,91,82);
      if(side===1){
        const grip=Math.max(p.coffeeReach,p.coffeeLift);
        hand=blendPoint(hand,[mug[0]-10,mug[1]-6],grip);
        elbow=blendPoint(elbow,P(cx+23,118,73+p.coffeeLift*14),grip);
      }
      const lift=Math.max(p.stretch*.8,p.celebration*(side===1?1:.4));
      hand=blendPoint(hand,P(cx+side*25,sy-1,sz+25),lift);
      elbow=blendPoint(elbow,P(cx+side*27,sy+6,sz-2),lift);
      return {hand,elbow,shoulder:P(cx+side*16,sy,sz-5)};
    };
    const drawArm=side=>{
      const a=handFor(side),sleeve=side<0?0x526d7b:0x405969;
      const wrist=blendPoint(a.elbow,a.hand,.82);
      limb(g,a.shoulder,a.elbow,12.5,sleeve);limb(g,a.elbow,wrist,10,mix(sleeve,4));
      // Ribbed hoodie cuffs sit just behind the articulated hand.
      limb(g,blendPoint(a.elbow,a.hand,.72),wrist,9,0x354c5b);
      limb(g,wrist,a.hand,6.6,side<0?0xe0b28f:skin);
      oval(g,a.hand[0],a.hand[1],8.1,5.4,side<0?0xe4bd9b:skin);
      line(g,[[a.hand[0]+1,a.hand[1]-1],[a.hand[0]+3,a.hand[1]-1]],0x9d715b,1,.48);
    };
    drawArm(-1);
    polygon(g,torso,0x435f70,1,0x2a3e4c);
    polygon(g,[torso[0],torso[4],torso[5],P(cx-5,y-3,z+12)],0x587787);
    polygon(g,[torso[1],torso[2],torso[3],P(cx+4,y-8,z+14)],0x334a59,.9);
    line(g,[P(cx-10,y+1,z+12),P(cx+10,y+1,z+12)],0x304655,3);
    // Soft folds, without the shirt-like center seam.
    line(g,[P(cx-7,y-1,z+18),P(cx-9,sy+8,sz-18),P(cx-12,sy+2,sz-9)],0x7893a0,1.3,.32);
    drawArm(1);
    // Tilt/turn subtly as the programmer watches the screen. Rear three-quarter
    // view with a small visible ear and cheek, not a head floating above the torso.
    // Unworn hoodie hood drapes over the upper back, with an open lining,
    // fabric folds and a seam. It moves with the shoulders, not the head.
    const [nx,ny]=neck,N=(x,y)=>[nx+x,ny+y];
    polygon(g,[N(-12,-1),N(-20,5),N(-23,13),N(-17,23),N(-7,25),N(4,17),N(12,7),N(9,1),N(-2,3)],0x2e4452,1,0x283b48);
    polygon(g,[N(-13,1),N(-18,6),N(-19,12),N(-13,20),N(-7,22),N(2,15),N(8,7),N(4,4),N(-5,7)],0x587785);
    polygon(g,[N(-13,2),N(-7,7),N(3,5),N(7,2),N(2,0),N(-6,-1)],0x293f4d);
    line(g,[N(-18,8),N(-14,16),N(-7,21),N(2,14)],0x819ca4,1.4,.65);
    line(g,[N(-9,9),N(-9,17),N(-7,21)],0x3e5967,1.5,.9);
    oval(g,neck[0]+2,neck[1]-2,10,13,0xc99675);
    // Unified head fixes the hairline, cheek and ear as one anchored sprite.
    this.head.setPosition(...head);
    for(const side of [-1,1]){
      const support=P(cx+side*22,y+6,z),arm=P(cx+side*22,y+5,z+18),tip=P(cx+side*22,y-12,z+18);
      line(g,[support,arm,tip],0x2c3c45,4);line(g,[arm,tip],0x53646c,5);
    }
    const back=[P(cx-19,y+17,z+5),P(cx+19,y+17,z+5),P(cx+19,y+15,78),P(cx+15,y+15,82),P(cx-15,y+15,82),P(cx-19,y+15,78)];
    polygon(g,back,0x283b45,1,0x162831);
    polygon(g,[P(cx-16,y+18,z+10),P(cx+16,y+18,z+10),P(cx+15,y+16,77),P(cx-15,y+16,77)],0x465b63);
    line(g,[P(cx-13,y+16,74),P(cx+13,y+16,74)],0x74898b,1.5,.7);
    line(g,[P(cx-13,y+18,z+14),P(cx+13,y+18,z+14)],0x354953,1.2,.8);
  }
  drawScreen(time,phase,p,reduced){
    const g=this.screen;g.clear();
    const laptop=this.state.purchases.has('laptop2'),lw=laptop?67:60,lines=laptop?7:6;
    const colors=[0x92c4c0,0xe2b080,0x83aacc,0xa3bd8f];
    const shift=p.active?Math.floor(phase*(p.accelerated?4:1.6)):Math.floor(phase*.18);
    for(let i=0;i<lines;i++){
      const start=297+(i%3)*3,len=10+((i*17+shift*7)%Math.floor(lw-27)),z=111+(laptop?6:0)-i*4.4;
      wallX(g,start,60,len,z,1.5,colors[(i+shift)%4],.88);
      if(i===lines-1&&(reduced||Math.floor(phase*1.65)%2===0))wallX(g,start+len+2,60,2,z-.9,3.4,0xe4e9d8,.95);
    }
    if(this.state.purchases.has('monitor')){
      for(let i=0;i<6;i++)wallX(g,358+(i%2)*2,50,22+((i*11+Math.floor(phase*.85))%25),134-i*5,2,colors[i%4],.8);
    }
    const [lx,ly]=P(269,56,145);softGlow(g,lx,ly+17,32,0xffd18a,.045+(reduced?0:.026*(1+Math.sin(phase*.62))));
    if(this.state.automation){
      for(let i=0;i<4;i++){const [x,y]=P(432,104,12+i*9);disk(g,x,y,1.9,0xa2e3b2,reduced?.9:.55+.45*Math.sin(phase*2.35+i*1.9));}
      const [x,y]=P(437,104,38);softGlow(g,x,y,12,0x9ae3a7,.12);
    }
  }
  drawWeather(phase,reduced){
    const g=this.weather;g.clear();if(reduced)return;
    // A few city-window lights switch on and off at different long intervals.
    for(const [y,z,offset] of [[82,83,2],[132,95,11],[151,72,17],[176,95,27]]){
      const on=Math.sin(phase*.16+offset)>0.25;
      wallY(g,6,y,3,z,3,on?0xe4c18c:0x293e51,.9);
    }
    // Clip rain to the visible panes, including the horizontal mullion.
    for(let i=0;i<18;i++){
      const y=61+(i*37)%132,z=58+(((i*31-phase*(9+(i%4)*2))%104+104)%104);
      if((y>121&&y<132)||(z>109&&z<121)||z<65)continue;
      line(g,[P(10,y,z),P(10,y+1.5,z-7)],0xaccfe0,.7,.25+(i%3)*.07);
    }
  }
  drawEffects(time,phase,p,reduced){
    const g=this.effects;g.clear();
    const recent=time<this.clickUntil;
    if((this.hover&&p.active)||recent){
      const [x,y]=P(321,71,112),p=recent?1-(this.clickUntil-time)/500:0;
      softGlow(g,x,y,40,0x80e0f0,recent?.26*(1-p):.07);
      if(recent&&!reduced){g.lineStyle(1.7,0xa4e3ec,.6*(1-p));g.strokeEllipse(x,y+20,28+p*36,12+p*12);}
    }
    this.clickLabel.setVisible(recent&&!p.finished);if(recent){const [x,y]=P(321,71,130);const progress=1-(this.clickUntil-time)/500;
      this.clickLabel.setPosition(x,y-22-(reduced?0:progress*10)).setAlpha(reduced?1:1-progress*.55);}
    this.reward.setVisible(time<this.completedUntil);if(time<this.completedUntil){
      const [x,y]=P(329,96,135),progress=1-(this.completedUntil-time)/2100;
      this.reward.setPosition(x,y-34-(reduced?0:progress*25)).setAlpha(reduced?1:1-progress*.4);
    }
  }
  destroy(){document.documentElement.classList.remove('freelancer-compact-sheet');this.panelObserver?.disconnect();this.panelResize?.disconnect();if(this.panel)this.panel.inert=false;this.hit?.destroy();this.container?.destroy(true);for(const {key} of this.cachedLayers.values())this.scene.textures.remove(key);this.cachedLayers.clear();}
}
