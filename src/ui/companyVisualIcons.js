import { freelancerIcon } from './freelancerIcons.js';
const pictographs={
 '🏢':'corporate','🏙':'corporate','🏬':'corporate','💼':'big-client','🧠':'dev1','🤝':'agency-partner',
 '🛡':'security-hole','📊':'income','📈':'income','📉':'income','💵':'wallet','🎧':'team','⚡':'urgent-fix',
 '🔄':'repeat-client','🛰':'servers','🌐':'studio-cloud','📡':'studio-cloud','🚨':'warning','🧑‍💼':'team',
 '🏆':'industry-award','📑':'pm','🧪':'dev1','📣':'marketing','🖥':'monitor','🔒':'lock','✅':'check','⬜':'unchecked',
 '⚠':'warning','☁':'studio-cloud','🔐':'security-hole','💻':'laptop2','📋':'pm','🎯':'target','🔴':'warning',
 '🗄':'servers','📦':'product','🧩':'studio-processes','📝':'pm','👥':'team','💰':'wallet','🛠':'dev1','🧑‍💻':'dev1'
};
const selectors='.item-icon,.goal-hero>span,.event-icon,.confirm-icon,.task-result-icon,.startup-stats>span,.business-icon,.business-card-icon,.business-stage-icon,.business-point>span,.business-stage-action';
const pictographic=/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]+/u;
export function companyIconKey(value){return pictographs[value.replace(/\uFE0F/g,'')]||'generic'}
// Only transform decorative icon slots, leaving button labels, task options,
// scenario text and event/state handling untouched.
export function bindCompanyVisualIcons(state,root){
  const decorate=()=>{
    if(state.stage!=='company')return;
    for(const node of root.querySelectorAll(selectors)){
      if(node.querySelector('.ce-vector-icon'))continue;
      const first=node.firstChild;if(first?.nodeType!==3)continue;
      const value=first.textContent.trimStart(),match=value.match(pictographic);if(!match)continue;
      first.textContent=value.slice(match[0].length).trimStart();
      node.insertAdjacentHTML('afterbegin',freelancerIcon(companyIconKey(match[0])));
    }
  };
  const observer=new MutationObserver(decorate);observer.observe(root,{childList:true,subtree:true});return observer;
}
