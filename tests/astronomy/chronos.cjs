const assert=require('node:assert/strict'),C=require('../../src/chronos/index.cjs'),A=require('../../vendor/astronomy.browser.min.js'),E=C.create(A);
const utc=s=>Date.parse(s);
assert.equal(C.julianDate(utc('2000-01-01T12:00:00Z')),2451545);
assert.throws(()=>C.civil('2024-02-30T12:00'));assert.throws(()=>C.civil('2100-01-01T00:00'));
assert.throws(()=>C.offsetInstant('1990-01-01T12:00',Infinity));
assert.equal(C.offsetInstant('1990-01-01T12:00',-5),utc('1990-01-01T17:00:00Z'));
assert.equal(C.chooseCivil('2024-01-01T12:00','Asia/Kathmandu'),utc('2024-01-01T06:15:00Z'));
const fold=C.resolveCivil('2024-11-03T01:30','America/Detroit');assert.equal(fold.kind,'ambiguous');assert.deepEqual(fold.candidates,[utc('2024-11-03T05:30:00Z'),utc('2024-11-03T06:30:00Z')]);
assert.throws(()=>C.chooseCivil('2024-11-03T01:30','America/Detroit'));assert.equal(C.chooseCivil('2024-11-03T01:30','America/Detroit','later'),fold.candidates[1]);
assert.equal(C.resolveCivil('2024-03-10T02:30','America/Detroit').kind,'nonexistent');assert.throws(()=>C.chooseCivil('2024-03-10T02:30','America/Detroit','later'));
assert.equal(C.resolveCivil('2011-12-30T12:00','Pacific/Apia').kind,'nonexistent');
assert.throws(()=>C.resolveCivil('2024-01-01T12:00','Not/AZone'));assert.throws(()=>E.position('Unknown',utc('2024-01-01T00:00Z')));
const f=require('./moshier-reference.json'),max={longitude:0,latitude:0,distanceRelative:0,velocity:0};
for(const [iso,rows] of f.samples){const s=E.snapshot(utc(iso));assert.deepEqual(s,E.snapshot(utc(iso)));assert.ok(s.lunarPhaseAngle>=0&&s.lunarPhaseAngle<360);
 for(const [i,p] of s.positions.entries()){const r=rows[i],err={longitude:Math.abs(((p.longitude-r[0]+540)%360)-180),latitude:Math.abs(p.latitude-r[1]),distanceRelative:Math.abs(p.distanceAU-r[2])/r[2],velocity:Math.abs(p.velocity.degreesPerDay-r[3])};for(const k in max)max[k]=Math.max(max[k],err[k]);console.log(iso,p.body,JSON.stringify(err));assert.ok(err.longitude<0.05,'Longitude tolerance '+p.body+' '+iso);assert.ok(err.latitude<0.05,'Latitude tolerance '+p.body+' '+iso);assert.ok(err.distanceRelative<0.005,'Distance tolerance '+p.body+' '+iso);assert.ok(err.velocity<0.03,'Velocity tolerance '+p.body+' '+iso);}
}
console.log('CHRONOS 40 independent comparisons; maximum errors',JSON.stringify(max));
