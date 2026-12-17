// SPDX-License-Identifier: MIT
import {compare,asCSV,example,caps,units} from './price.mjs';
const el=id=>document.getElementById(id);
const cash=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
const stops=el('stops');
const fee=el('fee');
const keys=['kWh','standard','member','extras'];
const labels=['Energy in kWh','Standard rate in cents per kWh','Member rate in cents per kWh','Other fees in dollars'];
const fields=node=>Array.from(node.querySelectorAll('input'));
const inputs=()=>Array.from(stops.children,node=>Object.fromEntries(fields(node).map(input=>[input.dataset.key,input.value])));
let isExample=true;
let sampleLoaded=true;
let modified=false;
let saved=null;
let timer=0;

function indexStops(){
  Array.from(stops.children).forEach((node,index)=>{
    const name='Stop '+(index+1);
    node.querySelector('.number').textContent=String(index+1).padStart(2,'0');
    fields(node).forEach((input,i)=>input.setAttribute('aria-label',labels[i]+', '+name));
    node.querySelector('button').setAttribute('aria-label','Remove '+name.toLowerCase());
  });
  el('add').disabled=stops.children.length>=caps.stops;
}

function addStop(row){
  if(stops.children.length>=caps.stops)return;
  const node=el('stop').content.firstElementChild.cloneNode(true);
  fields(node).forEach(input=>input.value=row[input.dataset.key]);
  node.querySelector('button').addEventListener('click',()=>{
    undoPoint();
    const moveTo=node.nextElementSibling||node.previousElementSibling;
    node.remove();
    indexStops();
    edit();
    (moveTo?.querySelector('button')||el('add')).focus();
  });
  stops.append(node);
  return node;
}

function undoPoint(){
  saved={stops:inputs(),fee:fee.value,isExample,modified,sampleLoaded};
  el('undo').hidden=false;
}

function load(rows,amount,demo,edited=false,showExample=demo) {
  stops.replaceChildren();
  for(const stop of rows)addStop(stop);
  fee.value=amount;
  isExample=demo;
  sampleLoaded=showExample;
  modified=edited;
  indexStops();
  update();
}
const blanks={kWh:'',standard:'',member:'',extras:'0'};
function edit(){
  isExample=false;
  modified=true;
  update();
}
function fieldToMark(message) {
  if(message.startsWith('Pass fee'))return fee;
  const match=message.match(/^Stop (\d+) · (.+?):/);
  if(!match)return;
  const i=['kWh','Standard rate','Member rate','Other fees'].indexOf(match[2]);
  return stops.children[Number(match[1])-1]?.querySelector('[data-key="'+keys[i]+'"]');
}
function update(){
  clearTimeout(timer);
  for(const input of fields(el('tool')))input.removeAttribute('aria-invalid');
  el('sample-note').hidden=!sampleLoaded;
  el('sample-note').textContent=isExample?'Three fictional stops are loaded. Choose Start fresh for an empty trip.':
    'You’re editing the example. Check all stops and the pass fee before using these figures.';
  el('error').hidden=true;
  el('period').textContent='This billing period';
  let r;
  try{
    r=compare(fee.value,inputs());
  }catch(e){
    if(!(e instanceof RangeError))throw e;
    el('verdict').textContent='Complete the inputs';
    el('jump').textContent='See what’s missing ↓';
    el('jump').href='#error';
    el('difference').textContent='';
    el('breakdown').hidden=true;
    el('csv').disabled=true;
    timer=setTimeout(()=>{
      fieldToMark(e.message)?.setAttribute('aria-invalid','true');
      el('error').textContent=e.message;
      el('error').hidden=false;
    },350);
    return;
  }
  el('period').textContent=r.rows.length+' '+(r.rows.length===1?'stop':'stops')+' · One billing period';
  el('breakdown').hidden=false;
  el('csv').disabled=false;
  el('verdict').textContent={pass:'The pass saves',standard:'Pay as you go saves',tie:'Both cost the same'}[r.cheaper];
  el('difference').textContent=cash(Math.abs(r.saving));
  el('difference').classList.toggle('long',Math.abs(r.saving)>=1000000);
  el('jump').textContent=r.cheaper==='tie'?'Both cost the same · See details ↓':el('verdict').textContent+' '+el('difference').textContent+' ↓';
  el('jump').href='#verdict';
  el('standard').textContent=cash(r.regular);
  el('pass').textContent=cash(r.withPass);
  el('kwh').textContent=units(r.energy)+' kWh';
  el('gross').textContent=cash(r.rateSavings);
  el('cost').textContent=cash(r.pass);
  const max=Math.max(r.regular,r.withPass,1);
  for(const [name,value] of [['regular-bar',r.regular],['rate-bar',r.member],['fee-bar',r.pass]])
    el(name).style.width=100*value/max+'%';
  el('reason').textContent=!r.rows.length?'No stops. The fee still applies if the pass renews.':
    r.rateSavings<0?'The entered member rates cost more even before the fee.':
    'For these stops, a fee of '+cash(r.rateSavings)+' would make the two options equal.';
}
function changeTemplate(demo){
  if(modified||isExample)undoPoint();
  load(demo?example.stops:[blanks],demo?example.fee:'',demo);
  if(!demo)fee.focus();
}
el('undo').addEventListener('click',()=>{
  if(!saved)return;
  load(saved.stops,saved.fee,saved.isExample,saved.modified,saved.sampleLoaded);
  saved=null;
  el('undo').hidden=true;
  fee.focus();
});
el('reset').addEventListener('click',()=>changeTemplate(true));
el('clear').addEventListener('click',()=>changeTemplate(false));
el('tool').addEventListener('input',e=>{
  if(e.target.tagName==='INPUT'){
    if(saved&&modified){el('undo').hidden=true;saved=null;}
    edit();
  }
});
el('add').addEventListener('click',()=>{
  const prev=inputs().at(-1);
  const node=addStop(prev?{...blanks,standard:prev.standard,member:prev.member}:blanks);
  indexStops();
  edit();
  node?.querySelector('input').focus();
});
el('csv').addEventListener('click',()=>{
  const text=asCSV(fee.value,inputs());
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  link.download=(isExample?'example-':sampleLoaded?'edited-example-':'')+'charging-pass.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
});
load(example.stops,example.fee,true);
el('tool').hidden=false;
