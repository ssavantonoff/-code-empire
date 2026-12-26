import { studioLayout } from './studioVisual.js';

const departmentSeats=(department,xs,ys,role)=>ys.flatMap(y=>xs.map(x=>({x,y,department,role}))).slice(0,5).map((s,slot)=>({...s,slot}));
// Individual desks illustrate department expansion, not a fictional employee count.
export const COMPANY_STATIONS=Object.freeze([
  {x:116,y:725,founder:true},
  ...[
    ...departmentSeats('engineering',[100,245,390],[182,355],'middle'),
    ...departmentSeats('operations',[804,949,1094],[190,370],'senior'),
    ...departmentSeats('sales',[804,949,1094],[635,810],'marketer')
  ].sort((a,b)=>a.x+a.y-b.x-b.y)
]);
export const companyProject=(x,y,z=0)=>[785+.76*(x-y),240+.38*(x+y)-z];
export const companyLayout=options=>studioLayout({...options,roomWidth:1770,roomHeight:1135,centerX:874,topY:16});
const bounded=(n,max)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
export function companyVisualState(state){
  const purchases=state.purchases;
  const levels=Object.fromEntries(['engineering','sales','operations'].map(key=>[key,bounded(state.departments[key],5)]));
  const specialization={
    engineering:purchases.has('company-rnd-lab'),
    sales:purchases.has('company-promotion-department'),
    operations:purchases.has('company-capacity-reserve')
  };
  return {
    levels,specialization,
    center:state.companyBusinessCenterUnlocked,
    businesses:Object.fromEntries(['cloud','analytics','security','hosting'].map(key=>[key,bounded(state.companyBusinesses?.[key]?.level,3)])),
    completed:state.companyCompletedTasks,
    analytics:purchases.has('company-analytics'),
    service:purchases.has('company-service-desk'),
    accounts:purchases.has('company-key-accounts'),
    tools:Math.max(1,...[...purchases].filter(key=>/^company-click-[2-5]$/.test(key)).map(key=>Number(key.at(-1)))),
    active:!!state.activeContract
  };
}
