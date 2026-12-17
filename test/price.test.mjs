import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compare,asCSV,units,example} from '../docs/price.mjs';

const row=(kWh='1',standard='80',member='65',extras='0')=>({kWh,standard,member,extras});
test('same three stops under two tariffs',()=>{
  const r=compare(example.fee,example.stops);
  assert.deepEqual(r.rows.map(x=>[x.regular,x.reduced]),[[3120,2400],[2730,2380],[3698,2906]]);
  assert.deepEqual([r.energy,r.regular,r.member,r.pass,r.withPass,r.extras,r.rateSavings,r.saving,r.cheaper],
    [119000,9548,7686,1200,8886,300,1862,662,'pass']);
});
test('fee applies once including quiet months',()=>{
  assert.equal(compare('12',[]).saving,-1200);
  assert.equal(compare('0',[]).cheaper,'tie');
  assert.equal(compare('12',[row('80')]).cheaper,'tie');
  assert.equal(compare('12',[row('79')]).saving,-15);
  assert.equal(compare('12',[row('81')]).saving,15);
  assert.equal(compare('12',[row('12.5','70','62')]).saving,-1100);
  assert.equal(compare('12',[row('1','30','50')]).saving,-1220);
});
test('round each energy charge half up before summing',()=>{
  const r=compare('0',[row('.005','100','99.9'),row('0.005','100','99.9')]);
  assert.equal(r.regular,2);
  assert.equal(r.member,0);
  assert.equal(compare('0',[row('0.001','500','499.999')]).saving,1);
});
test('common charges affect totals, never the difference',()=>{
  const r=compare('3',[row('40.125','78.005','61.315','1000')]);
  const plain=compare('3',[row('40.125','78.005','61.315')]);
  assert.equal(r.regular,plain.regular+100000);
  assert.equal(r.saving,plain.saving);
});
test('reject negative numbers, scientific notation, units and over-limit inputs',()=>{
  for(const input of ['-1','',' ','NaN','1e2','0,5','1.001','1 000','12$','1000.01','.',null,3,'=0']){
    assert.throws(()=>compare(input,[]));
  }
  for(const item of [row('0'),row('2000.001'),row('0.0009'),row('1','1000.001'),row('1','0','1000.001'),row('1','0','0','1000.01'),null,row('=40'),row('1','2','3',''),row('1','2','3','0.0x')]){
    assert.throws(()=>asCSV('1',[item]));
  }
  assert.throws(()=>compare('0',Array(181).fill(row())));
});
test('maximum and zero tariffs, whole and fractional units',()=>{
  const r=compare('1000',Array(180).fill(row('2000','1000','0','1000')));
  assert.equal(r.regular,378000000);
  assert.equal(r.member,18000000);
  assert.equal(r.saving,359900000);
  for(const [value,s] of [[0,'0'],[20,'0.02'],[2000,'2'],[2000000,'2000'],[100001,'100.001']])assert.equal(units(value),s);
});
test('spreadsheet export and fractional precision',()=>{
  const out=asCSV('2.11',[row('.001','0.001','5','0')]);
  assert.ok(out.includes('1,0.001,0.001,5,0.00,0.00,0.00,0.00\r\n'));
  assert.ok(out.endsWith('0.001,0.00,0.00,2.11,2.11,-2.11\r\n'));
});
test('independent integer reference across 5000 varying rates',()=>{
  let seed=17;
  function n(max){seed=(1664525*seed+1013904223)>>>0;return seed%max;}
  for(let i=0;i<5000;i++){
    const kWh=1+n(2000000),a=n(1000001),b=n(1000001);
    const p=rate=>Number((BigInt(kWh)*BigInt(rate)+500000n)/1000000n);
    const r=compare('0',[row(units(kWh),units(a),units(b))]);
    assert.equal(r.saving,p(a)-p(b));
  }
});
