// SPDX-License-Identifier: MIT
import {keys,sample,blank,estimate,feesCSV,fragment,readFragment} from './fee.mjs';
import {units,dollars} from '../price.mjs';

const el=id=>document.getElementById(id);
const put=(id,txt)=>{el(id).textContent=txt};
const money=n=>'$'+dollars(n);
const scaled=n=>units(n)+' kWh';
const fields=['street-total','other-total','paid','charge','fee','topup','extras','second','secondFees'];
let current=null,revision=0;

function bars(which,energy,total,max){
  const percent=cents=>(max?cents*100/max:0)+'%';
  el(which+'-energy').style.width=percent(energy);
  el(which+'-fees').style.width=percent(total-energy);
}
function flag(id,issue){
  el(id).setAttribute('aria-invalid',String(Boolean(issue)));
  put(id+'-err',issue||'');
}
function draw(){
  revision++;
  current=null;
  put('error','');
  put('feedback','');
  el('url').value='';
  el('fallback').hidden=true;
  const data=Object.fromEntries(keys.map(k=>[k,el(k).value]));
  let r;
  try{r=estimate(data)}
  catch(problem){
    if(!problem.fields)throw problem;
    for(const key of keys)flag(key,problem.fields[key]);
    for(const field of fields)put(field,'—');
    put('short','Check the inputs');
    put('headline','Check the inputs');
    put('difference','—');
    put('left','Complete all amounts.');
    put('tipping','Fill the marked fields to compare parking costs.');
    put('error','Complete the marked fields to compare. Use zero for fees that do not apply.');
    for(const key of ['csv','copy'])el(key).disabled=true;
    bars('street',0,0,0);bars('other',0,0,0);
    return;
  }
  current=data;
  for(const key of keys)flag(key,'');
  for(const key of ['csv','copy'])el(key).disabled=false;
  put('paid',scaled(r.paid));
  put('left',r.left?scaled(r.left)+' still free after this visit.':'No free kWh left after this visit.');
  put('headline',r.margin===0?'Both stops cost the same':r.margin>0?'Street charger saves':'Other charger saves');
  put('difference',money(Math.abs(r.margin)));
  put('short',r.margin===0?'Same cost at both stops':(r.margin>0?'Street saves ':'Other stop saves ')+money(Math.abs(r.margin)));
  el('difference').classList.toggle('long',Math.abs(r.margin)>=100000);
  const max=Math.max(r.street,r.other);
  bars('street',r.energyCents,r.street,max);
  bars('other',r.otherEnergy,r.other,max);
  put('street-total',money(r.street));put('other-total',money(r.other));
  let note;
  if(r.parkingTie<0){
    note='Even with free parking, the street charger costs '+money(-r.parkingTie)+' more.';
  }else if(r.parkingTie===0){
    note='The two stops tie with free street parking. Any parking charge makes the other stop cheaper.';
  }else{
    note='The two stops tie at '+money(r.parkingTie)+' in street parking. '+
      (r.margin>0?'Your parking is '+money(r.margin)+' below that.':r.margin<0?
        'Your parking is '+money(-r.margin)+' above that.':'That matches your parking cost.');
  }
  put('tipping',note);
  put('charge',money(r.energyCents));put('fee',money(r.connection));
  put('topup',money(r.topUp));put('extras',money(r.parking+r.idle));
  put('second',money(r.otherEnergy));put('secondFees',money(r.otherFees));
}

function annotation(kind,message){
  el('sample-note').dataset.kind=kind;
  put('sample-note',message);
}
function load(data){
  for(const key of keys)el(key).value=data[key];
  draw();
}
function removeLink(){
  if(location.hash.startsWith('#cost1='))history.replaceState(null,'',location.pathname);
}
function sampleVisit(){
  removeLink();
  load(sample);
  annotation('example','Fictional example. Replace every price with the amount shown for your stop.');
}
function sharedVisit(){
  if(!location.hash.startsWith('#cost1='))return false;
  try{
    const data=readFragment(location.hash);
    load(data);
    annotation('shared','Shared comparison. Check every amount against current rates and any allowance already used.');
  }catch{
    removeLink();
    load(blank);
    annotation('example','This comparison link is incomplete or invalid. Enter your own amounts.');
  }
  return true;
}
for(const key of keys){
  el(key).addEventListener('input',()=>{
    removeLink();
    annotation('edit','Your comparison. Check all amounts, including any example values you kept.');
    draw();
  });
}
el('blank').onclick=()=>{
  removeLink();
  load(blank);
  annotation('edit','Enter the energy and both rates. The allowance and fees start at zero.');
  el('energy').focus();
};
el('clear').onclick=sampleVisit;
el('copy').onclick=async()=>{
  if(!current)return;
  const at=revision;
  const href=location.origin+location.pathname+fragment(current);
  try{
    await navigator.clipboard.writeText(href);
    if(at===revision)put('feedback','Link copied. It includes the nine numbers shown.');
  }catch{
    if(at!==revision)return;
    el('fallback').hidden=false;
    el('url').value=href;el('url').focus();el('url').select();
    put('feedback','Copy the selected link. It includes all nine amounts.');
  }
};
el('csv').onclick=()=>{
  if(!current)return;
  const href=URL.createObjectURL(new Blob([feesCSV(current)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=href;a.download='ev-street-comparison.csv';document.body.append(a);
  try{a.click();put('feedback','Check Downloads for ev-street-comparison.csv.')}
  finally{a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000)}
};
window.addEventListener('hashchange',sharedVisit);
if(!sharedVisit())sampleVisit();
