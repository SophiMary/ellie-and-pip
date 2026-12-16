/* Sends WhatsApp / Instagram taps through /go/<wa|ig>/<product>/ so Cloudflare Web Analytics counts them as page views. */
(function(){
  var IDS=["filter-coffee", "coffee-dosa-drama", "huge-scoop", "zoro", "luffy", "shankar-nag", "start-tomorrow", "yoga-punching", "yoga-oversized", "tasty-food", "chaya-kudicho", "fav-things", "espresso", "pawsitive-energy", "dino-want-boys", "dino-want-girls", "smile-boys", "smile-girls", "beep-boys", "beep-girls", "here-comes-trouble", "here-comes-trouble-boys", "ellie-pip-girls", "ellie-pip-boys", "dino-family", "happy-abc-book"];
  function product(){
    var h=decodeURIComponent(location.hash.replace('#','')).split(/[?&]/)[0];
    if(IDS.indexOf(h)>-1) return h;
    var ld=document.querySelector('script[type="application/ld+json"]');
    try{ var j=JSON.parse(ld.textContent); if(j.sku&&IDS.indexOf(j.sku)>-1) return j.sku; }catch(e){}
    return 'shop';
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
    var u; try{u=new URL(a.href)}catch(x){return}
    var kind=/(^|\.)wa\.me$|whatsapp\.com$/.test(u.hostname)?'wa':/(^|\.)ig\.me$|instagram\.com$/.test(u.hostname)?'ig':null;
    if(!kind) return;
    var orig=a.href; a.href='/go/'+kind+'/'+product()+'/#'+encodeURIComponent(orig);
    a.target='_blank'; a.rel='noopener';
    setTimeout(function(){a.href=orig},500);
  },true);
})();
