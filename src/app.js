(function browserApp(){
  "use strict";
  const K=KairOSCore,A=window.Astronomy,E=A?Chronos.create(A):null,$=id=>document.getElementById(id), D=K.DAY;
  const el=(tag,value,cls)=>{const x=document.createElement(tag);if(value!=null)x.textContent=value;if(cls)x.className=cls;return x;};
  const add=(p,tag,value,cls)=>{const x=el(tag,value,cls);p.append(x);return x;};
  const utc=t=>new Date(t).toISOString().slice(0,16);
  const display=t=>new Date(t).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})+" local";
  const parse=id=>Chronos.civil($(id).value);
  let current=null,natal=null,job=0,active=false;
  const lon=(body,t)=>E.position(body,t).longitude;
  const chart=t=>K.bodies.map(p=>lon(p,t));
  function options(id,items){for(const [v,t] of items){const o=el("option",t);o.value=v;$(id).append(o);}}
  options("intent",Object.keys(K.intentions).map(x=>[x,x]));
  options("harmonic",Array.from({length:12},(_,i)=>[i+1,"H"+(i+1)]));
  $("harmonic").value="3";
  function svgChart(parent,angles,second=null){
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 340 340");svg.setAttribute("class","chart");svg.setAttribute("role","img");svg.setAttribute("aria-label","Planetary longitudes, listed in the table below");
    function s(tag,attrs,txt){const q=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))q.setAttribute(k,String(v));if(txt)q.textContent=txt;svg.append(q);return q;}
    const p=(a,r)=>[170+r*Math.sin(K.rad(a)),170-r*Math.cos(K.rad(a))];
    for(const r of [92,126,151])s("circle",{cx:170,cy:170,r,fill:"none",stroke:"#62647e"});
    const signs="♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓".split(" ");
    signs.forEach((g,i)=>{const [x,y]=p(i*30+15,139);s("text",{x,y:y+4,fill:"#e1c58c","text-anchor":"middle","font-size":13},g);});
    for(let i=0;i<angles.length;i++)for(let j=i+1;j<angles.length;j++){const a=K.nearest(angles[i],angles[j])[0];if(!a)continue;const [x1,y1]=p(angles[i],90),[x2,y2]=p(angles[j],90);s("line",{x1,y1,x2,y2,stroke:[2,4,8].includes(a.n)?"#e28c83":"#9f94dc","stroke-width":1.3,opacity:.65});}
    [angles,...(second?[second]:[])].forEach((arr,k)=>arr.forEach((a,i)=>{const [x,y]=p(a,k?116:92);const [lx,ly]=p(a,k?119:74-(i%2)*12);s("circle",{cx:x,cy:y,r:3,fill:k?"#8adbc7":"#e1c58c"});s("text",{x:lx,y:ly+4,fill:k?"#8adbc7":"#e1c58c","font-size":13,"text-anchor":"middle"},K.glyphs[i]);}));
    parent.append(svg);
  }
  function spectrum(parent,angles){add(parent,"h3","Harmonic fingerprint");for(const h of K.spectrum(angles)){const r=add(parent,"div",null,"spectrum");add(r,"span","H"+h.n);const bar=add(r,"div",null,"bar");const b=add(bar,"i");b.style.width=100*h.mag+"%";add(r,"span",h.mag.toFixed(3));}}
  function table(parent,head,rows){const sc=add(parent,"div",null,"scroll"),t=add(sc,"table"),thead=add(t,"thead"),hr=add(thead,"tr");head.forEach(x=>add(hr,"th",x));const tb=add(t,"tbody");rows.forEach(row=>{const tr=add(tb,"tr");row.forEach(x=>add(tr,"td",x));});}
  function showChart(parent,angles,other=null){parent.replaceChildren();svgChart(parent,angles,other);spectrum(parent,angles);const details=add(parent,"details");add(details,"summary","Exact longitudes");table(details,["Planet","Longitude"],K.bodies.map((p,i)=>[p,angles[i].toFixed(4)+"°"]));}
  function showCurrent(){try{const t=parse("epoch");current={t,angles:chart(t)};showChart($("sky"),current.angles,natal?.angles);const p=$("current");p.replaceChildren();const astro=add(p,"details");add(astro,"summary","Astronomical positions and motion (CHRONOS)");const snap=E.snapshot(t);add(astro,"p","Julian date (UTC convention): "+snap.julianDateUTC.toFixed(6)+" · Lunar phase angle "+snap.lunarPhaseAngle.toFixed(3)+"°");table(astro,["Body","Longitude","Latitude","Distance (AU)","°/day","Motion"],snap.positions.map(x=>[x.body,x.longitude.toFixed(4),x.latitude.toFixed(4),x.distanceAU.toFixed(6),x.velocity.degreesPerDay.toFixed(5),x.velocity.motion]));add(astro,"small","True ecliptic of date; body-specific corrections. Display digits are not accuracy guarantees. CHRONOS "+snap.version);add(p,"h3","Current relationships");const hits=[];for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=K.nearest(current.angles[i],current.angles[j])[0];if(a){const dt=600000, err0=a.error, err1=Math.abs(K.wrap(lon(K.bodies[i],t+dt)-lon(K.bodies[j],t+dt)-a.target));hits.push({...a,a:K.bodies[i],b:K.bodies[j],trend:err1<err0?"approaching (local estimate)":"departing (local estimate)"});}}hits.sort((a,b)=>a.error-b.error||a.a.localeCompare(b.a));for(const e of hits.slice(0,8)){const d=add(p,"div",null,"event");add(d,"strong",e.a+" · "+e.name+" · "+e.b);add(d,"p",e.error.toFixed(3)+"° orb · "+e.trend,"muted");add(d,"p",K.reading({...e,kind:"transit"},$("intent").value).text);}if(!hits.length)add(p,"p","No aspects within default orbs.");$("nowStatus").textContent="Computed "+display(t)+" · "+new Date(t).toISOString();matrix();}catch(e){$("nowStatus").textContent=e.message;}}
  function matrix(){const p=$("matrix");p.replaceChildren();const m=$("matrixMode").value,h=Number($("harmonic").value),a=m==="current"?current?.angles:natal?.angles,b=m==="cross"?current?.angles:a;if(!a||!b){add(p,"p","Calculate the required charts first.");return;}table(p,["Planet",...K.glyphs],K.bodies.map((v,i)=>[v,...b.map(x=>K.alignment(a[i],x,h).re.toFixed(3))]));const d=add(p,"details");add(d,"summary","Complex phase: real + imaginary");table(d,["Pair","Real","Imaginary"],K.bodies.flatMap((v,i)=>K.bodies.map((w,j)=>{const z=K.alignment(a[i],b[j],h);return [v+" / "+w,z.re.toFixed(5),z.im.toFixed(5)];})));}
  function birthLocation(){
    const a=$("birthLat").value,b=$("birthLon").value;if(!a&&!b)return null;
    const lat=Number(a),lon=Number(b);if(!a||!b||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>89.9||Math.abs(lon)>180)throw Error("Enter both valid birthplace coordinates.");return {lat,lon};
  }
  function localAngles(t,loc){
    if(!loc)return {};
    return E.observer(t,loc);
  }
  function electionLocation(){
    const latText=$("electionLat").value,lonText=$("electionLon").value;
    const zone=$("electionZone").value.trim()||Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
    const formatter=new Intl.DateTimeFormat(undefined,{timeZone:zone,dateStyle:"medium",timeStyle:"short"});
    if(!latText&&!lonText)return {loc:null,zone,formatter};
    const lat=Number(latText),lon=Number(lonText);
    if(!latText||!lonText||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>89.9||Math.abs(lon)>180)throw Error("Enter both valid election coordinates, or leave both blank.");
    return {loc:{lat,lon},zone,formatter};
  }
  $("copyElectionBirth").onclick=()=>{
    if(!natal?.loc){$("searchStatus").textContent="Calculate a natal profile with birthplace coordinates first.";return;}
    $("electionLat").value=natal.loc.lat;$("electionLon").value=natal.loc.lon;
    $("searchStatus").textContent="Birthplace coordinates copied. Check the election time zone independently.";
  };
  $("electionZone").value=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";

  function renderNatal(){
    showChart($("natalChart"),natal.angles);
    const p=$("natalDetails");p.replaceChildren();add(p,"p","Birth instant: "+new Date(natal.t).toISOString());add(p,"p",natal.source);if(natal.timeBasis)add(p,"p","Time basis: "+natal.timeBasis);
    if(natal.loc){add(p,"p","Birthplace: "+(natal.place||"")+" "+natal.loc.lat.toFixed(4)+"°, "+natal.loc.lon.toFixed(4)+"°");add(p,"h3","Tropical angles and whole-sign houses");add(p,"p","Ascendant "+natal.asc.toFixed(4)+"° · Midheaven "+natal.mc.toFixed(4)+"°");table(p,["Planet","House"],K.bodies.map((b,i)=>[b,String(Chronos.wholeSignHouse(natal.angles[i],natal.asc))]));if(natal.cusps){const h=add(p,"details");add(h,"summary","Whole-sign house cusps and local geometry");table(h,["House","Cusp"],natal.cusps.map((x,i)=>[String(i+1),x.toFixed(4)+"°"]));add(h,"p","Descendant "+natal.descendant.toFixed(4)+"° · IC "+natal.ic.toFixed(4)+"°");add(h,"small",natal.polarConvention);}add(p,"small","Local angles are geometric and tropical; preliminary reference screening only. Other house systems and polar conventions are not validated. Electional scoring still uses the ten geocentric planets.");}
    else add(p,"p","No birthplace coordinates: local angles and houses unavailable.","muted");
    matrix();showCurrent();
  }
  function birthModeFields(){$("birthZoneFields").hidden=$("birthMode").value!=="zone";$("birthOffsetFields").hidden=$("birthMode").value!=="offset";}
  $("birthMode").onchange=birthModeFields;birthModeFields();
  $("birthCalc").onclick=()=>{try{const mode=$("birthMode").value,value=$("birth").value;let t,timeBasis;
    if(mode==="zone"){const zone=$("birthZone").value.trim(),choice=$("birthFold").value;const result=Chronos.resolveCivil(value,zone);if(result.kind==="nonexistent")throw Error("This civil time did not occur in the selected zone. Verify your birth record.");if(result.kind==="ambiguous"&&choice==="reject")throw Error("This clock time occurred twice. Choose earlier or later occurrence.");t=choice==="later"?result.candidates.at(-1):result.candidates[0];timeBasis=result.zone+" · "+(result.kind==="ambiguous"?choice+" occurrence":"unique civil time");}
    else if(mode==="offset"){if(!$("birthOffset").value)throw Error("Enter a verified historical UTC offset.");const off=Number($("birthOffset").value);t=Chronos.offsetInstant(value,off);timeBasis="Manual offset "+off+" h east of UTC";}
    else throw Error("Invalid birth time conversion mode");
    const loc=birthLocation();const next={t,angles:chart(t),loc,...localAngles(t,loc),place:$("birthPlace").value.slice(0,80),source:"CHRONOS · Astronomy Engine · tropical geocentric",timeBasis};job++;natal=next;$("results").replaceChildren();renderNatal();$("birthStatus").textContent="Natal chart calculated. No persistent storage.";}catch(e){$("birthStatus").textContent=e.message;}};

  $("importNatal").onchange=async()=>{try{const f=$("importNatal").files[0];if(!f)return;if(f.size>32768)throw Error("Natal JSON exceeds 32 KB.");const x=JSON.parse(await f.text());if(!x||x.schema!=="kairos-natal-v1"||typeof x.utc!=="string"||!Array.isArray(x.positions)||x.positions.length!==10)throw Error("Unrecognized natal JSON.");const t=Date.parse(x.utc);if(!Number.isFinite(t)||t<Date.UTC(1900,0,1)||t>=Date.UTC(2100,0,1))throw Error("Birth instant outside supported range.");const angles=K.bodies.map(b=>{const rows=x.positions.filter(q=>q&&q.body===b);if(rows.length!==1||!Number.isFinite(rows[0].tropical)||rows[0].tropical<0||rows[0].tropical>=360)throw Error("Invalid longitude for "+b);return rows[0].tropical;});let loc=null;if(x.location!==null){if(!x.location||!Number.isFinite(x.location.lat)||!Number.isFinite(x.location.lon)||Math.abs(x.location.lat)>89.9||Math.abs(x.location.lon)>180)throw Error("Invalid coordinates.");loc={lat:x.location.lat,lon:x.location.lon};}
    job++;natal={t,angles,loc,...localAngles(t,loc),place:"",source:"Imported Mahāyuga tropical positions (Swiss Ephemeris-derived samples); current transits use Astronomy Engine. Cross-engine differences are not yet fully validated."};$("birth").value=utc(t);$("birthMode").value="offset";$("birthZone").value="";$("birthFold").value="reject";birthModeFields();$("birthOffset").value="0";$("birthLat").value=loc?.lat??"";$("birthLon").value=loc?.lon??"";$("birthPlace").value="";$("results").replaceChildren();renderNatal();$("birthStatus").textContent="Natal positions imported for harmonic and electional analysis."; }catch(e){$("birthStatus").textContent=e.message;}finally{$("importNatal").value="";}};
  $("clearBirth").onclick=()=>{job++;natal=null;for(const id of ["birth","birthLat","birthLon","birthPlace","birthZone","importNatal"])$(id).value="";$("birthOffset").value="0";$("birthMode").value="zone";$("birthFold").value="reject";birthModeFields();$("natalChart").replaceChildren();$("natalDetails").replaceChildren();$("birthStatus").textContent="Cleared."; $("results").replaceChildren();matrix();showCurrent();};
  function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type})),a=el("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function ics(w){const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");const uid="kairos-"+w.start+"-"+w.end+"@local";return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//KairOS//Experimental//EN","BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+stamp(w.start),"DTSTART:"+stamp(w.start),"DTEND:"+stamp(w.end),"SUMMARY:KairOS candidate window","DESCRIPTION:Experimental symbolic rule alignment. Not a prediction.","END:VEVENT","END:VCALENDAR",""].join("\r\n");}
  const sleep=()=>new Promise(r=>setTimeout(r,0));
  async function search(){
    if(active)return;active=true;const token=++job, stat=$("searchStatus"),out=$("results");out.replaceChildren();$("search").disabled=true;$("cancel").disabled=false;
    try{
      const start=parse("epoch"),days=Number($("horizon").value),end=start+days*D,scale=Number($("scale").value),minutes=Number($("minWindow").value),intent=$("intent").value,mode=$("mode").value,nat=$("personal").checked?natal:null;
      if(![7,30,90].includes(days)||!Number.isFinite(scale)||scale<.25||scale>2||!Number.isFinite(minutes)||minutes<5||minutes>1440||end>=Date.UTC(2100,0,1))throw Error("Invalid search settings or date range.");
      const election=electionLocation(), localRank=$("localRank").checked;
      if(localRank&&!election.loc)throw Error("Enter election coordinates to enable local tie-breaking.");
      const localDisplay=t=>election.formatter.format(new Date(t))+" ("+election.zone+")";
      const check=()=>{if(token!==job)throw Error("Search cancelled");};
      const ts=[],charts=[];for(let t=start;t<=end;t+=D/8){check();ts.push(t);charts.push(chart(t));if(ts.length%16===0){stat.textContent="Sampling sky "+Math.round(100*(t-start)/(end-start))+"%";await sleep();}}
      const pairs=[];for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)pairs.push([i,j,"transit"]);if(nat)for(let i=0;i<10;i++)for(let j=0;j<10;j++)pairs.push([i,j,"natal"]);
      const events=[];for(let p=0;p<pairs.length;p++){check();const [i,j,kind]=pairs[p],exact=t=>K.mod(lon(K.bodies[i],t)-(kind==="natal"?nat.angles[j]:lon(K.bodies[j],t))),vals=charts.map(c=>K.mod(c[i]-(kind==="natal"?nat.angles[j]:c[j])));
        for(const e of K.crossings(ts,vals,exact)){const rec={...e,a:K.bodies[i],b:K.bodies[j],kind};if(K.contribution(rec,intent)===0)continue;const w=K.applyingStart(exact,e,K.orbFor(e)*scale,start);if(w.start<e.t)events.push({...rec,...w});}
        if(p%2===0){stat.textContent="Finding exact aspects "+Math.round(100*(p+1)/pairs.length)+"%";await sleep();}
      }
      check();const ws=K.windows(events,intent,start,end,minutes);
      if(election.loc)for(let i=0;i<ws.length;i++){check();const w=ws[i];try{const angles=localAngles(w.mid,election.loc);w.local={...angles,nearest:K.angularContext(chart(w.mid),angles,intent).slice(0,3)};}catch(e){w.local={unavailable:true,reason:e.message};}if(i%16===0)await sleep();}
      const angularError=w=>w.local?.nearest?.[0]?.error??Infinity;
      ws.sort(mode==="best"?(a,b)=>b.score-a.score||(localRank?(angularError(a)-angularError(b)||0):0)||a.start-b.start:(a,b)=>a.start-b.start||b.score-a.score);stat.textContent=events.length+" eligible sampled exact events · "+ws.length+" candidate segments. "+(nat?"Natal personalization on.":"General sky only.");
      if(!ws.length)add(out,"p","No matching windows under these rules. Try a longer search or different intention.");
      for(const [i,w] of ws.slice(0,12).entries()){const card=add(out,"article",null,"event");add(card,"p","#"+(i+1)+" · "+(mode==="best"?"Ranked by rule score":"Earliest first"),"eyebrow");add(card,"h3",localDisplay(w.start));add(card,"p","Until "+localDisplay(w.end)+" (end excluded)");if(w.local?.nearest){add(card,"p","At midpoint: Ascendant "+w.local.asc.toFixed(2)+"° · MC "+w.local.mc.toFixed(2)+"°","muted");const nearest=w.local.nearest[0];add(card,"p","Closest intention planet to an angle: "+nearest.body+" · "+nearest.axis+" · "+nearest.error.toFixed(2)+"°","muted");}else if(w.local?.unavailable)add(card,"p","Local angles unavailable at midpoint: "+w.local.reason,"warn");add(card,"p","Rule weight "+w.score.toFixed(2),"score");const pos=w.active.filter(e=>e.weight>0),neg=w.active.filter(e=>e.weight<0);add(card,"p",pos.map(e=>e.a+" "+e.name.toLowerCase()+" "+(e.kind==="natal"?"natal ":"")+e.b).join("; "));if(neg.length)add(card,"p","Competing: "+neg.map(e=>e.a+" "+e.name.toLowerCase()+" "+e.b).join("; "),"warn");const d=add(card,"details");add(d,"summary","Exact events and symbolic reasoning");for(const e of w.active){add(d,"h3",e.a+" "+e.name+" "+e.b);add(d,"p","Exact: "+new Date(e.t).toISOString()+" · "+e.reason);add(d,"p",K.reading(e,intent).text);add(d,"small","Rule "+K.reading(e,intent).rule+" · weight "+e.weight.toFixed(2));}const b=add(card,"button","Export calendar event");b.onclick=()=>download("kairos-window.ics",ics(w),"text/calendar");}
      if(ws.length){const b=add(out,"button","Export search evidence JSON");b.onclick=()=>download("kairos-search.json",JSON.stringify({version:"0.3",intent,start,end,scale,minutes,personalized:!!nat,electionLocation:election.loc,timeZone:election.zone,localTieBreak:localRank&&mode==="best",events,windows:ws.slice(0,100),limitations:"sampled crossings; tropical geocentric; local angles evaluated at window midpoint, not independently verified; experimental rules"},null,2),"application/json");}
    }catch(e){stat.textContent=e.message;out.replaceChildren();}finally{active=false;$("search").disabled=false;$("cancel").disabled=true;}
  }
  $("search").onclick=search;$("cancel").onclick=()=>{job++;$("searchStatus").textContent="Cancelling…";};
  $("refresh").onclick=()=>{$("epoch").value=utc(Date.now());showCurrent();};$("calculate").onclick=showCurrent;$("intent").onchange=showCurrent;$("harmonic").onchange=matrix;$("matrixMode").onchange=matrix;
  for(const b of document.querySelectorAll("[data-tab]"))b.onclick=()=>{for(const x of document.querySelectorAll("[data-tab]"))x.setAttribute("aria-selected",String(x===b));for(const v of document.querySelectorAll(".view"))v.hidden=v.id!==b.dataset.tab;};
  $("epoch").value=utc(Date.now());if(!A){$("nowStatus").textContent="Astronomy dependency missing. Build the standalone file first.";return;}showCurrent();
})();
