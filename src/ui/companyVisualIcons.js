import { freelancerIcon } from './freelancerIcons.js';
const pictographs={
 '🏢':'corporate','🏙':'corporate','🏬':'corporate','💼':'big-client','🧠':'dev1','🤝':'agency-partner',
 '🛡':'security-hole','📊':'income','📈':'income','📉':'income','💵':'wallet','🎧':'headset','⚡':'urgent-fix',
 '🔄':'repeat-client','🛰':'servers','🌐':'globe','📡':'studio-cloud','🚨':'warning','🧑‍💼':'team',
 '🏆':'industry-award','📑':'pm','🧪':'dev1','📣':'marketing','🖥':'monitor','🔒':'lock','✅':'check','⬜':'unchecked',
 '⚠':'warning','☁':'studio-cloud','🔐':'security-hole','💻':'laptop2','📋':'pm','🎯':'target','🔴':'status-dot','🟢':'status-dot','☕':'coffee','🌍':'globe','↩':'return',
 '🗄':'servers','📦':'product','🧩':'studio-processes','📝':'pm','👥':'team','💰':'wallet','🛠':'dev1','🧑‍💻':'dev1'
};

export function companyIconKey(value){return pictographs[value.replace(/\uFE0F/g,'')]||'generic'}
export function companyIcon(value){return freelancerIcon(companyIconKey(value))}
// Dynamic indicators are updated in place only when the icon itself changes.
export function setCompanyIcon(node,key){
  if(node.dataset.ceIcon===key&&node.querySelector('.ce-vector-icon'))return;
  node.innerHTML=freelancerIcon(key);node.dataset.ceIcon=key;
}
