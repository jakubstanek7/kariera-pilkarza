const fs = require('node:fs');
const assert = require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8') + `
let game=newCareer('Test','MID',{}, {});
assert.equal(subscribe(game,'diet'),false);
game.p.money=999999;
assert.equal(subscribe(game,'diet'),false);
assert.equal(game.p.money,999999);
game.p.money=30000000;
assert.equal(subscribe(game,'clinic'),false);
game.p.age=34;
for(const item of SERVICES){
  const copy=structuredClone(game);
  assert.ok(subscribe(copy,item.id));
  for(const other of SERVICES.filter(s=>s.group===item.group)){
    assert.equal(subscribe(copy,other.id),false);
  }
  assert.equal(copy.p.money,game.p.money-item.price);
}
assert.equal(trainingPoints({id:'pitch'},{m:19}),1);
assert.equal(trainingPoints({id:'pitch'},{m:20}),2);
assert.equal(trainingPoints({id:'psy'},{rn:0},0),0);
assert.equal(trainingPoints({id:'psy'},{rn:5},6.49),1);
assert.equal(trainingPoints({id:'psy'},{rn:5},6.5),0);
assert.equal(trainingPoints({id:'coach'},{}),1);
game.p.sk.spd=85;
assert.equal(subscribe(game,'speed'),false);
game.p.sk.spd=84;
const training=structuredClone(game);
assert.ok(subscribe(training,'speed'));
assert.ok(subscribe(training,'clinic'));
rand=()=>0.5;
const normal=naturalDev(structuredClone(game.p));
const paid=naturalDev(training.p,activeServices(training));
assert.equal(paid.spd,normal.spd+2);
// The deployed clinic halves total age losses after the speed bonus.
const loss=changes=>Object.values(changes).reduce((n,x)=>n+Math.max(0,-x),0);
assert.equal(loss(paid),Math.floor((loss(normal)-1)/2));
wb();
assert.ok(subscribe(game,'pitch'));
assert.ok(subscribe(game,'physio'));
game=JSON.parse(JSON.stringify(game));
upgradeShop(game);
assert.equal(activeServices(game).length,2);
const savedBalance=game.p.money;
for(const x of SERVICES)assert.equal(subscribe(game,x.id),false);
assert.equal(game.p.money,savedBalance);
game.nextInj={d:12};
const balance=game.p.money;
game.S=runSeason(game);
assert.equal(game.S.inj.d,10);
game.S.st.g=500;
const summary=finishSeason(game,game.S);
assert.equal(summary.pts.tot,50);
assert.equal(game.p.money,balance+summary.sal);
assert.equal(summary.serviceCost,12500000);
const endBalance=game.p.money;
game.offers=[{cid:game.cid,yrs:1}];
applyOffer(game,0);
assert.equal(activeServices(game).length,0);
assert.equal(game.p.money,endBalance);
assert.ok(subscribe(game,'diet'));
assert.equal(game.p.money,endBalance-1000000);
assert.equal(activeServices(game).length,1);
// Chosen services renew by themselves in every new season, but only with enough money.
{
 const next=()=>{game.offers=[{cid:game.cid,yrs:1}];applyOffer(game,0);},on=()=>activeServices(game).map(x=>x.id).join();
 toggleRenewal(game,'diet');toggleRenewal(game,'coach');game.p.money=10000000;next();
 assert.equal(on(),'coach,diet');assert.equal(game.p.money,6000000);assert.deepEqual(game.renewed,{y:game.year,paid:['coach','diet'],short:[]});
 // One of each group; switching another on turns the former off.
 toggleRenewal(game,'clinic');assert.deepEqual(game.autoServices,['coach','clinic']);next();
 assert.equal(on(),'coach');assert.equal(game.p.money,3000000);assert.deepEqual(game.renewed.short,['clinic']);
 game.p.money=50000000;next();assert.equal(on(),'coach,clinic');assert.equal(game.p.money,32000000);
 toggleRenewal(game,'coach');toggleRenewal(game,'clinic');next();assert.equal(on(),'');assert.equal(game.p.money,32000000);assert.ok(!game.renewed);
 // The clinic waits for the right age, and the last year buys nothing.
 toggleRenewal(game,'clinic');game.p.age=30;next();assert.equal(on(),'');assert.ok(!game.renewed);game.p.age=32;next();assert.equal(on(),'clinic');
 const money=game.p.money;game.p.age=44;next();assert.equal(on(),'');assert.equal(game.p.money,money);assert.equal(toggleRenewal(game,'constructor'),false);
}
console.log('Services OK');
`);
