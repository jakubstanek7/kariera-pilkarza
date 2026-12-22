const fs=require('node:fs');
const assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
// Average results of 750 simulated careers per position.
const averages={
 ATT:{balls:.99,superBalls:.25,decadeXI:.72,titles:6.9,g:397,a:70.42,caps:129.04,clean:225.31,peak:90.86,pv:32.83e6},
 MID:{balls:.72,superBalls:.21,decadeXI:.69,titles:6.63,g:104.84,a:304.11,caps:124.96,clean:224.79,peak:90.57,pv:32.32e6},
 DEF:{balls:.63,superBalls:.18,decadeXI:.67,titles:6.91,g:38.04,a:54.99,caps:132.13,clean:225.55,peak:90.62,pv:36.69e6},
 GK:{balls:.47,superBalls:.19,decadeXI:.6,titles:6.83,g:0,a:13.05,caps:130.63,clean:240.87,saves:2462.93,peak:90.46,pv:34.77e6}
};
const points=Object.fromEntries(Object.entries(averages).map(([pos,x])=>[pos,careerScore({pos,...x})]));
console.log('Career points:',points);
for(const pos of ['MID','DEF','GK']){
 const lead=points.ATT-points[pos];
 assert.ok(lead>=5&&lead<=45,pos+' '+lead);
}
// Clean sheets help the defence only; older defender records without them are not left behind.
assert.equal(careerScore({pos:'ATT',clean:100}),0);
assert.ok(careerScore({pos:'DEF',clean:100})>0);
assert.ok(careerScore({pos:'DEF',m:600,clean:0})>0);
assert.equal(careerScore({pos:'DEF',m:10,clean:0}),0);
assert.equal(careerScore({}),0);
`);
