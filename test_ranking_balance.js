const fs=require('node:fs');
const assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
// Average results of 450 simulated careers per position.
const averages={
 ATT:{balls:1.9,titles:5.33,g:327.1,a:54.75,caps:92.9,clean:177.22,peak:90.19,pv:38.46e6},
 MID:{balls:.67,titles:4.48,g:82.43,a:154.41,caps:90.21,clean:174.37,peak:89.42,pv:34.78e6},
 DEF:{balls:1.04,titles:5,g:30.74,a:44.87,caps:96.91,clean:179.99,peak:90.09,pv:40.16e6},
 GK:{balls:.28,titles:5.14,g:0,a:10.71,caps:91.99,clean:187.05,saves:1927.21,peak:89.67,pv:35.89e6}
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
