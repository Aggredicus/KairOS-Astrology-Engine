const assert=require('node:assert/strict'); const K=require('../src/core.cjs'); const D=K.DAY;
assert.equal(K.aspects.length,46); assert.equal(K.nearest(180,0).length,1); assert.equal(K.nearest(120,0)[0].n,3); assert.equal(K.nearest(359,0)[0].n,1);
for(const [arr,n] of [[[0,120,240],3],[[0,90,180,270],4]])for(const h of K.spectrum(arr))assert.ok(Math.abs(h.mag-(h.n%n===0?1:0))<1e-12);
const angles=[10,70,159,301],a=K.spectrum(angles),b=K.spectrum(angles.map(x=>x+31));for(let i=0;i<12;i++){let s=0;for(let j=0;j<angles.length;j++)for(let k=j+1;k<angles.length;k++)s+=K.alignment(angles[j],angles[k],i+1).re;assert.ok(Math.abs(a[i].mag**2-1/angles.length-2*s/angles.length**2)<1e-12);assert.ok(Math.abs(a[i].mag-b[i].mag)<1e-12);}
const ts=[0,D,2*D];for(const [f,n,t] of [[x=>K.mod(117+3*x/D),3,D],[x=>K.mod(123-3*x/D),3,D],[x=>K.mod(359+2*x/D),1,D/2]])assert.ok(Math.abs(K.crossings(ts,ts.map(f),f).find(e=>e.n===n).t-t)<2000);
const f=x=>K.mod(117+3*x/D),e=K.crossings(ts,ts.map(f),f).find(e=>e.n===3);assert.ok(Math.abs(K.applyingStart(f,e,2,0).start-D/3)<2000);
const rec={...e,a:'Mercury',b:'Jupiter',kind:'transit',start:0};assert.equal(K.windows([rec],'Writing & learning',0,2*D)[0].end,e.t);assert.deepEqual(K.reading(rec,'Writing & learning'),K.reading(rec,'Writing & learning'));console.log('Core checks passed');

const readingSet=new Set();for(const [a,b] of [['Mercury','Jupiter'],['Venus','Neptune'],['Mars','Saturn']])for(const [id,name] of [['1/3','Trine'],['1/4','Square']]){const e={a,b,id,name,kind:'transit'},r=K.reading(e,'General exploration');assert.equal(r.text,K.reading(e,'General exploration').text);assert.ok(!readingSet.has(r.text.split('. ').at(-1)));readingSet.add(r.text.split('. ').at(-1));}assert.equal(readingSet.size,6);

const endings=new Set();for(const aspect of K.aspects.filter(q=>q.target<=180)){const e={...aspect,a:'Mercury',b:'Jupiter',kind:'transit'};const text=K.reading(e,'Writing & learning').text;const last=text.split('. ').at(-1);assert.ok(!endings.has(last),'Repeated ending for '+aspect.name);endings.add(last);}

// At the equator and Greenwich sidereal angle zero, MC is Aries and the east horizon is Cancer.
const local=K.localAngles(0,23.44,0);assert.ok(Math.abs(local.asc-90)<1e-9);assert.ok(Math.abs(local.mc)<1e-9);const local2=K.localAngles(90,23.44,0);assert.ok(Math.abs(local2.asc-180)<1e-9);assert.ok(Math.abs(local2.mc-90)<1e-9);assert.throws(()=>K.localAngles(0,23.44,90));const ac=K.angularContext([30,30,90,30,30,45,30,30,30,30],local,'Writing & learning');assert.equal(ac[0].body,'Mercury');assert.equal(ac[0].axis,'Ascendant');assert.equal(ac[0].error,0);assert.ok(ac.every(x=>['Mercury','Jupiter'].includes(x.body)));console.log('Local geometry and angular context passed');
