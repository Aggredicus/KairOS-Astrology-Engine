const assert=require('node:assert/strict');
const A=require('../vendor/astronomy.browser.min.js');
const K=require('../src/core.cjs');
const D=K.DAY;
const lon=(p,t)=>{const d=new Date(t);return K.mod(p==='Sun'?A.SunPosition(d).elon:p==='Moon'?A.EclipticGeoMoon(d).lon:A.Ecliptic(A.GeoVector(p,d,true)).elon);};
const fixtures=[
['2024-04-08T18:21:00Z',1,0],['2024-04-15T19:13:00Z',4,90],['2024-04-23T23:49:00Z',2,180],['2024-05-01T11:27:00Z',4,270]
];
// Independent reference: US Naval Observatory primary lunar phases, rounded to minute.
// This is a limited smoke regression, not a complete validation of the ephemeris.
for(const [iso,n,angle] of fixtures){
 const t=Date.parse(iso), exact=x=>K.mod(lon('Moon',x)-lon('Sun',x)),ts=Array.from({length:17},(_,i)=>t-D+ i*D/8);
 const result=K.crossings(ts,ts.map(exact),exact).find(e=>e.n===n&&e.target===angle);
 assert.ok(result,'Missing event '+iso);const error=Math.abs(result.t-t)/60000;
 console.log(iso+' calculated '+new Date(result.t).toISOString()+' error minutes '+error.toFixed(2));
 assert.ok(error<5,'Lunar phase differs from USNO by >=5 minutes');
}
for(const year of [1900,2000,2026,2099])for(const p of K.bodies){const x=lon(p,Date.UTC(year,5,15));assert.ok(Number.isFinite(x)&&x>=0&&x<360,p+' '+year);}
console.log('40 longitude smoke checks and 4 external-reference lunar phase checks passed');
