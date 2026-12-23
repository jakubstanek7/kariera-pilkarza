const fs=require('node:fs');
const assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
// Average results of 600 simulated careers per position.
const averages={
 ATT:{balls:0.93,superBalls:0.26,decadeXI:0.72,titles:6.77,g:394.37,a:69.83,caps:129.31,clean:225.27,peak:90.77,pv:33.02e6},
 MID:{balls:0.73,superBalls:0.2,decadeXI:0.71,titles:6.42,g:104.8,a:303.24,caps:125.54,clean:225.19,peak:90.65,pv:32.32e6},
 DEF:{balls:0.65,superBalls:0.19,decadeXI:0.66,titles:6.85,g:38.08,a:54.43,caps:132.1,clean:225.57,peak:90.61,pv:36.73e6},
 GK:{balls:0.56,superBalls:0.19,decadeXI:0.64,titles:6.79,g:0,a:13.04,caps:131.19,clean:240.92,saves:2464.2,peak:90.58,pv:35.48e6}
};
const points=Object.fromEntries(Object.entries(averages).map(([pos,x])=>[pos,careerScore({pos,...x})]));
console.log('Career points:',points);
for(const pos of ['MID','DEF','GK']){
 const lead=1-points[pos]/points.ATT;
 assert.ok(lead>=.01&&lead<=.09,pos+' '+lead);
}
// Clean sheets help the defence only; older defender records without them are not left behind.
assert.equal(careerScore({pos:'ATT',clean:100}),0);
assert.ok(careerScore({pos:'DEF',clean:100})>0);
assert.ok(careerScore({pos:'DEF',m:600,clean:0})>0);
assert.equal(careerScore({pos:'DEF',m:10,clean:0}),0);
assert.equal(careerScore({}),0);
`);
