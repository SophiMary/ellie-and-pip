/* Customer reviews: shown on the homepage, in the shop popup and on each product page. Add new ones here. */
window.REVIEWS = [
  { id: "filter-coffee", name: "Sudeep", product: "Filter Coffee T-Shirt · White", photo: "img/review-sudeep-story.webp", chat: "img/review-sudeep-chat.webp",
    photoAlt: "Sudeep\u2019s Instagram story: wearing the white Filter Coffee T-shirt with his cat, tagging @ellie_n_pip",
    text: "Got the t-shirt, fits well \uD83D\uDE04 Going to go have filter coffee. Thank you for the cool print!",
    later: "Also whatever material u used it's really nice on the skin" },
  { id: "start-tomorrow", name: "Aswini", product: "I'll Start Tomorrow T-Shirt · Pink",
    photo: "img/review-aswini-chat.webp", photoLabel: "Her Instagram messages to us",
    photoAlt: "Aswini\u2019s Instagram messages: she loved the colour, the softness of the material and the print quality",
    text: "Opened the product and really loved the colour, the softness of the material and the quality of the printing. It's definitely a really good one. Thanks for the print that suits my character \uD83D\uDE1D" },
  { id: "filter-coffee", name: "Priyanka", product: "Filter Coffee T-Shirt \u00B7 Pink",
    photo: "img/coffee-pink-back.webp", photoLabel: "Wearing it", photoAlt: "Priyanka wearing the pink Filter Coffee T-shirt, pointing at the back print",
    chat: "img/review-priyanka-photos.webp", chatLabel: "Her message to us", chatAlt: "Priyanka\u2019s message with three photos of her in the T-shirt: \u201cFinally, its very comfy and cool. Thanks Sophie\u201d",
    chat2: "img/review-3-chat.webp", chat2Label: "Our WhatsApp chat", chat2Alt: "WhatsApp chat: \u201cFit is good, thanks for suggesting XS\u201d",
    text: "Finally, its very comfy and cool. Thanks Sophie",
    laterLabel: "On the fit", later: "Fit is good, thanks for suggesting XS \uD83D\uDE1D" },
  { id: "coffee-dosa-drama", name: "Bhagya", product: "Coffee, Dosa & Drama T-Shirt \u00B7 Black",
    photo: "img/drama-bhagya-front.webp", photoLabel: "Wearing it", photoAlt: "Bhagya in the black Coffee, Dosa & Drama T-shirt, holding a filter coffee tumbler",
    chat: "img/review-bhagya-chat.webp", chatLabel: "Her parcel", chatAlt: "Photo Bhagya sent of her Ellie & Pip parcel with the thank-you card",
    text: "Loved them! \u2764\uFE0F" },
  { id: "coffee-dosa-drama", name: "Hari Priya", product: "Coffee, Dosa & Drama T-Shirt \u00B7 Beige",
    photo: "img/review-haripriya.webp", photoLabel: "Her reel and Instagram message",
    photoAlt: "Hari Priya wearing the beige Coffee, Dosa & Drama T-shirt in her Instagram reel, with her message: \u201cHey! I really liked the T-shirt\u201d",
    text: "Hey! I really liked the T-shirt" },
  { id: "here-comes-trouble", name: "Baby Trisha", product: "Here Comes Trouble Girls T-Shirt \u00B7 Navy",
    photo: "img/trouble-photo-trisha.webp", chat: "img/review-trisha-chat.webp",
    photoAlt: "Baby Trisha wearing the navy Here Comes Trouble T-shirt",
    chatAlt: "Her Instagram message: the fabric is really good, she loves the print, the quality looks lovely and her daughter liked it too",
    text: "The fabric is really good, and I absolutely love the print! The quality looks lovely, and my daughter liked it too \u2764\uFE0F" }
];

/* Reviews popup: EPReviews.link(productId) gives a one-line link; tapping it opens all reviews for that T-shirt. */
window.EPReviews = (function(){
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function css(){
    if(document.getElementById('eprvCss')) return;
    var st=document.createElement('style'); st.id='eprvCss';
    st.textContent='.eprv-link{display:flex;align-items:center;gap:8px;width:100%;background:#fff;border:1.5px solid #F3D9D5;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;color:inherit;cursor:pointer;text-align:left}'+
    '.eprv-link .st{font-size:16px}.eprv-link b{font-weight:700}.eprv-link .go{margin-left:auto;color:#C9787B;font-weight:700}'+
    '.eprv-ov{position:fixed;inset:0;z-index:9999;background:rgba(30,20,18,.55);display:flex;align-items:flex-end;justify-content:center}'+
    '.eprv-box{background:#FDF6EE;width:min(520px,100%);max-height:86vh;max-height:86dvh;display:flex;flex-direction:column;overflow:hidden;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.2)}'+
    '.eprv-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:4px 16px calc(24px + env(safe-area-inset-bottom))}'+
    '@media(min-width:700px){.eprv-ov{align-items:center}.eprv-box{border-radius:20px}}'+
    '.eprv-hd{flex:0 0 auto;background:#FDF6EE;display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;border-bottom:1px solid #F3D9D5}.eprv-hd h3{margin:0;font-size:18px}'+
    '.eprv-x{border:0;background:#fff;color:#4A2E22;box-shadow:0 1px 4px rgba(0,0,0,.12);border-radius:50%;width:36px;height:36px;font-size:20px;cursor:pointer}'+
    '.eprv-c{background:#fff;border:1.5px solid #F3D9D5;border-radius:14px;padding:12px;margin-bottom:12px}'+
    '.eprv-sl{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;margin-bottom:8px;scrollbar-width:none}.eprv-sl::-webkit-scrollbar{display:none}'+
    '.eprv-sl img{flex:0 0 100%;scroll-snap-align:center;width:100%;height:420px;max-height:60vh;object-fit:contain;background:#0d1015;border-radius:10px;display:block}'+
    '.eprv-dots{display:flex;align-items:center;gap:6px;margin-bottom:10px}.eprv-dots i{width:7px;height:7px;border-radius:50%;background:#E8C9C4}.eprv-dots i.on{background:#C9787B}.eprv-dots span{font-size:12px;opacity:.6;margin-left:6px}'+
    '.eprv-c p{margin:0 0 6px;font-style:italic;line-height:1.5}.eprv-c b{font-size:14px}.eprv-c small{display:block;opacity:.7;font-size:12.5px}';
    document.head.appendChild(st);
  }
  function list(id){return (window.REVIEWS||[]).filter(function(r){return r.id===id;});}
  function open(id){
    var rs=list(id); if(!rs.length) return; css();
    var ov=document.createElement('div'); ov.className='eprv-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','Customer reviews');
    ov.innerHTML='<div class="eprv-box"><div class="eprv-hd"><h3>What customers say</h3><button type="button" class="eprv-x" aria-label="Close">×</button></div><div class="eprv-body">'+
      rs.map(function(r){var im=[[r.photo,r.photoAlt||('Review from '+r.name)]].concat(r.chat?[[r.chat,r.chatAlt||(r.name+'\u2019s chat with us')]]:[]).concat(r.chat2?[[r.chat2,r.chat2Alt||(r.name+'\u2019s chat with us')]]:[]).filter(function(x){return x[0];});
        return '<div class="eprv-c">'+(im.length?'<div class="eprv-sl">'+im.map(function(x){return '<img src="/'+x[0]+'" alt="'+esc(x[1])+'" loading="lazy">';}).join('')+'</div>'+
          (im.length>1?'<div class="eprv-dots">'+im.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>';}).join('')+'<span>Swipe for more</span></div>':''):'')+
        '<p>“'+esc(r.text)+'”</p><b>'+esc(r.name)+'</b><small>'+esc(r.product)+'</small></div>';}).join('')+'</div></div>';
    var de=document.documentElement, bo=de.style.overflow, bb=document.body.style.overflow;
    var pushed=false;
    function shut(){ if(!ov.parentNode) return; ov.remove();document.removeEventListener('keydown',k);window.removeEventListener('popstate',onPop);de.style.overflow=bo;document.body.style.overflow=bb;}
    function onPop(){ pushed=false; shut(); }
    function close(){ if(pushed){ pushed=false; history.back(); } else shut(); }
    function k(e){if(e.key==='Escape')close();}
    ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.eprv-x'))close();});
    try{ history.pushState({eprv:1},'',location.href); pushed=true; window.addEventListener('popstate',onPop); }catch(e){}
    ov.querySelectorAll('.eprv-sl').forEach(function(sl){var d=sl.nextElementSibling; if(!d||!d.classList.contains('eprv-dots')) return;
      sl.addEventListener('scroll',function(){var i=Math.round(sl.scrollLeft/sl.clientWidth); d.querySelectorAll('i').forEach(function(e,j){e.className=j===i?'on':'';});});});
    document.addEventListener('keydown',k); de.style.overflow='hidden'; document.body.style.overflow='hidden'; document.body.appendChild(ov);
  }
  function link(id){
    var n=list(id).length; if(!n) return null; css();
    var b=document.createElement('button'); b.type='button'; b.className='eprv-link';
    b.innerHTML='<span class="st">💬</span><b>'+n+' customer review'+(n>1?'s':'')+'</b><span class="go">See ›</span>';
    b.addEventListener('click',function(){open(id);}); return b;
  }
  return {open:open, link:link, count:function(id){return list(id).length;}};
})();
