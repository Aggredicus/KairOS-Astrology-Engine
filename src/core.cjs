const KairOSCore = (function createCore(){
  "use strict";
  const DAY=86400000, bodies=["Sun","Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"];
  const glyphs=["☉","☽","☿","♀","♂","♃","♄","♅","♆","♇"];
  const mod=(x,m=360)=>((x%m)+m)%m, wrap=x=>mod(x+180)-180, rad=x=>x*Math.PI/180, gcd=(a,b)=>b?gcd(b,a%b):a;
  const names={"0/1":"Conjunction","1/2":"Opposition","1/3":"Trine","1/4":"Square","1/5":"Quintile","2/5":"Biquintile","1/6":"Sextile","1/7":"Septile","2/7":"Biseptile","3/7":"Triseptile","1/8":"Semisquare","3/8":"Sesquiquadrate","1/9":"Novile","1/10":"Decile","1/11":"Undecile","1/12":"Semisextile","5/12":"Quincunx"};
  const aspects=[];
  for(let n=1;n<=12;n++) for(let k=0;k<n;k++)if(gcd(k,n)===1){
    const p=Math.min(k,n-k), id=p+"/"+n;
    aspects.push({n,k,id,target:360*k/n,name:names[id]||"H"+n+" "+p+"/"+n});
  }
  aspects.sort((a,b)=>a.target-b.target);
  const orbFor=(a)=>[1,2,3,4,6].includes(a.n)?3:1;
  const alignment=(a,b,n)=>({re:Math.cos(rad(n*(a-b))),im:Math.sin(rad(n*(a-b)))});
  function spectrum(angles,max=12){
    if(!angles.length||angles.some(x=>!Number.isFinite(x)))throw Error("Invalid angles");
    return Array.from({length:max},(_,i)=>{const n=i+1, re=angles.reduce((s,a)=>s+Math.cos(rad(n*a)),0)/angles.length, im=angles.reduce((s,a)=>s+Math.sin(rad(n*a)),0)/angles.length, mag=Math.hypot(re,im);return {n,re,im,mag,phase:mag>1e-10?Math.atan2(im,re)*180/Math.PI:null}});
  }
  function nearest(a,b,scale=1){
    const delta=mod(a-b);
    return aspects.map(q=>({...q,error:Math.abs(wrap(delta-q.target)),orb:orbFor(q)*scale})).filter(q=>q.error<=q.orb).sort((a,b)=>a.error/a.orb-b.error/b.orb||a.n-b.n||a.k-b.k);
  }
  const vocab={
    Sun:"identity and purpose",Moon:"feeling and nourishment",Mercury:"reasoning and communication",Venus:"beauty and values",Mars:"initiative and courage",Jupiter:"learning and expansion",Saturn:"structure and discipline",Uranus:"innovation and independence",Neptune:"imagination and contemplation",Pluto:"renewal and transformation"
  };
  const intentions={
    "Writing & learning":["Mercury","Jupiter"],"Art & music":["Venus","Neptune","Mercury"],"Software & invention":["Mercury","Uranus","Saturn"],"Business & planning":["Mercury","Jupiter","Saturn"],"Gardening & design":["Moon","Venus","Saturn"],"Ceremony & meditation":["Sun","Moon","Jupiter","Neptune"],"Relationships":["Venus","Moon"],"Training & construction":["Mars","Saturn"],"General exploration":[...bodies]
  };
  const supports=new Set(["1/3","1/5","2/5","1/6"]);
  const challenges=new Set(["1/2","1/4","1/8","3/8"]);
  function contribution(e,intent){
    const selected=intentions[intent];if(!selected)throw Error("Unknown intention");
    const relevance=(Number(selected.includes(e.a))+Number(selected.includes(e.b)))/2;
    const polarity=supports.has(e.id)?1:challenges.has(e.id)?-1:0;
    return relevance*polarity*(e.kind==="natal"?1.15:1);
  }
  const actions={Sun:"clarify the purpose of the undertaking",Moon:"make room for emotional needs and practical care",Mercury:"organize ideas and communicate them precisely",Venus:"consider aesthetics, values and mutual appreciation",Mars:"choose a concrete action and direct effort toward it",Jupiter:"explore the larger context and opportunities for learning",Saturn:"set realistic limits and build a sustainable structure",Uranus:"test an alternative to the established approach",Neptune:"give imagination a form without losing clarity",Pluto:"identify an established pattern that could be revised"};
  const operators={"0/1":"bring these themes into close association","1/2":"place these themes in dialogue across a polarity","1/3":"allow these themes to reinforce one another","1/4":"bring these themes into a relationship of effort and tension","1/5":"connect these themes through creative organization","2/5":"connect these themes through inventive recombination","1/6":"offer an opportunity to coordinate these themes","1/8":"suggest a smaller point of friction requiring adjustment","3/8":"suggest a tension that benefits from deliberate adjustment"};
  const pairThemes={"Jupiter|Mercury":"explain a complex idea in accessible language","Mercury|Saturn":"turn an idea into an organized plan","Jupiter|Saturn":"balance expansion with sustainable commitments","Moon|Venus":"make care and beauty reinforce one another","Neptune|Venus":"translate an imaginative impression into art","Mars|Saturn":"balance initiative with discipline","Mercury|Uranus":"test an original idea against practical requirements","Moon|Saturn":"balance emotional needs with responsibilities","Sun|Jupiter":"connect personal purpose with a broader perspective","Mars|Venus":"coordinate creative desire with deliberate action","Mercury|Venus":"express aesthetic choices through clear communication","Jupiter|Moon":"connect reflection and care with a wider perspective"};
  const contexts={"Writing & learning":"the ideas, research or language of the project","Art & music":"the material, style or expressive direction of the work","Software & invention":"the prototype, design or technical decision","Business & planning":"the resources, commitments and plan","Gardening & design":"the site, living systems and design choices","Ceremony & meditation":"the intention and structure of the practice","Relationships":"the needs and agreements of those involved","Training & construction":"the sequence, workload and physical demands","General exploration":"the situation being considered"};
  function reading(e,intent){
    const polarity=contribution(e,intent), key=[e.a,e.b].sort().join("|"), same=e.a===e.b;
    const subjects=e.kind==="natal"?"Transiting "+e.a+" and natal "+e.b:e.a+" and "+e.b;
    const theme=pairThemes[key]||(same?actions[e.a]:actions[e.a]+" while considering how to "+actions[e.b]);
    const op=operators[e.id]||"connect these themes through a finer angular division";
    const context=contexts[intent];
    const opening=subjects+" "+(same?"emphasize "+vocab[e.a]:"bring "+vocab[e.a]+" into relationship with "+vocab[e.b])+".";
    const detail="The "+e.name.toLowerCase()+" is interpreted here as a way to "+op+".";
    const specific={
      "0/1":"Give "+context+" a single focus: "+theme+".",
      "1/2":"Before committing to "+context+", make space for both sides of the polarity and decide how to "+theme+".",
      "1/3":"Use the cooperative symbolism of this trine to "+theme+" when developing "+context+".",
      "1/4":"Identify a concrete obstacle within "+context+"; working with that tension may help you "+theme+".",
      "1/5":"Try an original arrangement of "+context+" that makes it possible to "+theme+".",
      "2/5":"Experiment with recombining two existing approaches to "+context+" in order to "+theme+".",
      "1/6":"Look for a small, practical opportunity to "+theme+" in "+context+".",
      "1/8":"Refine one detail of "+context+" rather than forcing a major change; consider how to "+theme+".",
      "3/8":"Revisit a point of recurring friction in "+context+" and explore how to "+theme+"."
    };
    const ending=specific[e.id]||"Through the "+e.name.toLowerCase()+" symbolism, ask what new perspective on "+context+" might emerge if you "+theme+".";
    const detail2=polarity>0?"This contributes positively under the selected experimental electional rules.":polarity<0?"This counts as a competing condition under the selected experimental electional rules.":"The experimental scoring rules assign this relationship no directional weight.";

    return {rule:"experimental-v0.2/"+key+"/"+e.id+"/"+intent, text:opening+" "+detail+" "+detail2+" "+ending,classification:polarity>0?"supporting":polarity<0?"competing":"neutral"};
  }
  function root(fn,a,b,fa,fb){
    if(Math.abs(fa)<1e-10)return a;if(Math.abs(fb)<1e-10)return b;
    if(fa*fb>0)throw Error("Unbracketed root");
    for(let i=0;i<64&&b-a>1000;i++){const m=Math.floor((a+b)/2), f=fn(m);if(Math.abs(f)<1e-10)return m;if(fa*f<=0){b=m;fb=f;}else{a=m;fa=f;}}
    return Math.round((a+b)/2);
  }
  // Sampled crossing finder. A reversal within a sample can be missed;
  // stationary/tangential roots are not guaranteed. Report this limitation.
  function crossings(times,values,exact){
    const events=[];
    for(let i=1;i<times.length;i++){
      const a=times[i-1],b=times[i], u=values[i-1],v=u+wrap(values[i]-u);
      if(Math.abs(v-u)<1e-10)continue;
      for(const q of aspects){
        const low=Math.min(u,v),high=Math.max(u,v);
        const target=q.target+360*Math.ceil((low-q.target)/360-1e-12);
        if(target>high+1e-10)continue;
        const fn=t=>wrap(exact(t)-q.target);
        const fa=u-target,fb=v-target;
        if(fa*fb>0&&Math.min(Math.abs(fa),Math.abs(fb))>1e-9)continue;
        const t=Math.abs(fa)<1e-9?a:Math.abs(fb)<1e-9?b:root(fn,a,b,fa,fb);
        if(events.some(e=>e.k===q.k&&e.n===q.n&&Math.abs(e.t-t)<2000))continue;
        events.push({...q,t});
      }
    }
    return events.sort((a,b)=>a.t-b.t||a.n-b.n||a.k-b.k);
  }
  function applyingStart(exact,e,orb,lower,step=3*3600000){
    const error=t=>Math.abs(wrap(exact(t)-e.target));
    let right=e.t, prev=error(right);
    while(right>lower){
      const left=Math.max(lower,right-step), val=error(left);
      // Refuse to infer uninterrupted application across a detected reversal.
      if(val+1e-7<prev)return {start:right,clipped:true,reason:"sampled reversal"};
      if(val>=orb){
        return {start:root(t=>error(t)-orb,left,right,val-orb,prev-orb),clipped:false,reason:"orb entry"};
      }
      right=left;prev=val;
    }
    return {start:lower,clipped:true,reason:"search start"};
  }
  // Geometric ecliptic/horizon intersection. Inputs are degrees.
  function localAngles(thetaDeg,obliquityDeg,latitude){
    if(![thetaDeg,obliquityDeg,latitude].every(Number.isFinite)||Math.abs(latitude)>89.9||obliquityDeg<=0||obliquityDeg>=90)throw Error("Invalid local angle inputs");
    const theta=rad(thetaDeg),eps=rad(obliquityDeg),phi=rad(latitude);
    const y=-Math.cos(phi)*Math.cos(theta),x=Math.cos(phi)*Math.sin(theta)*Math.cos(eps)+Math.sin(phi)*Math.sin(eps);
    if(Math.hypot(x,y)<1e-10)throw Error("Ascendant undefined at this location and instant");
    let lam=Math.atan2(y,x);
    const east=-Math.sin(theta)*Math.cos(lam)+Math.cos(theta)*Math.sin(lam)*Math.cos(eps);
    if(Math.abs(east)<1e-10)throw Error("Ascendant direction undefined at this instant");
    if(east<0)lam+=Math.PI;
    return {asc:mod(lam*180/Math.PI),mc:mod(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.cos(eps))*180/Math.PI)};
  }
  function angularContext(angles,local,intent){
    if(!intentions[intent]||angles.length!==bodies.length||!angles.every(Number.isFinite)||![local.asc,local.mc].every(Number.isFinite))throw Error("Invalid angular context");
    const axes=[["Ascendant",local.asc],["Midheaven",local.mc],["Descendant",mod(local.asc+180)],["IC",mod(local.mc+180)]];
    return bodies.flatMap((body,i)=>intentions[intent].includes(body)?axes.map(([axis,longitude])=>({body,axis,error:Math.abs(wrap(angles[i]-longitude))})):[]).sort((a,b)=>a.error-b.error||a.body.localeCompare(b.body)||a.axis.localeCompare(b.axis));
  }
  function windows(events,intent,start,end,minMinutes=30){
    const weighted=events.map(e=>({...e,weight:contribution(e,intent)})).filter(e=>e.weight!==0&&e.start<e.t);
    const bounds=[...new Set([start,end,...weighted.flatMap(e=>[Math.max(start,e.start),Math.min(end,e.t)]).filter(t=>t>=start&&t<=end)])].sort((a,b)=>a-b);
    const out=[];
    for(let i=1;i<bounds.length;i++){
      const a=bounds[i-1],b=bounds[i];if(b-a<minMinutes*60000)continue;
      const mid=Math.floor((a+b)/2), active=weighted.filter(e=>e.start<=mid&&mid<e.t);
      const score=active.reduce((s,e)=>s+e.weight,0);
      if(score>0&&active.some(e=>e.weight>0))out.push({start:a,end:b,mid,score,active});
    }
    return out;
  }
  return {DAY,bodies,glyphs,mod,wrap,rad,aspects,orbFor,alignment,spectrum,nearest,intentions,contribution,reading,root,crossings,applyingStart,localAngles,angularContext,windows};
})();
if(typeof module !== 'undefined') module.exports=KairOSCore;
