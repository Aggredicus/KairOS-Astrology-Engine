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
  function reading(e,intent){
    const polarity=contribution(e,intent);
    return {rule:"experimental-v0.1/"+e.id, text:e.a+" and "+e.b+" symbolize "+vocab[e.a]+" and "+vocab[e.b]+". The "+e.name.toLowerCase()+" is "+(polarity>0?"a supporting relationship under the selected experimental rules":polarity<0?"a competing relationship under the selected experimental rules":"not assigned a directional electional weight")+". Consider how these themes relate to "+intent.toLowerCase()+".",classification:polarity>0?"supporting":polarity<0?"competing":"neutral"};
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
  return {DAY,bodies,glyphs,mod,wrap,rad,aspects,orbFor,alignment,spectrum,nearest,intentions,contribution,reading,root,crossings,applyingStart,windows};
})();
if(typeof module !== 'undefined') module.exports=KairOSCore;
