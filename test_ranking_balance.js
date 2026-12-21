const fs=require('node:fs');
const assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
// Average results of 900 simulated careers per position.
const averages={
 ATT:{balls:.93,superBalls:.19,decadeXI:.63,titles:5.02,g:303.48,a:54.72,caps:88.97,clean:172.6,peak:88.81,pv:31.41e6},
 MID:{balls:.39,superBalls:.17,decadeXI:.47,titles:4.46,g:81.64,a:149.92,caps:86.04,clean:170.65,peak:88.37,pv:29.34e6},
 DEF:{balls:.58,superBalls:.17,decadeXI:.55,titles:4.82,g:30.8,a:43.9,caps:91.41,clean:177.51,peak:89.03,pv:33.22e6},
 GK:{balls:.17,superBalls:.14,decadeXI:.53,titles:4.92,g:0,a:10.17,caps:88.02,clean:182.63,saves:1881.28,peak:88.32,pv:28.74e6}
};
const points=Object.fromEntries(Object.entries(averages).map(([pos,x])=>[pos,careerScore({pos,...x})]));
console.log('Career points:',points);
for(const pos of ['MID','DEF','GK']){
 const lead=points.ATT-points[pos];
 assert.ok(lead>=15&&lead<=25,pos+' '+lead);
}
// Clean sheets help the defence only; older defender records without them are not left behind.
assert.equal(careerScore({pos:'ATT',clean:100}),0);
assert.ok(careerScore({pos:'DEF',clean:100})>0);
assert.ok(careerScore({pos:'DEF',m:600,clean:0})>0);
assert.equal(careerScore({pos:'DEF',m:10,clean:0}),0);
assert.equal(careerScore({}),0);
`);
