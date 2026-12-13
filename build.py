e=open('engine.js').read();u=open('ui.js').read();h=open('head.html').read();c=open('style.css').read()
h=h.replace("</style></head>",c+"\n</style></head>")
open('index.html','w').write(h+"<script>\n"+e+"\n</script>\n<script>\n"+u+"\n</script></body></html>")
import os,shutil
os.makedirs('public',exist_ok=True);shutil.copyfile('index.html','public/index.html')
shutil.copyfile('vendor-supabase.js','public/supabase.js')
for f in ['manifest.webmanifest','sw.js']: shutil.copyfile(f,'public/'+f)
if os.path.isdir('public/icons'): shutil.rmtree('public/icons')
shutil.copytree('icons','public/icons')
