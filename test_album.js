// Two browsers with separate storage share one sticker album through a code.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'),noop=()=>{},docs=new Map();
let offline=false;
const db={doc:path=>({get:async()=>{if(offline)throw Error('offline');const s=docs.get(path);return {exists:!!s,data:()=>JSON.parse(s)};},set:async d=>{if(offline)throw Error('offline');docs.set(path,JSON.stringify(d));}})};
function browser(){
 const storage=new Map(),app={querySelector:()=>null};
 const ctx=vm.createContext({location:{},navigator:{},URLSearchParams,TextEncoder,crypto:webcrypto,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
  localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v))},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop,db});
 vm.runInContext(source+';render=()=>{};MP.ok=true;MP.db=db;',ctx);
 return code=>vm.runInContext(code,ctx);
}
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
(async()=>{
 const a=browser(),b=browser(),keys=run=>Object.keys(run('tGet()')).sort();
 a(`tSet({first:{n:'Jan',num:9,y:2027,club:'Lech Poznań',age:18},'daily:2026-12-24':1})`);
 b(`tSet({first:{n:'Ola',num:1,y:2030,club:'Wisła Kraków',age:21},hat1:{n:'Ola',num:1,y:2031,club:'Wisła Kraków',age:22}})`);
 assert.equal(await a('syncAlbum()'),false);assert.equal(docs.size,0,'nothing goes online before joining');
 const code=a('newAlbumCode()');assert.equal(a(`cleanAlbumCode('${code}')`),code);
 assert.equal(a(`cleanAlbumCode(albumUrl('${code}'))`),code,'a pasted link works like the code');
 assert.equal(a(`cleanAlbumCode(' '+showAlbumCode('${code}').toLowerCase()+' ')`),code);
 for(const bad of ['','ABC','ABCDE-2345O','ABCDE-234567'])assert.equal(a(`cleanAlbumCode('${bad}')`),'');
 a(`writePref('-album','${code}')`);assert.equal(await a('syncAlbum()'),true);
 assert.ok(![...docs.keys()][0].includes(code),'the code itself never reaches the database');
 b(`writePref('-album','${code}')`);assert.equal(await b('syncAlbum()'),true);await a('syncAlbum()');
 same(keys(a),['daily:2026-12-24','first','hat1']);same(keys(b),keys(a));
 assert.equal(b('tGet().first.n'),'Jan');assert.equal(a('albumCount()'),2,'a sticker both had counts once');
 // Won offline, delivered later.
 offline=true;b(`tStore({...tGet(),cup1:1})`);assert.equal(await b('syncAlbum()'),false);assert.equal(b('ALBUM.failed'),true);
 offline=false;await b('syncAlbum()');await a('syncAlbum()');assert.ok(keys(a).includes('cup1'));
 // Both save at the same moment: whatever was overwritten comes back.
 a('tStore({...tGet(),promo:1})');b('tStore({...tGet(),cap1:1})');await Promise.all([a('syncAlbum()'),b('syncAlbum()')]);
 for(let i=0;i<2;i++){await a('syncAlbum()');await b('syncAlbum()');}
 same(keys(a),keys(b));assert.ok(keys(a).includes('promo')&&keys(a).includes('cap1'));
 // Foreign junk in the database is ignored.
 const path=[...docs.keys()][0],doc=JSON.parse(docs.get(path));
 Object.assign(doc.t,{hack:1,'daily:<b>':1,__proto__x:1,abroad:{n:'<img>',num:'<img src=x>',y:2030,age:20,club:5},wunder:{y:'<script>',age:1}});docs.set(path,JSON.stringify(doc));
 await a('syncAlbum()');assert.ok(!keys(a).some(k=>/hack|<|proto/.test(k)));
 same(a('tGet().abroad'),{n:'<img>',num:10,y:2030,club:'5',age:20});assert.equal(a('tGet().wunder'),1);
 // Leaving keeps the stickers and stops sharing.
 b(`writePref('-album','')`);const before=docs.get(path);b(`tSet({...tGet(),captain:1})`);await b('syncAlbum()');assert.equal(docs.get(path),before);assert.ok(keys(b).includes('first'));
 assert.equal(await a(`readAlbum('${a('newAlbumCode()')}')`),null);
 // Photos in the cabinet and the album button must not share a style.
 a(`G=newCareer('Jan','ATT',{},{code:''});G.moments={young:{y:2027,label:'Liga',opp:'X',club:'Y',g:2,a:0,r:8,gf:2,ga:0,age:20}}`);
 assert.ok(a('momentAlbum()').includes('class=momentRow')&&!a('momentAlbum()').includes('albumRow'));
 console.log('album ok');
})().catch(e=>{console.error(e);process.exit(1);});
