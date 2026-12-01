const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kairos-studio-'));
const harness=`(async()=>{
 const result=document.createElement('p');result.id='qa-result';document.body.append(result);
 const q=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m);};
 try{
 for(let i=0;i<3000&&!window.mahayuga;i++)await new Promise(r=>setTimeout(r,20));
 assert(window.mahayuga,'Ephemeris initialization failed: '+q('error').textContent);
 window.mahayuga.setTime(Date.UTC(2000,0,1,12));q('ncLat').value='51.4779';q('ncLon').value='0';q('ncSet').click();
 const data=window.mahayuga.chartData();assert(data.location.lat===51.4779&&data.location.lon===0,'Location mismatch');
 assert(Number.isFinite(data.ascendant)&&data.positions.length===12,'Invalid natal snapshot');
 assert(q('ncCanvas').width===1200&&!q('ncPNG').disabled&&!q('ncPDF').disabled,'Chart/export controls unavailable');
 q('jyotishTab').click();q('ncFrame').value='yukteswar';q('ncFrame').dispatchEvent(new Event('change'));assert(q('ncMeta').textContent.includes('Yukteswar'),'Sidereal presentation failed');
 let exported=null;const original=URL.createObjectURL;URL.createObjectURL=function(blob){exported=blob;return original.call(URL,blob);};
 q('kairosTransfer').click();assert(exported instanceof Blob,'Transfer export not created');const payload=JSON.parse(await exported.text());assert(payload.schema==='kairos-natal-v1'&&payload.positions.length===10&&payload.location.lat===51.4779,'Transfer schema mismatch');assert(payload.utc==='2000-01-01T12:00:00.000Z','Transfer epoch mismatch');
 result.textContent='KAIROS_STUDIO_PASS';
 }catch(e){result.textContent='KAIROS_STUDIO_FAIL '+e.message;}
})();`;
try{
 let html=fs.readFileSync('natal.html','utf8');
 const hash="'sha256-"+crypto.createHash('sha256').update(harness).digest('base64')+"'";
 html=html.replace(/script-src ([^;]+);/,(_,s)=>'script-src '+s+' '+hash+';').replace('</body>','<script>'+harness+'</script></body>');
 const file=path.join(dir,'test.html');fs.writeFileSync(file,html);
 const dom=cp.execFileSync(process.env.CHROME_BIN||'google-chrome',['--headless','--no-sandbox','--disable-background-networking','--disable-gpu','--no-first-run','--window-size=390,844','--virtual-time-budget=90000','--dump-dom','file://'+file],{encoding:'utf8',timeout:150000,maxBuffer:10*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=dom.match(/<p id="qa-result">([^<]*)<\/p>/);console.log(match?.[1]||'Missing studio result');assert.equal(match?.[1],'KAIROS_STUDIO_PASS');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
