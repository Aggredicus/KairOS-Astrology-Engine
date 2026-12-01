/* CHRONOS v1: dependency-injected astronomical and civil-time API. */
const Chronos = (() => {
  "use strict";
  const VERSION="1.0.0-dev.1", DAY=86400000, MIN=Date.UTC(1900,0,1), MAX=Date.UTC(2100,0,1);
  const bodies=Object.freeze(["Sun","Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"]);
  const mod=x=>((x%360)+360)%360, wrap=x=>mod(x+180)-180;
  function epoch(t){if(!Number.isSafeInteger(t)||t<MIN||t>=MAX)throw Error("UTC instant outside 1900–2099");return t;}
  function civil(value){
    if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))throw Error("Expected civil YYYY-MM-DDTHH:mm");
    const t=Date.parse(value+":00Z");epoch(t);
    if(new Date(t).toISOString().slice(0,16)!==value)throw Error("Invalid civil date");
    return t;
  }
  function offsetInstant(value,hours){
    if(typeof hours!=="number"||!Number.isFinite(hours)||Math.abs(hours)>14)throw Error("Invalid UTC offset");
    return epoch(Math.round(civil(value)-hours*3600000));
  }
  function zoneFormatter(zone){
    if(typeof zone!=="string"||zone.length>80||!zone||!(/^[A-Za-z][A-Za-z0-9_+\-/]*$/).test(zone))throw Error("Invalid IANA time zone");
    return new Intl.DateTimeFormat("en-GB",{timeZone:zone,calendar:"gregory",numberingSystem:"latn",hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  }
  function wall(t,fmt){
    const p=Object.fromEntries(fmt.formatToParts(new Date(t)).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
    return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
  }
  // Discover offsets on both sides of the requested civil time. Round-trip every candidate.
  // Depends on host tzdata; rare historical transitions lasting under 30 minutes may escape sampling.
  function resolveCivil(value,zone){
    const nominal=civil(value),fmt=zoneFormatter(zone),offsets=new Set();
    for(let t=nominal-2*DAY;t<=nominal+2*DAY;t+=1800000)offsets.add(wall(t,fmt)-t);
    const candidates=[...offsets].map(offset=>nominal-offset).filter(t=>wall(t,fmt)===nominal).sort((a,b)=>a-b);
    if(candidates.some(t=>t<MIN||t>=MAX))throw Error("Resolved UTC instant outside supported range");
    return {kind:candidates.length===0?"nonexistent":candidates.length===1?"unique":"ambiguous",zone:fmt.resolvedOptions().timeZone,candidates};
  }
  function chooseCivil(value,zone,choice="reject"){
    if(!["reject","earlier","later"].includes(choice))throw Error("Invalid disambiguation policy");
    const r=resolveCivil(value,zone);
    if(!r.candidates.length)throw Error("Nonexistent civil time in selected zone");
    if(r.candidates.length>1&&choice==="reject")throw Error("Ambiguous civil time: choose earlier or later");
    return choice==="later"?r.candidates.at(-1):r.candidates[0];
  }
  function julianDate(t){return epoch(t)/DAY+2440587.5;}
  function create(A){
    if(!A||typeof A.SunPosition!=="function"||typeof A.EclipticGeoMoon!=="function"||typeof A.GeoVector!=="function")throw Error("Astronomy Engine unavailable");
    function position(body,t){
      epoch(t);if(!bodies.includes(body))throw Error("Unsupported body");
      const d=new Date(t);
      const p=body==="Sun"?A.SunPosition(d):body==="Moon"?A.EclipticGeoMoon(d):A.Ecliptic(A.GeoVector(body,d,true));
      const lon=body==="Moon"?p.lon:p.elon,lat=body==="Moon"?p.lat:p.elat,dist=body==="Moon"?p.dist:Math.hypot(p.vec.x,p.vec.y,p.vec.z);
      if(![lon,lat,dist].every(Number.isFinite)||Math.abs(lat)>90||dist<=0)throw Error("Invalid astronomical output");
      return {body,utc:t,longitude:mod(lon),latitude:lat,distanceAU:dist,frame:"geocentric true ecliptic of date",model:"Astronomy Engine 2.1.19",convention:body==="Moon"?"EclipticGeoMoon":body==="Sun"?"SunPosition":"GeoVector aberration=true; Ecliptic"};
    }
    function velocity(body,t){
      epoch(t);const h=300000,a=Math.max(MIN,t-h),b=Math.min(MAX-1,t+h);
      const value=wrap(position(body,b).longitude-position(body,a).longitude)*DAY/(b-a);
      return {degreesPerDay:value,stepSeconds:(b-a)/1000,method:a===t||b===t?"one-sided finite difference":"centered finite difference",motion:Math.abs(value)<0.0001?"near-station":value>0?"direct":"retrograde"};
    }
    function snapshot(t){epoch(t);const phase=mod(A.MoonPhase(new Date(t)));return {schema:"chronos-snapshot-v1",version:VERSION,utc:t,julianDateUTC:julianDate(t),lunarPhaseAngle:phase,positions:bodies.map(body=>({...position(body,t),velocity:velocity(body,t)}))};}
    return Object.freeze({position,velocity,snapshot});
  }
  return Object.freeze({VERSION,bodies,epoch,civil,offsetInstant,resolveCivil,chooseCivil,julianDate,create});
})();
if(typeof module!=="undefined")module.exports=Chronos;
