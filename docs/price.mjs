// SPDX-License-Identifier: MIT
// Compare two prices for each eligible stop, using integer dollar cents.
// Energy is thousandths of a kWh. Rates are thousandths of a cent per kWh.
export const caps=Object.freeze({stops:180,kWh:2000,cents:1000,extras:1000,fee:1000});

export function decimal(raw, places, cap, name, min=0) {
  const s=typeof raw==='string'?raw.trim():'';
  const parts=/^(?:([0-9]{1,7})(?:[.]([0-9]*))?|[.]([0-9]+))$/.exec(s);
  const frac=parts?.[2]||parts?.[3]||'';
  if (!parts||frac.length>places)
    throw new RangeError(name+': use a positive number or zero with up to '+places+' decimal places.');
  const n=Number(parts[1]||'0')*10**places+Number(frac.padEnd(places,'0'));
  if(n<min||n>cap*10**places)
    throw new RangeError(name+': enter a value from '+min/10**places+' to '+cap+'.');
  return n;
}

export function perStop(energy,rate) {
  // The largest possible product is 2e12. Rounding half up is safe here.
  return Math.floor((energy*rate+500000)/1000000);
}

export function compare(fee,stops){
  const pass=decimal(fee,2,caps.fee,'Pass fee');
  if(!Array.isArray(stops)||stops.length>caps.stops)throw new RangeError('Use up to '+caps.stops+' stops per period.');
  let energy=0,regular=0,member=0,extras=0;
  const rows=stops.map((s,i)=>{
    const label='Stop '+(i+1)+' · ';
    const k=decimal(s?.kWh,3,caps.kWh,label+'kWh',1);
    const a=decimal(s?.standard,3,caps.cents,label+'Standard rate');
    const b=decimal(s?.member,3,caps.cents,label+'Member rate');
    const x=decimal(s?.extras??'0',2,caps.extras,label+'Other fees');
    const before=perStop(k,a)+x;
    const after=perStop(k,b)+x;
    energy+=k; regular+=before; member+=after; extras+=x;
    return {energy:k,standard:a,member:b,extras:x,regular:before,reduced:after,difference:before-after};
  });
  const saving=regular-member-pass;
  return {rows,energy,regular,member,extras,pass,withPass:member+pass,rateSavings:regular-member,
    saving,cheaper:saving>0?'pass':saving<0?'standard':'tie'};
}

// A single currency per report. CSV includes only validated numbers.
export const units=n=>(n/1000).toFixed(3).replace(/\.?0+$/,'');
export const dollars=n=>(n/100).toFixed(2);
export function asCSV(fee,stops){
  const r=compare(fee,stops);
  const lines=[
    ['billing_period','kWh','standard_cents_per_kWh','member_cents_per_kWh','other_fees','standard_total','member_energy_and_extras','rate_savings'],
    ...r.rows.map(x=>[1,units(x.energy),units(x.standard),units(x.member),dollars(x.extras),dollars(x.regular),dollars(x.reduced),dollars(x.difference)]),
    [],
    ['period_kWh','standard_total','member_energy_and_extras','membership_fee','member_total','net_saving'],
    [units(r.energy),dollars(r.regular),dollars(r.member),dollars(r.pass),dollars(r.withPass),dollars(r.saving)]
  ];
  return lines.map(parts=>parts.join(',')).join('\r\n')+'\r\n';
}

export const example=Object.freeze({
  fee:'12',
  stops:[
    {kWh:'40',standard:'78',member:'60',extras:'0'},
    {kWh:'35',standard:'72',member:'62',extras:'2.10'},
    {kWh:'44',standard:'82',member:'64',extras:'0.90'}
  ]
});
