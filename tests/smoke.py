from pathlib import Path
import tempfile, os, threading, http.server, functools
root = Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
tmp = tempfile.TemporaryDirectory()
os.chdir(tmp.name)
Path('edit').mkdir()
from playwright.sync_api import sync_playwright
from PIL import Image
import json
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=810),device_scale_factor=2,reduced_motion='reduce')
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{server.server_port}/')
 p.evaluate('document.fonts.ready');p.evaluate('ready')
 def click(name):p.get_by_text(name,exact=True).first.click()
 def field(n,v):p.get_by_label(n,exact=True).fill(str(v))
 def snap(n):
  p.evaluate('window.scrollTo(0,0)')
  p.wait_for_timeout(130)
  p.screenshot(path='edit/web'+str(n)+'.png')
  assert p.evaluate('document.body.scrollWidth<=innerWidth')
 def val():return p.evaluate('bill()')
 snap(0)
 p.locator('main .cta').click();click('Mumbai');click('Next →');click('Premium apartment');snap(1)
 click('Back');assert p.evaluate('s.city')==4
 click('Kochi');click('Next →');assert val()['total']==62000
 click('Next →');p.get_by_label('Choose ride').select_option(label='BMW');snap(2)
 click('Next →');click('Maldives');field('Trips / year',4);p.locator('.tile').nth(5).evaluate('(el)=>el.scrollIntoView({block: "center"})');p.screenshot(path='edit/web3.png')
 click('Dubai');assert val()['travel']==35000
 p.locator('.tile').nth(2).click();assert val()['travel']==30000
 click('Next →')
 field('Groceries',-100);assert val()['total']==175000
 for n,v in [('Groceries',10000),('Restaurants',7000),('Food delivery',3000),('Shopping',15000),('Entertainment',7500)]:field(n,v)
 field('Irregular costs / year',12000);assert val()['spend']==218500
 field('Irregular costs / year',0);snap(4)
 click('Next →');field('Monthly savings',30000);snap(5);click('Next →');snap(6)
 click('REVEAL MY DREAM BILL');snap(7)
 assert val()['total']==247500
 click('Yearly');assert p.locator('#total').inner_text()=='₹29,70,000'
 click('Monthly');field('Monthly take-home',200000);assert '47,500' in p.locator('#check').inner_text()
 click('Download My Story')
 for i in range(3):
  p.locator('#theme').select_option(index=i)
  p.wait_for_function('png && png.name.includes(document.querySelector("#theme").value)')
  with p.expect_download() as info:click('Download PNG')
  dl=info.value;dl.save_as(dl.suggested_filename);assert Image.open(dl.suggested_filename).size==(1080,1920)
 p.locator('#sharebox button').first.click()
 click('Honda Activa');snap(8);assert val()['total']==167500
 assert '80,000' in p.locator('#change').inner_text()
 click('Yearly');assert p.locator('#total').inner_text()=='₹20,10,000'
 result=val()
 p.locator('.logo').click();click('Try a Demo');demo=val();assert demo['total']==247500
 for width in [320,360,430,1366]:
  p.set_viewport_size(dict(width=width,height=860))
  for step in range(9):
   p.evaluate(f'go({step})')
   assert p.evaluate('document.body.scrollWidth<=innerWidth'), (width,step)
   if width==1366 and step==0:snap('desktop')
 assert p.evaluate('[...images,face].every(x=>x.naturalWidth>0)')
 print(errors);assert not errors
 open('edit/calculations.json','w').write(json.dumps(dict(BMW=demo,Activa=result,difference=demo['total']-result['total']),indent=2))
 print('PASS')
 b.close()
server.shutdown();server.server_close();os.chdir(root);tmp.cleanup()
