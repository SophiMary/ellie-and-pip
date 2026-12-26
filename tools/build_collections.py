"""Build /grown-ups/, /kids/, /books/ from index.html.
Run after every change to index.html:  python3 tools/build_collections.py
The pages are the same app as the homepage; index.html switches to "collection mode" by URL path."""
import re, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://ellieandpip.co.in'
PAGES = {
  'grown-ups': ('Grown-ups T-Shirts | Ellie & Pip, Bengaluru',
                'Oversized slogan T-shirts for grown-ups: Filter Coffee, Chaya Kudicho, Namma Bengaluru, anime and moods & memes. 180 GSM cotton, printed fresh in Bengaluru. COD available.'),
  'kids':      ('Kids T-Shirts | Ellie & Pip, Bengaluru',
                'Cute kids T-shirts for girls and boys, 0-12 months to 13 years, plus Dino Family matching sets. Printed fresh in Bengaluru. COD available.'),
  'books':     ('Kids Books | Ellie & Pip, Bengaluru',
                'Picture books for little ones from Ellie & Pip, including the Happy ABC book.'),
}
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
for slug, (title, desc) in PAGES.items():
    url = f'{SITE}/{slug}/'
    t = src.replace('<head>', '<head>\n<!-- GENERATED from index.html by tools/build_collections.py. Do not edit by hand. -->\n<base href="/">', 1)
    t = re.sub(r'<title>.*?</title>', '<title>' + html.escape(title) + '</title>', t, count=1, flags=re.S)
    t = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), t, count=1)
    t = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + html.escape(title), t, count=1)
    t = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), t, count=1)
    t = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, t, count=1)
    t = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, t, count=1)
    os.makedirs(os.path.join(ROOT, slug), exist_ok=True)
    open(os.path.join(ROOT, slug, 'index.html'), 'w', encoding='utf-8').write(
        t)
    print('built', slug)

# prices.json: the checkout Worker reads this, so new T-shirts and price changes need no Cloudflare update.
import json
body = src[src.index('var PRODUCTS = ['):]
prices = {}
for block in re.split(r'^    id: ', body, flags=re.M)[1:]:
    block = block.split('\n  }', 1)[0]
    pid = json.loads(re.match(r'"[^"]+"', block).group(0))
    name = json.loads(re.search(r'^    name: ("(?:[^"\\]|\\.)*")', block, re.M).group(1))
    sets = re.findall(r'\{k:"([^"]+)", label:"[^"]*", price:(\d+)', block)
    price = {k: int(v) for k, v in sets} if sets else int(re.search(r'^    price: (\d+)', block, re.M).group(1))
    prices[pid] = {'name': name, 'price': price}
# Offers sold as one checkout item (page: /new-year-offer/). Remove the line to end the offer.
prices['new-year-pair'] = {'name': 'New Year Offer: any 2 pocket print T-shirts', 'price': 999}
json.dump(prices, open(os.path.join(ROOT, 'prices.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('built prices.json', len(prices))
