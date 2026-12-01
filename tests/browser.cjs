const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kairos-browser-'));
const harness=`(async()=>{
 const result=document.createElement('p');result.id='qa-result';document.body.append(result);
 const q=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m);};
 try{
 assert(q('nowStatus').textContent.startsWith('Computed'),'Initial astronomy failed: '+q('nowStatus').textContent);
 q('epoch').value='2024-04-08T00:00';q('calculate').click();assert(q('nowStatus').textContent.startsWith('Computed'),'Fixed epoch calculation');
 q('birth').value='1990-01-01T12:00';q('birthLat').value='42.96';q('birthLon').value='-85.67';q('birthMode').value='offset';q('birthMode').dispatchEvent(new Event('change'));q('birthOffset').value='-5';q('birthCalc').click();assert(q('birthStatus').textContent.includes('calculated'),'Natal calculation');assert(q('natalDetails').textContent.includes('Ascendant')&&q('natalDetails').textContent.includes('1990-01-01T17:00:00'),'Birthplace/UTC offset failed');
 assert(q('current').textContent.includes('Astronomical positions and motion (CHRONOS)'),'CHRONOS snapshot missing');q('birthMode').value='zone';q('birthMode').dispatchEvent(new Event('change'));q('birthZone').value='America/Detroit';q('birth').value='2024-03-10T02:30';q('birthCalc').click();assert(q('birthStatus').textContent.includes('did not occur'),'DST gap accepted');q('birth').value='2024-11-03T01:30';q('birthCalc').click();assert(q('birthStatus').textContent.includes('occurred twice'),'DST fold not flagged');q('birthFold').value='later';q('birthCalc').click();assert(q('natalDetails').textContent.includes('2024-11-03T06:30:00'),'DST fold choice wrong');q('birth').value='1990-01-01T12:00';q('birthFold').value='reject';q('birthCalc').click();assert(q('natalDetails').textContent.includes('1990-01-01T17:00:00'),'Birth IANA conversion wrong');document.querySelector('[data-tab=explore]').click();q('matrixMode').value='cross';q('matrixMode').dispatchEvent(new Event('change'));assert(q('matrix').querySelectorAll('tr').length>100,'Cross matrix missing');
 document.querySelector('[data-tab=find]').click();q('horizon').value='7';q('copyElectionBirth').click();assert(q('electionLat').value==='42.96'&&q('electionLon').value==='-85.67','Copy birthplace failed');q('electionZone').value='America/Detroit';q('mode').value='best';q('localRank').checked=true;q('search').click();
 for(let i=0;i<3000&&q('search').disabled;i++)await new Promise(r=>setTimeout(r,20));
 assert(!q('search').disabled,'Search timeout');assert(q('searchStatus').textContent.includes('candidate segments'),q('searchStatus').textContent);assert(q('results').querySelector('article'),'No candidate results for reference inputs');
 assert(q('results').textContent.includes('America/Detroit')&&q('results').textContent.includes('At midpoint: Ascendant'),'Local election results missing');const count=q('results').querySelectorAll('article').length;assert(count<=12&&count>0,'Unexpected count');
 q('clearBirth').click();assert(q('birth').value===''&&!q('results').children.length,'Clear birth privacy');
 result.textContent='KAIROS_SMOKE_PASS';
 }catch(e){result.textContent='KAIROS_SMOKE_FAIL '+e.message;}
})();`;
try{
 let html=fs.readFileSync('index.html','utf8');
 const hash="'sha256-"+crypto.createHash('sha256').update(harness).digest('base64')+"'";
 html=html.replace(/script-src ([^;]+);/,(_,s)=>'script-src '+s+' '+hash+';').replace('</body>','<script>'+harness+'</script></body>');
 const file=path.join(dir,'test.html');fs.writeFileSync(file,html);
 // CI-only browser process; no sandbox is needed to handle only our local trusted fixture.
 const dom=cp.execFileSync(process.env.CHROME_BIN||'google-chrome',['--headless','--no-sandbox','--disable-background-networking','--disable-gpu','--no-first-run','--window-size=390,844','--virtual-time-budget=90000','--dump-dom','file://'+file],{encoding:'utf8',timeout:150000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=dom.match(/<p id="qa-result">([^<]*)<\/p>/);console.log(match?.[1]||'Missing browser result');assert.equal(match?.[1],'KAIROS_SMOKE_PASS');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
