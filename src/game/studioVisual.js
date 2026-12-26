// Presentation-only helpers. A seat is occupied exactly when GameState contains
// an employee; the founder is not counted against the six employee places.
const roles=['junior','middle','senior','pm','marketer'];
export function studioSeats(staff,limit=6){
  const occupants=[];
  for(const role of roles)for(let i=0;i<Math.max(0,Math.floor(staff?.[role]||0))&&occupants.length<limit;i++)occupants.push(role);
  return Array.from({length:limit},(_,i)=>occupants[i]||null);
}
export function studioLayout({width,height,panelOpen=false,panelWidth=0,panelTop=height,eventOnLeft=false,active=false}){
  const desktop=width>820;
  const w=desktop&&panelOpen?Math.max(1,width-panelWidth-24):width;
  const h=!desktop&&panelOpen?Math.max(1,panelTop):height;
  const top=desktop?22:panelOpen&&h<220?5:82,bottom=panelOpen&&!desktop?6:active?145:90;
  const s=Math.max(.035,Math.min((w-16)/920,Math.max(1,h-top-bottom)/660,1.35));
  return {x:(eventOnLeft&&desktop?width-w:0)+w/2-490*s,y:top+(Math.max(1,h-top-bottom)-660*s)/2-52*s,scale:s};
}
