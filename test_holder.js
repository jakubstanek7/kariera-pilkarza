// The winner of the Champions League defends the cup, Trzcianka can buy Lubuszanin, the rarest card on the last day.
const fs=require('node:fs'),assert=require('node:assert/strict');
const load=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),event=load('event_nye.js');
eval(load('engine.js')+`
const G=newCareer('Jan Kos','ATT',{},{town:'Trzcianka'}),ids=lg=>ordered(G,lg).map(c=>c.id),total=p=>[...p.cl,...p.el,...p.ecl];
const plain=euroPools(G);assert.deepEqual([plain.cl.length,plain.el.length,plain.ecl.length],[16,16,16]);
// Inside the places of its league the holder changes nothing.
G.euro={cl:ids('epl')[1]};assert.deepEqual(euroPools(G),plain);
// Anywhere else it is an extra team, and a place in a smaller cup goes to the next club.
for(const [lg,i] of [['liga',4],['liga',6],['bund',15],['por',0],['ekl',1],['ekl',9],['champ',3],['i',2]]){
 const id=ids(lg)[i];G.euro={cl:id};const p=euroPools(G),all=total(p);
 assert.equal(euroEntry(p,id),'CL');assert.deepEqual([p.cl.length,p.el.length,p.ecl.length],[17,16,16]);assert.equal(new Set(all).size,all.length);
 for(const x of plain.cl)assert.ok(p.cl.includes(x));
}
// The extra team means one more game before the round of 16, and the season still plays to the end.
G.cid=ids('liga')[9];G.euro={cl:G.cid};const S=runSeason(G);assert.equal(S.eu.code,'CL');assert.ok(S.m.some(m=>m.comp==='E'&&/^Liga Mistrzów/.test(m.label)));
{const games=[],teams=ids('epl').slice(0,17).map(id=>({id,name:G.clubs[id].name,str:G.clubs[id].s0}));KOK='t';runKO(teams,null,null,0,1,m=>games.push(m.rn));
 assert.equal(games.length,16);assert.equal(games[0],'Runda wstępna');assert.equal(games.filter(x=>x==='1/8 finału').length,8);assert.equal(games.at(-1),'Finał');}
// Buying the other club of Trzcianka.
const H=newCareer('Jan Kos','ATT',{},{town:'Trzcianka'}),lub=()=>ownMarket(H).filter(x=>H.clubs[x.cid].name==='Lubuszanin Trzcianka');
assert.deepEqual(lub().map(x=>x.price),[OWN_PRICE.v]);H.p.money=5e7;assert.ok(buyClub(H,lub()[0].cid));assert.equal(ownClub(H).name,'Lubuszanin Trzcianka');
const P=newCareer('Jan Kos','ATT',{},{town:'Piła'});assert.equal(townPride(P),null);
// The rarest card.
const clock=t=>{Date.now=()=>Date.parse(t);polishAt=0;},chance=new Function('polishDay','NYE_DAYS',event.match(/const NYE_DROP[^\\n]*/)[0]+';return nyeRocket();');
const career=t=>{clock(t);return 1-(1-chance(polishDay,NYE_DAYS))**20;};
for(const t of ['2027-01-01T12:00:00Z','2027-01-02T22:59:00Z'])assert.ok(career(t)>.015&&career(t)<.025);
for(const t of ['2027-01-02T23:01:00Z','2027-01-03T22:59:00Z'])assert.ok(career(t)>.045&&career(t)<.055);
console.log('Cup holder, Lubuszanin and the rarest card OK');
`);
