// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {keys,blank,sample,estimate,readFragment,fragment,feesCSV} from '../docs/kerbside/fee.mjs';

const price=patch=>estimate({...sample,...patch});
test('an allowance can be outweighed by parking',()=>{
 const a=price({});
 assert.deepEqual([a.street,a.other,a.margin,a.parkingTie,a.cheaper],[826,756,-70,230,'other']);
 assert.equal(price({parking:'2.30'}).cheaper,'tie');
 assert.equal(price({parking:'2.29'}).margin,1);
 assert.equal(price({parking:'2.31'}).margin,-1);
 assert.equal(price({idle:'1'}).parkingTie,130);
 assert.equal(price({otherFees:'2'}).parkingTie,430);
 assert.equal(price({parking:'0',free:'0'}).parkingTie,-176);
});
test('apply only the remaining allowance and keep an unspent portion for the next visit',()=>{
 const a=price({energy:'3.25',parking:'0'});
 assert.deepEqual([a.used,a.paid,a.left,a.street],[3250,0,3750,120]);
 const b=price({energy:'7.123',free:'3.75'});
 assert.deepEqual([b.used,b.paid,b.left],[3750,3373,0]);
 assert.equal(a.used+b.used,7000);
 assert.equal(price({energy:'1',free:'2000',connection:'0',parking:'0'}).street,0);
});
test('minimum applies only to a positive energy plus connection subtotal',()=>{
 const f={energy:'1',rate:'1',idle:'0.25',parking:'1'};
 assert.equal(price({...f,connection:'0'}).street,125);
 assert.equal(price({...f,connection:'0.01'}).topUp,49);
 assert.equal(price({...f,connection:'0.01'}).street,175);
 assert.equal(price({...f,free:'0',connection:'0.10'}).topUp,39);
 assert.equal(price({...f,free:'0',connection:'0.49'}).topUp,0);
 assert.equal(price({...f,free:'0',connection:'1'}).street,226);
});
test('both stops round half up, including a visit worth less than one cent',()=>{
 const visit={energy:'0.005',rate:'100',otherRate:'99.999',free:'0',minimum:'0',parking:'0',connection:'0'};
 assert.deepEqual([price(visit).street,price(visit).other],[1,0]);
 assert.equal(price({...visit,rate:'99.999',minimum:'0.50'}).street,0);
 assert.equal(price({...visit,minimum:'0.50'}).topUp,49);
});
test('bounds and invalid fields are explicit, even in free scenarios',()=>{
 assert.throws(()=>estimate(blank),e=>Object.keys(e.fields).join(',')==='energy,rate,otherRate');
 for(const key of keys){
   for(const bad of ['','-1','1e3','1,1','1.0001','+1','=1',' ','-0.01','NaN','9999999',null,0]){
     assert.throws(()=>price({[key]:bad}),e=>Object.hasOwn(e.fields,key),key);
   }
 }
 for(const k of ['connection','parking','otherFees','minimum','idle']){
   assert.throws(()=>price({[k]:'0.005'}));
   assert.throws(()=>price({[k]:'1000.01'}));
 }
 assert.throws(()=>price({energy:'0'}));assert.throws(()=>price({rate:'1000.001'}));
 const top=price({energy:'2000',rate:'1000',connection:'1000',idle:'1000',parking:'1000',free:'0'});
 assert.equal(top.street,2300000);
});
test('CSV has rounded money, negative savings, and a blank for an unreachable parking tie',()=>{
 const text=feesCSV(sample);
 assert.equal(text.trim().split('\n')[1],'14,7,58,1.20,0.50,3.00,0.00,54,0.00,7,7,0,4.06,0.00,8.26,7.56,-0.70,2.30');
 assert.match(feesCSV({...sample,free:'0'}),/,-4\.76,\r\n$/);
 assert.match(feesCSV({...sample,parking:'0',otherRate:'0',otherFees:'5.26'}),/,0\.00,0\.00\r\n$/);
});
test('links are versioned numeric values only, with no arbitrary text',()=>{
 const link=fragment({...sample,parking:' 000.1 ',otherExtra:'ignore'});
 assert.equal(link,'#cost1=14,7,58,1.20,0.50,0.10,0.00,54,0.00');
 assert.equal(fragment(readFragment(link)),link);
 for(const hash of [null,'','#cost2=0','#cost1=3','#cost1=1,2,3','<svg>','#cost1=1,1,0,0,0,0,0,0,0,0',
    link+'%20',link+'&name=abc',link+'123','#cost1='+'.'.repeat(122),link.replace('14','0'),link.replace('14','')]){
    assert.throws(()=>readFragment(hash));
 }
});
test('10,000 independently rounded integer comparisons retain the cent at the parking cut-off',()=>{
 let seed=8636592;
 const n=max=>{seed=seed*16807%2147483647;return seed%max};
 const fixed=(value,scale=3)=>(value/10**scale).toFixed(scale);
 const independent=(u,r)=>Number((BigInt(u)*BigInt(r)*2n+1000000n)/2000000n);
 for(let i=0;i<10000;i++){
   const k=n(2000000)+1,f=n(2000001),a=n(1000001),b=n(1000001);
   const [c,m,p,x,y]=Array.from({length:5},()=>n(100001));
   const r=price({energy:fixed(k),free:fixed(f),rate:fixed(a),otherRate:fixed(b),connection:fixed(c,2),
     minimum:fixed(m,2),parking:fixed(p,2),idle:fixed(x,2),otherFees:fixed(y,2)});
   const subtotal=independent(Math.max(0,k-f),a)+c;
   const street=(subtotal?Math.max(m,subtotal):0)+x+p,other=independent(k,b)+y;
   assert.equal(r.street,street);assert.equal(r.other,other);
   assert.equal(r.parkingTie,other-street+p);assert.equal(r.margin,other-street);
 }
});
