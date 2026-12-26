import { createIsoOffice } from './StudioRoom.js';
import { COMPANY_STATIONS, companyLayout, companyProject, companyVisualState } from './companyVisual.js';

const Office=createIsoOffice({project:companyProject,stations:COMPANY_STATIONS,layout:companyLayout,canvasWidth:1810,canvasHeight:1170,hintX:874,hintY:1154});
const businesses=['cloud','analytics','security','hosting'];
const names=['CLOUD','ANALYTICS','SECURITY','HOSTING'];
const zones=[['engineering','РАЗРАБОТКА',100,0x729de0],['operations','ИНФРАСТРУКТУРА',804,0x82c9bf],['sales','ПРОДАЖИ',804,0xd4b17b]];
const racks=[808,900,992,1084,1176];

export class CompanyRoom extends Office {
  architecture(){
    const g=this.environment,{P,shade,poly,line,floor,wallX,wallY,box,oval,shadow}=this.iso,W=1240,D=990,H=212;
    for(let i=12;i>0;i--)oval(g,875,799,1640+10*i,650+7*i,0x060b13,.024);
    box(g,0,0,W,D,-19,19,0x4c555b);
    // Warm oak and pale stone walkways separate the individual department islands.
    for(let y=0;y<D;y+=35)for(let x=0;x<W;){
      const w=Math.min(x===0&&Math.floor(y/35)%2?55:110,W-x);
      floor(g,x+.5,y+.5,w-1,Math.min(34,D-y-.5),0,shade(0x9b8166,(x*11+y*17)%19-9));x+=w;
    }
    const rug=(x,y,w,d,c)=>{floor(g,x,y,w,d,1,shade(c,-24));floor(g,x+7,y+7,w-14,d-14,2,c);for(let yy=y+15;yy<y+d-10;yy+=20)line(g,[P(x+12,yy,3),P(x+w-12,yy,3)],0xb1c4c6,.7,.13)};
    rug(57,143,483,440,0x536779);rug(775,143,450,425,0x46656b);rug(775,607,450,357,0x716859);
    rug(46,657,282,308,0x5d6b73);rug(380,618,350,300,0x58696c);
    // Main corridor is broad and continuously visible from the entrance.
    for(let y=0;y<D;y+=60)floor(g,555,y,195,Math.min(59,D-y),3,shade(0x9c9b8e,y%17-8));
    for(let x=0;x<W;x+=60)floor(g,x,582,Math.min(59,W-x),24,3,0xa5a394);
    wallY(g,0,0,D,0,H,0x435762);wallX(g,0,0,W,0,H,0x334a58);
    floor(g,-7,0,7,D,H,0xa6b1b0);floor(g,-7,-7,W+7,7,H,0xa9b3b0);
    wallY(g,1,0,D,0,9,0x849493);wallX(g,0,1,W,0,9,0x849493);
    for(let y=0;y<330;y+=12)wallY(g,2,y,5,14,185,shade(0x846b53,y%9-4));
    this.window(g,48,350);this.window(g,852,350);
    box(g,412,4,392,12,29,174,0x24333e);wallX(g,420,17,376,37,158,0x172b37);
    // Side-wall brand and acoustic dividers.
    wallY(g,5,359,209,46,132,0x273b47);line(g,[P(6,359,178),P(6,568,178)],0x819ca4,2);
    const glass=(x,y,d)=>{wallY(g,x,y,d,4,84,0x749eac,.12);line(g,[P(x,y,88),P(x,y+d,88)],0x9cb6b9,2,.75);for(let p=y;p<=y+d;p+=Math.min(98,d))line(g,[P(x,p,4),P(x,p,88)],0x9dacab,2,.7)};
    glass(47,654,305);glass(765,150,414);glass(765,608,350);
    // Boardroom adjacent to the Development Center; no extra economic department.
    const table=(x,y,w,d)=>{shadow(g,x,y,w,d);for(const xx of [x+9,x+w-15])for(const yy of [y+8,y+d-14])box(g,xx,yy,6,6,3,50,0x43505b);
      box(g,x,y,w,d,53,9,0x9c8468);box(g,x+4,y+4,w-8,d-8,62,2,0xbcaa8d);
      for(const yy of [y+10,y+d-40])for(const xx of [x-33,x+w+7]){box(g,xx,yy,26,28,5,23,0x36474e);box(g,xx,yy,26,28,28,7,0x61777b);box(g,xx===x-33?xx:xx+21,yy,5,28,35,26,0x405962)}
      box(g,x+22,y+24,36,23,64,3,0x354854);box(g,x+22,y+24,36,3,67,22,0x34515c);wallX(g,x+26,y+28,28,71,14,0x7caeb8);box(g,x+w-42,y+d-36,24,17,64,2,0xd0c3a6);
    };
    table(603,180,105,159);table(474,690,155,130);
    // Founder lounge and reception.
    floor(g,53,666,117,43,3,0x829092);box(g,57,665,117,41,3,23,0x344c58);box(g,57,665,117,12,26,31,0x405b65);
    for(let x=63;x<164;x+=35)box(g,x,678,32,28,26,8,0x657d84);
    box(g,52,901,84,34,3,44,0x52636c);box(g,49,898,90,40,47,5,0xb7a286);
    box(g,362,905,125,48,3,69,0x3e5260);box(g,359,902,131,54,72,5,0xbca181);
    wallX(g,379,957,93,15,38,0x607279);
    // Server cabinets can be expanded across five physical bays.
    for(const x of racks){floor(g,x,24,74,63,3,0x2a414a);line(g,[P(x,24,3),P(x+74,24,3),P(x+74,87,3),P(x,87,3),P(x,24,3)],0x789592,1,.65)}
    // Business modules are separate physical kiosks activated by real progress.
    for(let i=0;i<4;i++){const x=390+i*78;box(g,x,475,65,56,3,43,0x455b64);box(g,x-2,473,69,60,46,5,0x71868b)}
    this.plant(g,48,613,18);this.plant(g,342,948,19);this.plant(g,738,565,14);this.plant(g,1212,591,17);this.plant(g,1212,947,17);this.plant(g,570,106,14);
    this.lamp(g,34,930);this.lamp(g,330,648);this.lamp(g,735,918);
    // Soft pools of cool window light and warm reading lamps.
    for(let i=0;i<8;i++){floor(g,50+i*7,15+i*8,340-i*15,120-i*8,3,0xa5d0e4,.014);floor(g,860+i*7,13+i*8,330-i*15,100-i*7,3,0x9bd3db,.015);floor(g,54+i*3,815+i*4,235-i*15,130-i*8,3,0xffcb88,.012)}
  }
  wallSign(){
    const {P}=this.iso;
    const c=document.createElement('canvas');c.width=330;c.height=380;const ctx=c.getContext('2d');ctx.scale(2,2);ctx.transform(1,-.5,0,1,8,92);
    ctx.strokeStyle='#b8dedb';ctx.lineWidth=2.7;ctx.lineJoin='round';ctx.lineCap='round';
    const logo=this.scene.textures.get('code-empire-brand').getSourceImage();
    ctx.drawImage(logo,52,4,44,44);
    ctx.fillStyle='#d5e7e4';ctx.font='bold 17px Arial';ctx.textAlign='center';ctx.fillText('CODE EMPIRE',74,62);ctx.fillStyle='#a1b9be';ctx.font='bold 10px Arial';ctx.fillText('HEAD OFFICE',74,80);
    const id='company-'+this.id+'-sign';this.scene.textures.addCanvas(id,c);this.textures.push(id);
    this.container.add(this.scene.add.image(...P(6,463,111),id).setOrigin(.5).setDisplaySize(165,190));
  }
  addBoardLabel(){
    const {P}=this.iso,c=document.createElement('canvas');c.width=574;c.height=604;
    const id='company-'+this.id+'-board';this.boardTexture=this.scene.textures.addCanvas(id,c);this.textures.push(id);this.boardCanvas=c;
    this.container.add(this.scene.add.image(...P(420,18,195),id).setOrigin(0).setDisplaySize(287,302));
    this.departmentLabels=[
      this.label('',...P(276,503,3),14,'#c1d9ec',26),
      this.label('',...P(1140,480,3),14,'#b3dcd4',26),
      this.label('',...P(995,944,4),15,'#f1d4a0',26)
    ];
    this.label('РУКОВОДСТВО',...P(164,868,3),13,'#c5d6d9',26);
    this.label('ПЕРЕГОВОРНАЯ',...P(540,867,3),12,'#c0d5d4',26);
  }
  drawBoard(v){
    const src=document.createElement('canvas');src.width=574;src.height=316;const c=src.getContext('2d');c.scale(2,2);
    const txt=(s,x,y,sz,color='#d1e4e0',bold=false)=>{c.fillStyle=color;c.font=(bold?'bold ':'')+sz+'px Arial, sans-serif';c.fillText(s,x,y)};
    txt('ЦЕНТР РАЗВИТИЯ',12,23,19,'#d7e7e3',true);
    txt(v.center?'БИЗНЕСЫ АКТИВНЫ':'ОЖИДАЕТ ОТКРЫТИЯ',12,40,10,v.center?'#9bdbb7':'#9ca8ae',true);
    zones.forEach(([key,name,,color],i)=>{const y=55+i*20;txt(name,12,y+5,9,'#a5bac1',true);for(let n=0;n<5;n++){c.fillStyle=n<v.levels[key]?'#'+color.toString(16):'#344b56';c.fillRect(141+n*23,y-3,19,8)}});
    c.fillStyle='#36505b';c.fillRect(12,115,263,1);
    businesses.forEach((key,i)=>{const x=12+i*68;txt(names[i],x,128,8,'#a7c0c3',true);for(let j=0;j<3;j++){c.fillStyle=v.center&&j<v.businesses[key]?'#9dd2b8':'#354953';c.fillRect(x+j*19,136,15,7)}});
    const d=this.boardCanvas.getContext('2d');d.setTransform(1,0,0,1,0,0);d.clearRect(0,0,574,604);d.scale(2,2);d.transform(1,.5,0,1,0,0);d.drawImage(src,0,0,287,158);this.boardTexture.refresh();
    this.departmentLabels.forEach((node,i)=>node.setText((zones[i][0]==='operations'?'OPS':zones[i][1])+' · LV.'+v.levels[zones[i][0]]));
    const g=this.board,{P,box,wallX,wallY,dot,line}=this.iso;g.clear();
    for(let i=0;i<4;i++){
      const x=390+i*78,level=v.businesses[businesses[i]];
      box(g,x+8,483,49,8,51,39,0x263e49);wallX(g,x+12,492,41,56,29,v.center?0x365966:0x263843);
      for(let j=0;j<3;j++)wallX(g,x+15+j*12,493,9,61,7+j*4,v.center&&j<level?0x9bd2ae:0x53666c);
    }
    if(v.analytics){wallY(g,7,590,115,75,46,0x2d4d59);for(let j=0;j<6;j++)wallY(g,8,601+j*15,10,82,8+j*4,0x79b9b5)}
    if(v.specialization.engineering){box(g,45,250,34,55,3,73,0x465b63);for(let z=20;z<70;z+=15)wallX(g,49,306,26,z,7,0x85beb9)}
    if(v.specialization.sales||v.accounts){box(g,731,695,22,57,3,60,0x495b61);wallY(g,754,701,46,18,38,0xd4bb87)}
    if(v.service){box(g,726,370,26,41,3,67,0x465b63);dot(g,...P(751,399,58),3,0xb6dfb4);}
    if(v.specialization.operations){box(g,1185,104,30,30,3,49,0x455b62);wallX(g,1189,135,22,32,11,0x88c8b7)}
    line(g,[P(359,958,71),P(490,958,71)],v.center?0x9edbc1:0x7c8889,2);
  }
  sync(){
    const v=companyVisualState(this.state),s=JSON.stringify(v);if(s===this.signature)return false;
    this.signature=s;this.visual=v;this.stations.forEach(st=>st.role=st.founder?'founder':st.slot<v.levels[st.department]?({engineering:'middle',operations:'senior',sales:'marketer'})[st.department]:null);
    this.drawBoard(v);return true;
  }
  drawScreen(s,i,t,active,reduced){
    super.drawScreen(s,i,t,active,reduced);if(!s.role)return;
    const g=s.screen,{wallX,box}=this.iso;
    if(s.department==='sales')for(let j=0;j<4;j++)wallX(g,s.x+34+j*12,s.y+18,7,87,6+j*5,0xdabd87);
    if(s.department==='operations')for(let j=0;j<3;j++)wallX(g,s.x+36+j*16,s.y+18,10,93,15,0x7cc4b8,.75);
    if(s.founder&&this.visual?.tools>1){box(g,s.x+94,s.y+12,17,11,67,2,0x465761);box(g,s.x+92,s.y+10,22,4,77,32,0x263841);wallX(g,s.x+94,s.y+15,18,81,25,0x416573)}
  }
  updateAmbient(t,reduced){
    const {P,line,wallX,box,dot,shadow}=this.iso,g=this.weather;g.clear();
    if(!reduced){for(let j=0;j<34;j++){const x=(j%2?54:860)+(j*43)%325,z=49+((j*23-t*(.007+j%3*.002))%77+77)%77;line(g,[P(x,12,z),P(x+1.5,12,z-7)],0xb1ccda,.7,.18)}}
    const frame=JSON.stringify([this.visual?.levels.operations,reduced?0:Math.floor(t/280)]);
    if(frame===this.rackFrame||!this.visual)return;this.rackFrame=frame;
    const d=this.decor;d.clear();
    for(let i=0;i<this.visual.levels.operations;i++){const x=racks[i];shadow(d,x,26,70,55);box(d,x,26,70,55,3,90,0x3b4e59);wallX(d,x+5,82,60,10,75,0x1a3039);
      for(let z=17;z<81;z+=13){wallX(d,x+9,83,52,z,9,0x435f6a);dot(d,...P(x+16,84,z+4),2,0x93d9b7,reduced?.9:.6+.35*Math.sin(t/410+i*2+z))}
    }
  }
  drawRoomEffects(g,t,reduced){
    const {P,dot,glow}=this.iso;
    const event=!this.panel.classList.contains('hidden')&&this.panel.classList.contains('company-event-window');
    if(event){const pos=P(750,17,179),color=this.panel.classList.contains('company-event-negative')?0xe7a29b:this.panel.classList.contains('company-event-warning')?0xe4c082:0x9ddaaf;glow(g,...pos,27,color,.23);dot(g,...pos,3,color,reduced?1:.7+.3*Math.sin(t/440));}
    if(!this.panel.classList.contains('hidden')&&(this.panel.dataset.companyTaskActive==='true'||this.panel.dataset.companyBusinessActive==='true')){
      const p=P(695,529,57);glow(g,...p,31,0xa5d7c6,.22);dot(g,...p,3,0xb4e3c9,reduced?1:.7+.3*Math.sin(t/425));
    }
  }
  statusText(active){return active?'Контракт выполняется · нажимай на монитор':`Чистая прибыль: +${Math.round(this.state.companyNetIncomePerSecond).toLocaleString('ru-RU')} ₽/сек · задания: ${this.state.companyCompletedTasks}`}
  feedbackText(){return 'Ускорение'}
}
