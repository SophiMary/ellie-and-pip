"""Apply the app-style layout to every product page (/<T-shirt>/index.html). Safe to run again."""
import glob, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAV='<nav><a href="/grown-ups/">Grown-ups</a><a href="/kids/">Kids</a><a href="/books/">Books</a></nav>'
FOOT=('<footer class="ft"><img src="/img/logo.webp" alt="Ellie &amp; Pip"><p class="tg">Little things, big love</p>'
 '<span style="opacity:.8">Made with love in Bengaluru, India</span>'
 '<div class="fl"><a href="https://instagram.com/ellie_n_pip">Instagram</a><a class="w" href="https://wa.me/918892181354?text=Hi%20Ellie%20%26%20Pip!">WhatsApp</a><a href="mailto:support@ellieandpip.co.in">Email us</a></div>'
 '<p class="lg">Ellie &amp; Pip is owned and run by Sophia Mary, Bengaluru. Online payments are received in her name.<br>'
 '<a href="/contact/">Contact</a> · <a href="/shipping-policy/">Shipping</a> · <a href="/refund-policy/">Refunds</a> · <a href="/terms/">Terms</a> · <a href="/privacy-policy/">Privacy</a></p></footer>')
n=0
for f in sorted(glob.glob(os.path.join(ROOT,'*','index.html'))):
    t=open(f,encoding='utf-8').read()
    if '<div class="gal">' not in t: continue
    o=t
    if '/css/pp.css' not in t: t=t.replace('</head>','<link rel="stylesheet" href="/css/pp.css?v=1">\n</head>',1)
    if '/js/pp.js' not in t: t=t.replace('</body>','<script src="/js/pp.js?v=1" defer></script>\n</body>',1)
    t=re.sub(r'<nav>.*?</nav>',NAV,t,count=1,flags=re.S)
    book='happy-abc' in f
    t=t.replace('href="/#grown-ups"','href="/grown-ups/"').replace('href="/#kids"','href="/books/"' if book else 'href="/kids/"')
    if book: t=t.replace('>Kids</a> ›','>Books</a> ›',1)
    m=re.search(r'\n?<p class="desc">.*?</p>',t,re.S)
    if m and '<p class="perk">' in t and t.index(m.group(0))<t.index('<div class="btns">' if '<div class="btns">' in t else '<p class="perk">'):
        d=m.group(0); t=t.replace(d,'',1); t=t.replace('<p class="perk">',d.strip()+'\n<p class="perk">',1)
    t=re.sub(r'<footer[^>]*>.*?</footer>',FOOT,t,count=1,flags=re.S)
    if t!=o: open(f,'w',encoding='utf-8').write(t); n+=1
print('updated',n,'pages')
