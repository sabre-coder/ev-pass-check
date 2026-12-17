// SPDX-License-Identifier: MIT
import {decimal,perStop,units,dollars} from '../price.mjs';

const fields=Object.freeze({
  energy:['Energy needed',3,2000,1],
  free:['Free energy left',3,2000],
  rate:['Street rate',3,1000],
  connection:['Connection fee',2,1000],
  minimum:['Minimum paid charge',2,1000],
  parking:['Street parking',2,1000],
  idle:['Idle or other fees',2,1000],
  otherRate:['Other rate',3,1000],
  otherFees:['Other stop fees',2,1000]
});
export const keys=Object.freeze(Object.keys(fields));
export const sample=Object.freeze({
  energy:'14',free:'7',rate:'58',connection:'1.20',minimum:'0.50',
  parking:'3.00',idle:'0',otherRate:'54',otherFees:'0'
});
export const blank=Object.freeze({
  energy:'',free:'0',rate:'',connection:'0',minimum:'0',
  parking:'0',idle:'0',otherRate:'',otherFees:'0'
});

export function readInputs(data){
  const errors={},values={};
  for(const key of keys){
    const [name,digits,cap,min]=fields[key];
    try{values[key]=decimal(data?.[key],digits,cap,name,min)}
    catch{
      const lo=min?'0.001':'0';
      errors[key]=name+' needs a number from '+lo+' to '+cap+' with up to '+digits+' decimal places.';
    }
  }
  if(Object.keys(errors).length){
    const issue=new RangeError(Object.values(errors)[0]);
    issue.fields=errors;
    throw issue;
  }
  return values;
}

export function estimate(data){
  const v=readInputs(data);
  const used=Math.min(v.energy,v.free);
  const paid=v.energy-used;
  const energyCents=perStop(paid,v.rate);
  const base=energyCents+v.connection;
  const topUp=base>0?Math.max(0,v.minimum-base):0;
  const beforeParking=base+topUp+v.idle;
  const street=beforeParking+v.parking;
  const otherEnergy=perStop(v.energy,v.otherRate);
  const other=otherEnergy+v.otherFees;
  const margin=other-street;
  return {...v,used,paid,left:v.free-used,energyCents,topUp,beforeParking,street,
    otherEnergy,other,margin,parkingTie:other-beforeParking,
    cheaper:margin===0?'tie':margin>0?'street':'other'};
}

function canonical(result){
  return keys.map(k=>fields[k][1]===3?units(result[k]):dollars(result[k]));
}
export function fragment(data){
  return '#cost1='+canonical(estimate(data)).join(',');
}

export function readFragment(hash){
  if(typeof hash!=='string'||hash.length>116||!/^#cost1=[0-9.,]+$/.test(hash))
    throw new Error('Invalid comparison link.');
  const values=hash.slice(7).split(',');
  if(values.length!==keys.length)throw new Error('Incomplete comparison link.');
  const data=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  estimate(data);
  return data;
}

export function feesCSV(data){
  const r=estimate(data);
  const header=['energy_kWh','free_left_before_kWh','street_cents_kWh','connection_AUD',
    'paid_minimum_AUD','parking_AUD','idle_and_other_AUD','other_cents_kWh','other_fees_AUD',
    'free_used_kWh','paid_kWh','remaining_free_kWh','energy_AUD','minimum_top_up_AUD',
    'street_total_AUD','other_total_AUD','street_saving_AUD','parking_at_tie_AUD'];
  const row=[...canonical(r),units(r.used),units(r.paid),units(r.left),dollars(r.energyCents),
    dollars(r.topUp),dollars(r.street),dollars(r.other),dollars(r.margin),
    r.parkingTie<0?'':dollars(r.parkingTie)];
  return header.join(',')+'\r\n'+row.join(',')+'\r\n';
}
