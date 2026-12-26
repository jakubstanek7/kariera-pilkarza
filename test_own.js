// Own club: buying, signings, the ground, playing there, and the same leagues for the whole room. Weekly league.
const fs=require('node:fs'),assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
const rich=(name='Jan Kos',code='')=>{const G=newCareer(name,'ATT',{},{region:'wlkp_n',code});G.p.money=5e8;return G;};
{
 const G=rich(),list=ownMarket(G);assert.equal(list.length>=3,true);assert.deepEqual(list,ownMarket(G));
 const x=list.find(m=>ownRename(G,m.cid)),old=G.clubs[x.cid].name;
 G.p.money=x.price-1;assert.equal(buyClub(G,x.cid,old),false);G.p.money=5e8;
 for(const bad of ['ab','<img src=x>','a'.repeat(25),'Lech Poznań'])assert.equal(buyClub(G,x.cid,bad),false,bad);
 assert.equal(buyClub(G,G.clubs.find(c=>c.name==='Real Madrid').id,'Mój Klub'),false);
 assert.ok(buyClub(G,x.cid,'  Orły   Jana ',['#c81e34','javascript']));assert.equal(ownClub(G).name,'Orły Jana');assert.equal(G.own.colors,null);
 assert.equal(G.p.money,5e8-x.price);assert.equal(buyClub(G,x.cid,'Drugi'),false);assert.deepEqual(ownMarket(G),[]);
 assert.ok(signOwn(G,'star')&&signOwn(G,'solid'));assert.equal(signOwn(G,'talent'),false);assert.equal(signOwn(G,'star'),false);assert.equal(ownPlus(G),5);
 assert.ok(buildGround(G));assert.equal(buildGround(G),false);
 G.S=runSeason(G);G.phase='playing';assert.equal(signOwn(G,'talent'),false);
 assert.ok(squad(G,ownClub(G)).some(p=>p.name===G.own.men[0].n));
 const sum=finishFlow(G);assert.equal(sum.own.club,'Orły Jana');assert.ok(sum.own.income>0&&sum.own.net<0&&sum.own.net===sum.own.income-sum.own.cost&&!sum.own.broke);
 {const H=structuredClone(G);H.p.money=1e5;assert.deepEqual(payOwn(H,-1e6),{man:H.own.men.length?G.own.men[0].n:''});assert.equal(H.p.money,0);assert.equal(H.own.men.length,1);
  payOwn(H,-1);assert.equal(H.own.men.length,0);assert.ok(payOwn(H,-1).ground);assert.equal(H.own.ground,0);assert.deepEqual(payOwn(H,-1),{fans:true});assert.equal(payOwn(H,5),null);assert.equal(H.p.money,5);
  H.own.ground=5;assert.ok(ownBudget(H,'ekl').net>0);H.own.ground=0;assert.ok(ownBudget(H,'ekl').net<0);}assert.equal(G.own.hist.length,1);
 // Old men leave after three seasons, talents grow.
 G.year+=3;assert.equal(ownPlus(G),2);G.own.men.push({n:'A B',p:'ATT',a:18,kind:'talent',y:G.year-2});assert.equal(ownPlus(G),5);
 for(let i=0;i<20;i++)G.own.men.push({n:'A B',p:'ATT',a:18,kind:'solid',y:G.year});assert.equal(ownPlus(G),16);
}
{
 // From 40 the own club always calls, also in a year of bidding, and gives a place in the team.
 for(let i=0;i<25;i++){
  const G=rich();const x=ownMarket(G)[1];buyClub(G,x.cid);G.p.age=i%2?39:38;for(const k in G.p.sk)G.p.sk[k]=88;G.p.ovr=88;G.S=runSeason(G);finishFlow(G);G.offers=genOffers(G);
  const o=G.offers.findIndex(o=>o.own);if(G.p.age<39){assert.equal(o,-1);continue;}
  assert.ok(o>=0);assert.ok(/gwiazda|podstawowy/.test(G.offers[o].role));assert.equal(canHaggle(G.offers[o]),false);assert.equal(clubRefuses(G,o),false);assert.equal(transferFee(G,G.offers[o]),0);
  applyOffer(G,o);assert.equal(G.cid,x.cid);G.S=runSeason(G);assert.ok(finishFlow(G).own.first);assert.ok(G.cab.some(c=>c.t.startsWith('Prezes na boisku')));
 }
 assert.equal(promisedRole({own:{cid:3}},3,40,'rezerwa'),'podstawowy');assert.equal(promisedRole({own:{cid:3}},4,40,'rezerwa'),'rezerwa');
}
{
 // One owner in a room: everybody gets the same tables, whoever is looking.
 const A=rich('Ala Lis','POKOJ'),B=rich('Bartek Mak','POKOJ'),x=ownMarket(A)[1];
 assert.equal(ownRename(A,x.cid),false);assert.equal(buyClub(A,x.cid,'Inna Nazwa'),false);assert.ok(buyClub(A,x.cid));signOwn(A,'star');signOwn(A,'solid');
 const row=G=>({uid:G.p.name,name:G.p.name,pos:G.p.pos,...clubEntry(G)}),room=me=>[A,B].map(G=>({...row(G),self:G===me}));
 assert.equal(row(A).profile.own.plus,5);const ra=room(A),rb=room(B);
 const base=A.clubs[x.cid].base;A.S=runSeason(A,null,null,ra);B.S=runSeason(B,null,null,rb);
 assert.deepEqual(A.tables,B.tables);assert.ok(A.clubs[x.cid].s0>base+2);assert.deepEqual(squad0(A,A.clubs[x.cid]).filter(p=>!p.you),squad0(B,B.clubs[x.cid]).filter(p=>!p.you));
 // Names from the network never become page code.
 const bad=clubOwners({wcode:'X',year:2026,ghosts:[{profile:{own:{club:'K',plus:999,men:[['<b>x</b>','ATT',20,3],['Jan Kos','ATT',20,99],null]}}}],ownNow:null}).get('K');
 assert.equal(bad.plus,16);assert.deepEqual(bad.men,[['Jan Kos','ATT',20,10]]);
}
`);
const ui=fs.readFileSync(__dirname+'/ui.js','utf8'),cut=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b,ui.indexOf(a)));
eval(cut('const WARSAW','const weekCareers')+`
assert.equal(weekOf(Date.parse('2026-12-27T22:59:00Z')),'2026-12-21');
assert.equal(weekOf(Date.parse('2026-12-27T23:00:00Z')),'2026-12-28');
assert.equal(weekOf(Date.parse('2026-12-28T12:00:00Z'),-1),'2026-12-21');
assert.equal(weekLabel('2026-12-28'),'28.12 – 3.01');`);
console.log('Own club and weekly league OK');
