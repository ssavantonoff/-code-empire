import * as Phaser from 'phaser';
import { FreelancerRoom } from './FreelancerRoom.js';
import { StudioRoom } from './StudioRoom.js';
import { CompanyRoom } from './CompanyRoom.js';
import { StartupRoom } from './StartupRoom.js';
import brandUrl from '../assets/code-empire-mark.png';
import freelancerHeadUrl from '../assets/freelancer-head.png';
import studioHead1 from '../assets/studio-head-1.png';
import studioHead2 from '../assets/studio-head-2.png';
import studioHead3 from '../assets/studio-head-3.png';
import studioHead4 from '../assets/studio-head-4.png';
import studioHead5 from '../assets/studio-head-5.png';
import studioHead6 from '../assets/studio-head-6.png';

export class OfficeScene extends Phaser.Scene {
  constructor() { super('office'); this.stage = 'freelancer'; this.employeeCount = 0; this.lastUpgrade = null; }
  preload() { this.load.image('code-empire-brand',brandUrl); this.load.image('freelancer-head', freelancerHeadUrl); [studioHead1,studioHead2,studioHead3,studioHead4,studioHead5,studioHead6].forEach((url,i)=>this.load.image('studio-head-'+(i+1),url)); }
  create() {
    const state = this.registry.get('state');
    if (state) { this.stage = state.stage; this.employeeCount = state.employeeCount; }
    this.drawRoom(); this.scale.on('resize', () => this.freelancerRoom ? this.freelancerRoom.setLayout() : this.studioRoom ? this.studioRoom.setLayout() : this.drawRoom());
    window.addEventListener('project-complete', e => this.completeFx(e.detail));
    window.addEventListener('laptop-feedback', () => (this.freelancerRoom || this.studioRoom)?.feedback());
    window.addEventListener('office-upgrade', e => { this.lastUpgrade = e.detail; if (this.freelancerRoom) { this.freelancerRoom.drawDesk(); this.freelancerRoom.update(this.time.now, true); } else if (this.studioRoom) { this.studioRoom.update(this.time.now, true); } else { this.drawRoom(); } });
    window.addEventListener('stage-change', e => { this.stage = e.detail; this.drawRoom(); this.stageFx(); });
    window.addEventListener('team-change', e => { this.employeeCount = Number(e.detail) || 0; if (this.studioRoom) this.studioRoom.update(this.time.now, true); else this.drawRoom(); });
  }
  update(time) { (this.freelancerRoom || this.studioRoom)?.update(time); }
  completeFx(detail) { if (this.freelancerRoom || this.studioRoom) { (this.freelancerRoom || this.studioRoom).completed(detail?.earned); return; } const { width, height }=this.scale; const t=this.add.text(width/2,height*.24,'+ проект выполнен!',{fontFamily:'system-ui',fontSize:'20px',fontStyle:'700',color:'#8fe3a8'}).setOrigin(.5); this.tweens.add({targets:t,y:t.y-40,alpha:0,duration:900,onComplete:()=>t.destroy()}); }
  stageFx() {
    if(this.stage==='freelancer')return; const {width,height}=this.scale;
    const label=this.stage==='company'?'IT-КОМПАНИЯ ОТКРЫТА':this.stage==='startup'?'CODEFLOW ЗАПУЩЕН':'СТУДИЯ ОТКРЫТА';
    const t=this.add.text(width/2,height*.20,label,{fontFamily:'system-ui',fontSize:'28px',fontStyle:'800',color:'#f7d67a'}).setOrigin(.5);
    this.tweens.add({targets:t,scale:1.12,yoyo:true,hold:500,duration:350,onComplete:()=>t.destroy()});
  }
  drawRoom() {
    this.freelancerRoom?.destroy(); this.freelancerRoom = null;
    this.studioRoom?.destroy(); this.studioRoom = null;
    const width=this.scale.width,height=this.scale.height;
    for (const child of [...this.children.list]) child.destroy();
    document.documentElement.classList.toggle('freelancer-visual', this.stage === 'freelancer');
    document.documentElement.classList.toggle('studio-visual', this.stage === 'studio');
    document.documentElement.classList.toggle('startup-visual', this.stage === 'startup');
    document.documentElement.classList.toggle('company-visual', this.stage === 'company');
    if (this.stage === 'freelancer') { this.freelancerRoom = new FreelancerRoom(this, this.registry.get('state')); return; }
    if (this.stage === 'studio') { this.studioRoom = new StudioRoom(this, this.registry.get('state')); return; }
    if (this.stage === 'company') { this.studioRoom = new CompanyRoom(this, this.registry.get('state')); return; }
    if (this.stage === 'startup') { this.studioRoom = new StartupRoom(this, this.registry.get('state')); return; }
    const g=this.add.graphics(),cx=width/2,cy=height*.50;
    const freelancer=this.stage==='freelancer',startup=this.stage==='startup',company=this.stage==='company';
    const roomW=Math.min(width*(freelancer?.62:.80),freelancer?680:940),roomH=Math.min(height*.62,480);
    g.fillStyle(company?0x1f334c:startup?0x263b57:freelancer?0x243a56:0x29445f).beginPath().moveTo(cx,cy-roomH*.38).lineTo(cx+roomW*.48,cy).lineTo(cx,cy+roomH*.38).lineTo(cx-roomW*.48,cy).closePath().fillPath();
    g.fillStyle(company?0x2d4c6b:startup?0x365578:freelancer?0x315071:0x3b6280).beginPath().moveTo(cx,cy-roomH*.38).lineTo(cx-roomW*.48,cy).lineTo(cx-roomW*.48,cy-roomH*.34).lineTo(cx,cy-roomH*.73).closePath().fillPath();
    g.fillStyle(company?0x385d80:startup?0x41678d:freelancer?0x3a5d80:0x456d8c).beginPath().moveTo(cx,cy-roomH*.38).lineTo(cx+roomW*.48,cy).lineTo(cx+roomW*.48,cy-roomH*.34).lineTo(cx,cy-roomH*.73).closePath().fillPath();
    if(freelancer){this.drawDesk(g,cx,cy,0,1);g.fillStyle(0x8d5f43).fillRoundedRect(cx+roomW*.28,cy-5,45,50,8);g.fillStyle(0x4aa36b).fillCircle(cx+roomW*.28+22,cy-27,22).fillCircle(cx+roomW*.28+8,cy-18,16).fillCircle(cx+roomW*.28+37,cy-14,18);}
    else if(company){
      this.drawDesk(g,cx-roomW*.36,cy-5,0,.7);
      const groups=[[-.15,-85,'DEV'],[.13,-85,'SALES'],[-.01,35,'OPS']];
      groups.forEach(([xo,yo,label],gi)=>{g.fillStyle(0x172235).fillRoundedRect(cx+roomW*xo-78,cy+yo-42,156,88,10);this.add.text(cx+roomW*xo,cy+yo-28,label,{fontFamily:'system-ui',fontSize:'13px',fontStyle:'800',color:'#9bc7ff'}).setOrigin(.5);for(let i=0;i<3;i++)this.drawDesk(g,cx+roomW*xo-48+i*48,cy+yo+32,gi*3+i+1,.38);});
      g.fillStyle(0x172235).fillRoundedRect(cx+roomW*.39,cy-roomH*.30,72,116,8);for(let i=0;i<4;i++){g.fillStyle(0x6fa8ff).fillRoundedRect(cx+roomW*.405,cy-roomH*.275+i*25,45,12,3);g.fillStyle(0x8fe3a8).fillCircle(cx+roomW*.46,cy-roomH*.269+i*25,3);}
    } else if(!startup){this.drawDesk(g,cx-roomW*.25,cy-35,0,1);const positions=[[-.05,-10],[.14,-10],[.31,-10],[.02,80],[.20,80],[.36,80]];for(let i=0;i<Math.min(this.employeeCount,6);i++){const[xo,yo]=positions[i];this.drawDesk(g,cx+roomW*xo,cy+yo,i+1,1)}g.fillStyle(0xc9d5df).fillRoundedRect(cx-roomW*.37,cy-roomH*.31,120,70,6);g.lineStyle(3,0x7191aa).strokeRoundedRect(cx-roomW*.37,cy-roomH*.31,120,70,6);}
    else{this.drawDesk(g,cx-roomW*.35,cy-20,0,.78);const positions=[[-.18,-70],[-.03,-70],[.12,-70],[.27,-70],[-.18,5],[-.03,5],[.12,5],[.27,5],[-.18,80],[-.03,80],[.12,80],[.27,80]];for(let i=0;i<Math.min(this.employeeCount,12);i++){const[xo,yo]=positions[i];this.drawDesk(g,cx+roomW*xo,cy+yo,i+1,.72)}g.fillStyle(0xc9d5df).fillRoundedRect(cx-roomW*.43,cy-roomH*.31,105,62,6);g.lineStyle(3,0x7191aa).strokeRoundedRect(cx-roomW*.43,cy-roomH*.31,105,62,6);g.fillStyle(0x172235).fillRoundedRect(cx+roomW*.39,cy-roomH*.30,72,116,8);for(let i=0;i<4;i++){g.fillStyle(0x6fa8ff).fillRoundedRect(cx+roomW*.405,cy-roomH*.275+i*25,45,12,3);g.fillStyle(0x8fe3a8).fillCircle(cx+roomW*.46,cy-roomH*.269+i*25,3)}}
    const title=freelancer?'День 1 · Фрилансер':company?'IT-компания':startup?'Стартап':'Маленькая студия';this.add.text(cx,cy-roomH*.56,title,{fontFamily:'system-ui',fontSize:Math.max(18,Math.min(28,width/34)),fontStyle:'600',color:'#f7fbff'}).setOrigin(.5);
    const footer=freelancer?'Нажимай на ноутбук, чтобы ускорять работу':company?'Управляй отделами · контролируй доходы и расходы':startup?`Команда: ${this.employeeCount}/12 · развивай продукт и инфраструктуру`:`Команда: ${this.employeeCount}/6 · нажимай на любой ноутбук`;
    this.add.text(cx,cy+roomH*.36,footer,{fontFamily:'system-ui',fontSize:Math.max(12,Math.min(17,width/58)),color:'#bcd0e7'}).setOrigin(.5);
  }
  drawDesk(g,x,y,index,scale=1){const s=scale;g.fillStyle(0x7d573e).fillRoundedRect(x-78*s,y-48*s,156*s,48*s,9*s);g.fillStyle(0x4c3327).fillRect(x-65*s,y,10*s,54*s).fillRect(x+55*s,y,10*s,54*s);g.fillStyle(0x151d2b).fillRoundedRect(x-30*s,y-86*s,60*s,38*s,6*s);g.fillStyle(index===0&&this.lastUpgrade==='laptop2'?0x7ed6ff:0x66a8ff).fillRoundedRect(x-25*s,y-80*s,50*s,27*s,3*s);g.fillStyle(0x202938).fillRoundedRect(x-22*s,y+7*s,44*s,50*s,16*s);g.fillStyle(0xe1b18a).fillCircle(x,y-7*s,17*s);this.add.rectangle(x,y-66*s,82*s,56*s,0xffffff,0).setInteractive({useHandCursor:true}).on('pointerdown',()=>{window.dispatchEvent(new CustomEvent('laptop-click'));const glow=this.add.circle(x,y-66*s,34*s,0x8cc8ff,.85);this.tweens.add({targets:glow,alpha:0,scale:1.45,duration:180,onComplete:()=>glow.destroy()})});}
}
