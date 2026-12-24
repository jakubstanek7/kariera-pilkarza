// Test the HTTP handler locally using Node 22.13+ and a simulated Auth service.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const source=fs.readFileSync(__dirname+'/supabase/functions/player-register/index.ts','utf8');
let handler,limit=true,duplicates=false,calls=[];
const fetch=async (url,options)=>{
 const data=JSON.parse(options.body);
 calls.push({url,data});
 if(url.endsWith('/rpc/take_signup_attempt'))return Response.json(limit);
 if(duplicates)return Response.json({code:'email_exists'},{status:422});
 return Response.json({id:'private',email:data.email});
};
vm.runInNewContext(stripTypeScriptTypes(source),{
 Deno:{serve:fn=>{handler=fn;},env:{get:k=>k==='SUPABASE_URL'?'https://auth.test':'mock-server-only'}},
 Response,AbortSignal,TextEncoder,crypto:globalThis.crypto,btoa,fetch
});
const send=(login,password='test-password',origin='https://karierapilkarza.pl')=>handler(new Request('https://auth.test/functions/v1/player-register',{
 method:'POST',headers:{origin,'content-type':'application/json','x-forwarded-for':'192.0.2.1'},
 body:JSON.stringify({login,password,email:'ignore@example.org',role:'service_role'})
}));
(async()=>{
 for(const bad of ['_bad','a','test@name','x y','guest<script>'])assert.equal((await send(bad)).status,400);
 assert.equal((await send('jan','short')).status,400);
 assert.equal((await send('jan','test-password','https://foreign.test')).status,403);
 assert.equal(calls.length,0);
 const response=await send('Jan_23');
 assert.equal(response.status,201);assert.deepEqual(await response.json(),{ok:true});
 assert.equal(calls.length,2);
 assert.deepEqual(calls[1].data,{email:'jan_23@players.karierapilkarza.invalid',password:'test-password',email_confirm:true});
 duplicates=true;assert.equal((await send('Jan_23')).status,409);
 limit=false;assert.equal((await send('Jan_23')).status,429);
 assert.equal(calls.length,5);
 console.log('Registration validation, restricted parameters, duplicates and rate limits OK');
})().catch(err=>{console.error(err);process.exitCode=1;});