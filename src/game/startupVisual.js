import { studioSeats, studioLayout } from './studioVisual.js';

// One founder plus twelve real staff positions, ordered back-to-front.
export const STARTUP_STATIONS = Object.freeze([
  {x:108,y:83,founder:true},
  ...[155,340,525].flatMap(y=>[254,399,544,689].map(x=>({x,y})))
    .sort((a,b)=>(a.x+a.y)-(b.x+b.y))
]);
export const startupProject=(x,y,z=0)=>[590+.76*(x-y),235+.38*(x+y)-z];
export function startupLayout(options){
  return studioLayout({...options,roomWidth:1385,roomHeight:935,centerX:695,topY:16});
}

// Presentation is rebuilt from the existing saved GameState; no visual
// progression counters or parallel state are persisted.
export function startupVisualState(state){
  return {
    roles:studioSeats(state.staff,12),
    version:state.productLevel,
    users:state.productUsers,
    capacity:state.serverCapacity,
    utilization:state.serverCapacity>0?Math.max(0,Math.min(1,state.productUsers/state.serverCapacity)):0,
    income:state.productIncomePerSecond,
    racks:Math.max(0,Math.min(4,Math.floor(state.serverLevel||0))),
    marketing:state.marketingLevel,
    tools:state.purchases.has('startup-click-tools'),
    active:!!state.activeContract
  };
}
