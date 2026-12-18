"""Build the 1200x630 link-preview card for every product -> img/share/<id>.jpg
Needs playwright, and the site served locally:  python3 -m http.server 8844
Usage: python3 tools/build_share_cards.py <folder with anton/ and lora/ from npm @fontsource>  [product-id ...]"""
import sys, os, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=sys.argv[1]; only=sys.argv[2:]
# Real customer/child photos stay out of link previews; use the plain tee.
OVERRIDE={'here-comes-trouble':'img/cover-trouble.webp'}
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
font=lambda n,f,w:"@font-face{font-family:%s;font-weight:%s;src:url(data:font/woff2;base64,%s)}"%(n,w,b64(os.path.join(F,f)))
CSS=font('Anton','anton/files/anton-latin-400-normal.woff2',400)+font('Lora','lora/files/lora-latin-600-normal.woff2',600)+"""
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#FDF6EC;display:flex;color:#4E3328;overflow:hidden}
.t{flex:1;padding:48px 44px 48px 64px;display:flex;flex-direction:column;justify-content:center;gap:26px}
.l{width:132px;height:132px;object-fit:contain}h1{font:400 78px/1.06 Anton;text-transform:uppercase}h1 em{font-style:normal;color:#C9838A}
p{font:600 27px Lora}.i{width:560px;height:630px;background:#F1F1F1}.i img{width:100%;height:100%;object-fit:cover;display:block}"""
os.makedirs(R+'/img/share',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':630})
    g.goto('http://localhost:8844/',wait_until='domcontentloaded')
    items=g.evaluate("PRODUCTS.map(p=>({id:p.id,h:p.nameHtml||p.name,c:p.cover||p.image(p.startColour,'back')}))")
    for x in items:
        if only and x['id'] not in only: continue
        g.goto('http://localhost:8844/robots.txt')
        g.set_content(f"<style>{CSS}</style><div class=t><img class=l src='/img/logo.webp'><h1>{x['h']}</h1><p>ellieandpip.co.in</p></div><div class=i><img src='/{OVERRIDE.get(x['id'],x['c'])}'></div>",wait_until='load')
        g.evaluate("""async()=>{await document.fonts.ready;const h=document.querySelector('h1'),t=document.querySelector('.t');let s=78;while((h.offsetHeight>290||h.scrollWidth>h.clientWidth)&&s>40){s-=2;h.style.fontSize=s+'px'}}""")
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f"{R}/img/share/{x['id']}.jpg",quality=86,progressive=True)
    b.close(); print(len(items),'products')
