from playwright.sync_api import sync_playwright
MOCK="""
window.__docs={};window.__emit=[];
window.claude={use:async(n)=>{
 if(n==='user')return {id:async()=>'u1'};
 if(n==='db')return {collection:(p)=>({where:()=>({onSnapshot:(f)=>{f({docs:[{data:()=>({uid:'u2',world:'kasia-jakub',name:'Kasia',pos:'ATT',age:20,ovr:70,club:'Lubuszanin Trzcianka',y:2090,t:Date.now(),g:5})}]});return ()=>{};}}),onSnapshot:(f)=>{window.__snap=f;f({docs:[{data:()=>({uid:'u2',name:'Kasia <b>X</b>',pos:'ATT',age:20,ovr:70,club:'Lech Poznań',g:50,a:10,m:80,balls:0,titles:2,bscore:95})}]});}}),doc:(p)=>({set:async(d)=>{window.__docs[p]=d;},get:async()=>({exists:!!window.__docs[p],data:()=>window.__docs[p]})})};
 if(n==='room')return {on:(t,f)=>{window.__feed=f;},onPeers:(f)=>{f([{state:{name:'Kasia',club:'Lech',ovr:70}}]);},presence:()=>{},emit:(t,d)=>{window.__emit.push([t,d]);}};
 return null;}};
"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':400,'height':800});errs=[]
    pg.add_init_script(MOCK)
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/game/index.html')
    def c(sel):pg.click(sel);pg.wait_for_timeout(80)
    c('[data-a=new][data-n="1"]');pg.fill('#nm','Jan Test');pg.fill('#tw','Trzcianka');pg.fill('#wc','kasia-jakub');pg.screenshot(path='create.png');c('[data-a=start]')
    print('club:',pg.inner_text('.pc')[:120].replace('\n',' | '))
    for s in range(3):
        c('[data-a=play]');pg.wait_for_timeout(300);c('[data-a=skip]');c('[data-a=sum]')
        while pg.query_selector('[data-a=cel]'):c('[data-a=cel]')
        if s==0:pg.screenshot(path='sum.png',full_page=True)
        c('[data-a=toev]')
        while pg.query_selector('[data-a=evo]') or pg.query_selector('[data-a=evn]'):
            if pg.query_selector('[data-a=evo]'):c('[data-a=evo]')
            else:c('[data-a=evn]')
        c('[data-a=aauto]');c('[data-a=adone]');c('[data-a=pickoff]')
    c('[data-a=tbcfg]');c('[data-a=tbn][data-n="10"]');c('[data-a=tbgo]');c('[data-a=back]')
    c('[data-a=tab][data-k=rank]');c('[data-a=rk][data-k=mp]');pg.screenshot(path='mp.png',full_page=True)
    print('docs',pg.evaluate('JSON.stringify(window.__docs)')[:200],'emit',pg.evaluate('window.__emit.length'))
    for k in ['table','club','cab']:
        c(f'[data-a=tab][data-k={k}]')
    print('errors',errs)
    b.close()
