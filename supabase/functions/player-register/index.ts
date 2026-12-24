// The standard Supabase Auth client handles sign-in, sessions and password changes.
// Only this endpoint can confirm an internal username alias without sending mail.
const origins = new Set(['https://karierapilkarza.pl','https://www.karierapilkarza.pl','https://karierapilkarza.pages.dev']);
Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') || '';
  if (origin && !origins.has(origin) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    return new Response(null, {status:403});
  const headers = {
    'Access-Control-Allow-Origin': origin || 'https://karierapilkarza.pl',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control':'no-store', 'Vary':'Origin'
  };
  const reply = (status: number) => Response.json({ok:status===201}, {status,headers});
  if (req.method==='OPTIONS') return new Response(null,{status:204,headers});
  if (req.method!=='POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply(400);
  if (Number(req.headers.get('content-length'))>1024) return reply(413);
  const input = await req.json().catch(()=>null);
  const login = typeof input?.login==='string' ? input.login.trim().toLowerCase() : '';
  const password = input?.password;
  if (!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(login) || typeof password!=='string' ||
      password.length<8 || new TextEncoder().encode(password).length>72) return reply(400);

  const base = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base || !key) return reply(503);
  const post = (path: string, data: object) => fetch(base+path,{
    method:'POST', headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify(data),signal:AbortSignal.timeout(10000)
  });
  try {
    const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim();
    if (!ip) return reply(503);
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode('signup:'+ip));
    const rate = await post('/rest/v1/rpc/take_signup_attempt',{bucket_id:btoa(String.fromCharCode(...new Uint8Array(digest)))});
    if (!rate.ok) return reply(503);
    if (await rate.json()!==true) return reply(429);
    const result = await post('/auth/v1/admin/users',{
      email:login+'@players.karierapilkarza.invalid', password, email_confirm:true
    });
    if (result.ok) return reply(201);
    const err = await result.json().catch(()=>({}));
    if (['email_exists','user_already_exists'].includes(err.code)) return reply(409);
    return reply(result.status===422 ? 400 : 503);
  } catch {return reply(503);}
});
