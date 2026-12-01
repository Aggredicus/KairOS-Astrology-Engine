const fs=require('node:fs');const crypto=require('node:crypto');const read=p=>fs.readFileSync(p,'utf8');const h=s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'";
const scripts=[read('vendor/astronomy.browser.min.js'),read('src/chronos/index.cjs'),read('src/core.cjs'),read('src/app.js')];if(scripts.some(s=>/<\/script/i.test(s)))throw Error('Unsafe closing script tag');
let html=read('src/template.html');['VENDOR','CHRONOS','CORE','APP'].forEach((k,i)=>{html=html.replace('/*'+k+'*/',()=>scripts[i]);});
html=html.replace("script-src 'unsafe-inline'","script-src "+scripts.map(h).join(' '));
fs.writeFileSync('index.html',html);console.log('Built index.html');
