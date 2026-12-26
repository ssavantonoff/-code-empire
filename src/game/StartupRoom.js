import { createIsoOffice } from './StudioRoom.js';
import { STARTUP_STATIONS, startupLayout, startupProject, startupVisualState } from './startupVisual.js';

const StartupOffice=createIsoOffice({
  project:startupProject, stations:STARTUP_STATIONS,
  canvasWidth:1410,canvasHeight:975,hintX:695,hintY:948,layout:startupLayout
});
const rackX=916,rackY=i=>41+i*77;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');

export class StartupRoom extends StartupOffice {
  architecture(){
    const g=this.environment,{P,shade,poly,line,floor,wallX,wallY,box,oval,dot,glow,shadow}=this.iso;
    const W=1030,D=750,H=202;
    for(let i=12;i>0;i--)oval(g,695,634,1210+i*10,555+i*8,0x070c15,.022);
    box(g,0,0,W,D,-18,18,0x4c4946);
    // Warm timber, but with a quieter concrete-and-glass palette than Studio.
    for(let y=0;y<D;y+=32)for(let x=0;x<W;){
      const w=Math.min(x===0&&Math.floor(y/32)%2?52:104,W-x);
      floor(g,x+.5,y+.5,w-1,Math.min(31,D-y-1),0,shade(0x9a8068,(x*11+y*17)%19-9));
      line(g,[P(x+3,y+17),P(x+w-4,y+17)],0x5c5145,.65,.25);x+=w;
    }
    wallY(g,0,0,D,0,H,0x42545f);wallX(g,0,0,W,0,H,0x334957);
    floor(g,-7,0,7,D,H,0x9ea9aa);floor(g,-7,-7,W+7,7,H,0xa5adac);
    wallY(g,1,0,D,0,9,0x7d8d90);wallX(g,0,1,W,0,9,0x72838a);
    // Dark walnut acoustic slats framing the CodeFlow identity.
    for(let y=0;y<290;y+=12)wallY(g,2,y,5,14,177,shade(0x826b55,(y%7)-3));
    wallY(g,4,36,190,64,100,0x243b45);
    line(g,[P(5,36,64),P(5,226,64)],0x729ba0,1.6);
    // Back wall: wide live analytics board and panoramic windows.
    this.window(g,559,449);
    box(g,180,4,352,10,30,158,0x202e38);
    wallX(g,186,15,340,37,144,0x182b38);
    line(g,[P(181,15,188),P(532,15,188)],0x8fa0a4,1.5);
    // Engineering island: three rows, each with four desks.
    floor(g,231,124,614,568,1,0x535f68);
    floor(g,238,131,600,554,2,0x647177);
    floor(g,246,139,584,538,2,0x56646c);
    for(let y=151;y<677;y+=21)line(g,[P(255,y,3),P(819,y,3)],0x95a3a2,.6,.16);
    for(const y of [318,503])line(g,[P(247,y,3),P(831,y,3)],0x95b6b7,2,.26);
    // Glass-front meeting area, separate from the workstations.
    floor(g,12,333,202,288,2,0x5e7274);
    floor(g,20,341,186,272,3,0x738685);
    wallY(g,7,342,266,10,104,0x54818a,.12);
    line(g,[P(7,342,114),P(7,608,114)],0x8ca6a7,2,.75);
    for(const y of [342,430,520,608])line(g,[P(7,y,4),P(7,y,114)],0xa5b7b6,2,.7);
    shadow(g,55,401,95,141);
    for(const x of [65,132])for(const y of [412,526])box(g,x,y,6,6,3,51,0x39464d);
    box(g,50,394,103,151,53,9,0xa28b6e);
    box(g,54,398,95,143,62,2,0xc0ad91);
    // Six empty meeting chairs; never represent additional staff.
    for(const y of [407,458,509])for(const x of [24,164]){
      box(g,x,y,26,28,5,23,0x36474e);box(g,x,y,26,28,28,7,0x637b80);
      box(g,x===24?x:x+21,y,5,28,35,26,0x3e555e);
    }
    box(g,84,451,32,21,64,3,0x273b47);box(g,84,451,32,3,67,22,0x334d58);
    wallX(g,88,455,24,71,14,0x6da6b6);
    box(g,65,415,19,24,64,2,0xd0c3a6);box(g,119,507,18,20,64,2,0xb5c3c0);
    for(const [x,y] of [[120,420],[91,511]]){const [px,py]=P(x,y,65);oval(g,px,py,11,5,0x394444,.5);oval(g,px,py-5,10,5,0xf0dfbb);}
    // Lounge nook at the front of the meeting area.
    floor(g,19,646,176,88,2,0x646c69);
    box(g,24,655,156,62,3,22,0x304b58);box(g,24,655,156,13,25,36,0x364e58);
    for(let x=30;x<172;x+=47)box(g,x,669,44,40,25,10,0x59717a);
    box(g,24,669,13,41,25,19,0x3e5661);box(g,167,669,13,41,25,19,0x3e5661);
    // Server aisle has four physical bays, filled only by server upgrades.
    floor(g,894,19,119,365,1,0x3c5059);
    floor(g,901,26,105,351,2,0x4f6168);
    for(let i=0;i<4;i++){const y=rackY(i);floor(g,rackX-4,y-4,83,68,3,0x253b43);line(g,[P(rackX-4,y-4,3),P(rackX+79,y-4,3),P(rackX+79,y+64,3),P(rackX-4,y+64,3),P(rackX-4,y-4,3)],0x76908d,1,.65)}
    // Marketing station / campaign progress display beside the meeting area.
    box(g,7,245,32,68,0,57,0x576565);box(g,5,241,36,76,57,5,0xba9a72);
    wallY(g,4,243,76,74,45,0x263e48);wallY(g,5,248,66,79,35,0x365764);
    this.plant(g,60,315,14);this.plant(g,192,644,16);this.plant(g,861,718,18);this.plant(g,1001,399,18);
    this.lamp(g,20,636);this.lamp(g,862,82);this.lamp(g,1010,721);
    // Cool spill from glazing and small warm pools near common areas.
    for(let i=0;i<8;i++){
      floor(g,556+i*9,13+i*7,443-i*19,164-i*12,3,0x8bc4e0,.015);
      floor(g,20+i*3,610+i*4,170-i*12,130-i*8,4,0xffcb88,.016);
    }
    // A small sideboard beneath the brand sign gives the lamp a real surface.
    box(g,9,83,42,99,0,50,0x596a6f);box(g,7,81,46,103,50,5,0xa98d70);
    const [lx,ly]=P(31,157,55);glow(g,lx,ly-18,38,0xffd69a,.17);
    line(g,[[lx,ly],[lx,ly-24],[lx+7,ly-28]],0xa78a65,2);
    poly(g,[[lx+2,ly-28],[lx+13,ly-28],[lx+18,ly-16],[lx-3,ly-16]],0xf0cd91);

  }
  wallSign(){
    const {P}=this.iso;
    const w=146,h=159,canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;
    const source=document.createElement('canvas');source.width=132*2;source.height=86*2;
    const ctx=source.getContext('2d');ctx.scale(2,2);
    ctx.strokeStyle='#a5e0dc';ctx.fillStyle='#a5e0dc';ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor='#65bdbf';ctx.shadowBlur=6;
    ctx.beginPath();ctx.moveTo(44,14);ctx.bezierCurveTo(58,0,74,29,88,14);ctx.moveTo(44,24);ctx.bezierCurveTo(58,10,74,39,88,24);ctx.stroke();
    ctx.shadowBlur=0;ctx.font='bold 21px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CodeFlow',66,48);
    ctx.font='bold 9px Arial, sans-serif';ctx.fillStyle='#b8cac9';ctx.fillText('SAAS PRODUCT',66,67);
    const target=canvas.getContext('2d');target.scale(2,2);target.transform(1,-.5,0,1,7,70);target.drawImage(source,0,0,132,86);
    const id='startup-'+this.id+'-sign';this.scene.textures.addCanvas(id,canvas);this.textures.push(id);
    const node=this.scene.add.image(...P(5,131,119),id).setOrigin(.5).setDisplaySize(w,h);this.container.add(node);
  }
  addBoardLabel(){
    // Analytics are a separate texture so only actual changes refresh them.
    const {P}=this.iso,w=262,h=277;
    const canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;
    const id='startup-'+this.id+'-analytics';this.analytics=this.scene.textures.addCanvas(id,canvas);this.textures.push(id);
    this.analyticsCanvas=canvas;
    const [x,y]=P(186,16,181);
    const node=this.scene.add.image(x,y,id).setOrigin(0).setDisplaySize(w,h);this.container.add(node);
  }
  drawAnalytics(v){
    const source=document.createElement('canvas');source.width=262*2;source.height=144*2;
    const c=source.getContext('2d');c.scale(2,2);
    const text=(s,x,y,sz,color='#c1d9d9',weight=500)=>{c.fillStyle=color;c.font=(weight>=650?'bold ':'')+sz+'px Arial, sans-serif';c.fillText(s,x,y)};
    const bar=(x,y,w,p,color)=>{c.fillStyle='#324955';c.fillRect(x,y,w,5);c.fillStyle=color;c.fillRect(x,y,w*p,5)};
    text('CODEFLOW  /  PRODUCT METRICS',12,20,10,'#8dc0c5',700);
    text('v'+v.version,12,49,22,'#d7e9e4',750);
    text('ПОЛЬЗОВАТЕЛИ',91,34,8,'#94b0b7',650);text(fmt(v.users),91,49,17,'#e1e9dd',750);
    text('ДОХОД / СЕК',185,34,8,'#94b0b7',650);text(fmt(v.income)+' ₽',185,49,13,'#b4d7b8',750);
    for(let i=0;i<5;i++){c.fillStyle=i<v.version?'#80c4c0':'#344952';c.fillRect(12+i*13,57,10,5)}
    text('ЗАГРУЗКА СЕРВЕРОВ',12,80,9,'#94b0b7',650);text(fmt(v.users)+' / '+fmt(v.capacity),12,95,12,'#d7e4dd',700);
    bar(12,104,234,v.utilization,v.utilization>.85?'#dabb80':'#7ec3bd');
    text('МАРКЕТИНГ',12,125,9,'#94b0b7',650);
    for(let i=0;i<4;i++){c.fillStyle=i<v.marketing?'#e1b77c':'#344952';c.fillRect(91+i*39,118,32,8)}
    const target=this.analyticsCanvas.getContext('2d');
    target.setTransform(1,0,0,1,0,0);target.clearRect(0,0,this.analyticsCanvas.width,this.analyticsCanvas.height);
    target.scale(2,2);target.transform(1,.5,0,1,0,0);target.drawImage(source,0,0,262,144);
    this.analytics.refresh();
  }
  drawRacks(v,t,reduced,outage){
    const g=this.decor,{P,box,wallX,wallY,floor,line,shadow,dot}=this.iso;g.clear();
    for(let i=0;i<v.racks;i++){
      const y=rackY(i);shadow(g,rackX,y,76,60);
      box(g,rackX,y,74,59,3,112,0x354854);wallX(g,rackX+5,y+60,64,10,99,0x182c36);
      for(let z=18;z<103;z+=14){
        wallX(g,rackX+9,y+61,56,z,10,0x405a67);
        for(let x=0;x<3;x++)wallX(g,rackX+13+x*6,y+62,3,z+3,3,0x79918d);
        wallX(g,rackX+34,y+62,25,z+2,2,0x283e49);
      }
      line(g,[P(rackX+4,y+60,109),P(rackX+68,y+60,109)],0x9fb5b8,1.2);
      // The next rack occludes these LEDs naturally because it is drawn after them.
      for(let j=0;j<6;j++){
        const pos=P(rackX+15,y+63,22+j*14),alpha=reduced?.9:.55+.4*Math.sin(t/420+i*1.9+j*.7);
        dot(g,...pos,2.1,outage?0xe3aa74:0x89dfbc,alpha);
      }
    }
  }
  drawBoard(v){
    const g=this.board,{wallY}=this.iso;g.clear();
    // Campaign display lights up exactly one segment per purchased level.
    for(let i=0;i<4;i++)wallY(g,6,252+i*14,10,84,9+i*5,i<v.marketing?0xd9b57d:0x5a7078);
    this.drawAnalytics(v);
  }
  sync(){
    const v=startupVisualState(this.state),signature=JSON.stringify(v);
    if(signature===this.signature)return false;
    this.signature=signature;this.visual=v;
    this.stations.forEach((s,i)=>s.role=i===0?'founder':v.roles[i-1]);
    this.drawBoard(v);return true;
  }
  drawScreen(s,i,t,active,reduced){
    super.drawScreen(s,i,t,active,reduced);
    if(!s.role)return;
    const {wallX,box}=this.iso,g=s.screen;
    // At higher versions, CodeFlow's own application grows on team displays.
    const v=this.visual?.version||1;
    if(v>=2&&i%3===0){wallX(g,s.x+30,s.y+18,56,112,4,0x436d76);for(let n=0;n<v-1;n++)wallX(g,s.x+32+n*12,s.y+18,9,88,16,0x6e9a9e,.7)}
    if(s.founder&&this.visual?.tools){
      box(g,s.x+94,s.y+13,15,19,67,2,0x344953);box(g,s.x+100,s.y+16,4,5,69,13,0x4c656b);
      box(g,s.x+91,s.y+11,21,4,81,35,0x263641);
      wallX(g,s.x+95,s.y+17,14,89,20,0x385c69);
      for(let j=0;j<4;j++)wallX(g,s.x+97,s.y+18,7+j%2*3,106-j*4,1.5,0xa6d1bc);
    }
  }
  updateAmbient(t,reduced){
    const g=this.weather,{P,line,wallX}=this.iso;g.clear();
    const outage=this.panel.querySelector('[data-event-id="server-outage"]')!==null&&!this.panel.classList.contains('hidden');
    const rackFrame=JSON.stringify([this.visual?.racks,outage,reduced?0:Math.floor(t/250)]);
    if(this.rackFrame!==rackFrame&&this.visual){this.rackFrame=rackFrame;this.drawRacks(this.visual,t,reduced,outage);}
    if(reduced)return;
    for(let j=0;j<28;j++){
      const x=565+(j*43)%431,z=49+((j*23-t*(.007+(j%3)*.002))%77+77)%77;
      if(Math.abs(z-95)>5)line(g,[P(x,12,z),P(x+1.5,12,z-7)],0xb1ccda,.7,.2);
    }
    for(let i=0;i<6;i++)wallX(g,574+i*65,11,4,59+i%3*13,4,Math.sin(t/5000+i)>0?0xe4c28b:0x385068,.72);
  }
  drawRoomEffects(g,t,reduced){
    const {P,dot,glow}=this.iso,v=this.visual;if(!v)return;
    const e=this.panel.querySelector('.event-card:not(.result)');
    if(e&&!this.panel.classList.contains('hidden')){
      const pos=P(512,17,173),color=this.panel.classList.contains('event-negative')?0xe8a29a:this.panel.classList.contains('event-warning')?0xe4c082:0x94d8ba;
      glow(g,...pos,22,color,.2);dot(g,...pos,3,color,reduced?1:.7+.3*Math.sin(t/450));
    }
  }
  statusText(active){if(this.scene.scale.width<500)return active?'Контракт выполняется':`CodeFlow v${this.state.productLevel} · команда ${this.state.employeeCount}/12`;return active?'Контракт выполняется · нажимай на любой монитор':`CodeFlow v${this.state.productLevel} · команда ${this.state.employeeCount}/12 · серверы Lv.${this.state.serverLevel}`}
  feedbackText(){return 'Ускорение'}
}
