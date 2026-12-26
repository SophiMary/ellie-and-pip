/* Ellie & Pip checkout: one item at a time ("Place order"), pay online via Razorpay or Cash on Delivery.
   EPCheckout.open({id, name, opts, price, img, meta})  */
(function(){
  var API = 'https://ellie-pay.sofy-ajo.workers.dev';                       // Cloudflare Worker URL, e.g. https://pay.ellieandpip.co.in  ('' = preview mode)
  var COD_FEE = 70, MAX_QTY = 5;
  var STATES = ['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
  var css = `
  .co-ov{position:fixed;inset:0;z-index:9999;background:rgba(43,28,22,.55);display:flex;align-items:flex-end;justify-content:center}
  @media(min-width:700px){.co-ov{align-items:center}}
  .co{background:#FDF6EC;color:#4E3328;width:100%;max-width:520px;max-height:94vh;overflow:auto;border-radius:18px 18px 0 0;font:16px/1.5 Lora,Georgia,serif;-webkit-overflow-scrolling:touch}
  @media(min-width:700px){.co{border-radius:18px}}
  .co-hd{position:sticky;top:0;background:#FDF6EC;display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #F3D9D5;z-index:2}
  .co-hd h2{font:400 22px Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0}
  .co-x{border:0;background:#F3D9D5;width:36px;height:36px;border-radius:50%;font-size:20px;color:#4E3328;cursor:pointer}
  .co-bd{padding:16px 18px 8px}
  .co-item{display:grid;grid-template-columns:72px 1fr auto;gap:12px;align-items:center;background:#fff;border:1px solid #F3D9D5;border-radius:12px;padding:10px}
  .co-item img{width:72px;height:88px;object-fit:cover;border-radius:8px;background:#F1F1F1}
  .co-item b{display:block;font-size:15px;line-height:1.3}.co-item small{display:block;font-size:13px;opacity:.75;line-height:1.35;margin-top:2px}
  .co-qty{display:flex;align-items:center;gap:6px;margin-top:6px}.co-qty button{width:28px;height:28px;border:1.5px solid #4E3328;background:#fff;border-radius:50%;font-size:16px;line-height:1;color:#4E3328;cursor:pointer}.co-qty span{min-width:18px;text-align:center;font-weight:600}
  .co-pr{font-weight:700;white-space:nowrap}
  .co h3{font:400 16px Anton,sans-serif;text-transform:uppercase;letter-spacing:.06em;margin:20px 0 8px}
  .co label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}
  .co input,.co select{width:100%;padding:11px 12px;border:1.5px solid #E3C9C4;border-radius:10px;background:#fff;font:16px Lora,Georgia,serif;color:#4E3328;box-sizing:border-box}
  .co input:focus,.co select:focus{outline:2px solid #C9838A;border-color:#C9838A}
  .co .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .co .bad{border-color:#B4463A}.co-err{color:#B4463A;font-size:13px;margin-top:3px}
  .co-pay{display:grid;gap:8px}.co-pay label{display:flex;gap:10px;align-items:flex-start;margin:0;padding:12px;border:1.5px solid #E3C9C4;border-radius:12px;background:#fff;cursor:pointer;font-weight:400;font-size:15px}
  .co-pay label.on{border-color:#4E3328;box-shadow:inset 0 0 0 1px #4E3328}.co-pay input{width:auto;margin-top:4px}.co-pay small{display:block;opacity:.75;font-size:13px}
  .co-cp{display:flex;gap:8px}.co-cp button{border:1.5px solid #4E3328;background:#fff;border-radius:10px;padding:0 16px;font:600 14px Lora,serif;color:#4E3328;cursor:pointer}
  .co-cpmsg{font-size:13px;margin-top:4px}
  .co-sum{margin:18px 0 6px;border-top:1px dashed #C9838A;padding-top:10px;font-size:15px}.co-sum div{display:flex;justify-content:space-between;padding:3px 0}.co-sum .tot{font:400 22px Anton,sans-serif;padding-top:8px}
  .co-ft{position:sticky;bottom:0;background:#FDF6EC;padding:10px 18px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #F3D9D5}
  .co-go{width:100%;border:0;background:#2B1C16;color:#FDF6EC;padding:15px;font:400 18px Anton,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-radius:12px;cursor:pointer}
  .co-go[disabled]{opacity:.5}
  .co-note{font-size:12.5px;opacity:.75;text-align:center;margin-top:8px}
  .co-done{text-align:center;padding:30px 22px 26px}.co-done .big{font-size:52px}.co-done h2{font:400 30px Anton,sans-serif;text-transform:uppercase;margin:8px 0}.co-done p{margin:8px 0}
  .co-test{background:#FFF3C4;color:#6B4E00;font-size:13px;padding:8px 18px;text-align:center}
  `;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function rupee(n){return '₹'+Number(n).toLocaleString('en-IN');}
  function load(){try{return JSON.parse(localStorage.getItem('ep_addr')||'{}')}catch(e){return{}}}
  function save(d){try{localStorage.setItem('ep_addr',JSON.stringify(d))}catch(e){}}

  var ov, item, qty, coupon=null, method='online', busy=false;

  function totals(){
    var sub=item.price*qty, disc=coupon?Math.round(sub*coupon.pct/100):0, cod=method==='cod'?COD_FEE:0;
    return {sub:sub,disc:disc,cod:cod,total:sub-disc+cod};
  }
  function paint(){
    var t=totals();
    ov.querySelector('#coQty').textContent=qty;
    ov.querySelector('#coLine').textContent=rupee(item.price*qty);
    ov.querySelector('#coSum').innerHTML='<div><span>Subtotal</span><span>'+rupee(t.sub)+'</span></div>'+
      (t.disc?'<div><span>Discount ('+esc(coupon.code)+')</span><span>−'+rupee(t.disc)+'</span></div>':'')+
      '<div><span>Shipping</span><span>Free</span></div>'+
      (t.cod?'<div><span>Cash on Delivery fee</span><span>'+rupee(t.cod)+'</span></div>':'')+
      '<div class="tot"><span>Total</span><span>'+rupee(t.total)+'</span></div>';
    ov.querySelector('#coGo').textContent=method==='online'?'Pay '+rupee(t.total):'Place COD order · '+rupee(t.total);
    ov.querySelectorAll('.co-pay label').forEach(function(l){l.classList.toggle('on',l.querySelector('input').checked);});
  }

  function open(it){
    item=it; qty=1; coupon=null; method='online';
    var a=load();
    ov=el('<div class="co-ov" role="dialog" aria-modal="true" aria-label="Checkout"><div class="co">'+
      (API?'':'<div class="co-test">Preview · no real payment</div>')+
      '<div class="co-hd"><h2>Checkout</h2><button type="button" class="co-x" aria-label="Close">×</button></div>'+
      '<form class="co-bd" novalidate>'+
        '<div class="co-item"><img src="'+esc(it.img)+'" alt=""><div><b>'+esc(it.name)+'</b><small>'+esc(it.opts)+'</small>'+
          '<div class="co-qty"><button type="button" data-q="-1" aria-label="Fewer">−</button><span id="coQty">1</span><button type="button" data-q="1" aria-label="More">+</button></div></div>'+
          '<div class="co-pr" id="coLine"></div></div>'+
        '<h3>Deliver to'+(a.name?' <a href="#" id="coClr" style="float:right;font:13px Lora,serif;text-transform:none;letter-spacing:0;color:#C9838A">Not you? Clear</a>':'')+'</h3>'+
        '<label for="coName">Full name</label><input id="coName" name="name" autocomplete="name" required value="'+esc(a.name)+'">'+
        '<label for="coPhone">Phone (for delivery updates)</label><input id="coPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="10-digit mobile" required value="'+esc(a.phone)+'">'+
        '<label for="coEmail">Email (for your receipt, optional)</label><input id="coEmail" name="email" type="email" autocomplete="email" value="'+esc(a.email)+'">'+
        '<label for="coAddr">House / flat, street</label><input id="coAddr" name="addr" autocomplete="address-line1" required value="'+esc(a.addr)+'">'+
        '<label for="coArea">Area, landmark</label><input id="coArea" name="area" autocomplete="address-line2" value="'+esc(a.area)+'">'+
        '<div class="row2"><div><label for="coPin">Pincode</label><input id="coPin" name="pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" required value="'+esc(a.pin)+'"></div>'+
        '<div><label for="coCity">City</label><input id="coCity" name="city" autocomplete="address-level2" required value="'+esc(a.city)+'"></div></div>'+
        '<label for="coState">State</label><select id="coState" name="state" autocomplete="address-level1" required><option value="">Select state</option>'+
          STATES.map(function(s){return '<option'+(s===(a.state||'')?' selected':'')+'>'+s+'</option>';}).join('')+'</select>'+
        '<div'+(it.nocoupon?' hidden':'')+'><h3>Coupon</h3><div class="co-cp"><input id="coCode" placeholder="Have a code? Enter it here" autocapitalize="characters"><button type="button" id="coApply">Apply</button></div><div class="co-cpmsg" id="coCpMsg"></div></div>'+
        '<h3>Payment</h3><div class="co-pay">'+
          '<label><input type="radio" name="pm" value="online" checked><span><b>Pay online</b> · UPI, cards, netbanking<small>Free shipping · secured by Razorpay</small></span></label>'+
          '<label><input type="radio" name="pm" value="cod"><span><b>Cash on Delivery</b><small>₹70 extra · pay when it arrives</small></span></label>'+
        '</div>'+
        '<div class="co-sum" id="coSum"></div>'+
      '</form>'+
      '<div class="co-ft"><button type="button" class="co-go" id="coGo"></button><p class="co-note">Payments go to Sophia Mary, owner of Ellie &amp; Pip · <a href="/refund-policy/" target="_blank">Refund policy</a></p></div>'+
    '</div></div>');
    document.body.appendChild(ov); document.documentElement.style.overflow='hidden';
    ov.addEventListener('click',function(e){if(e.target===ov)close();});
    ov.querySelector('.co-x').onclick=close;
    ov.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){qty=Math.max(1,Math.min(MAX_QTY,qty+(+b.dataset.q)));paint();};});
    ov.querySelectorAll('input[name=pm]').forEach(function(r){r.onchange=function(){method=r.value;paint();};});
    ov.querySelector('#coApply').onclick=applyCoupon;
    var clr=ov.querySelector('#coClr'); if(clr) clr.onclick=function(e){e.preventDefault();try{localStorage.removeItem('ep_addr')}catch(x){}
      ['coName','coPhone','coEmail','coAddr','coArea','coPin','coCity'].forEach(function(id){ov.querySelector('#'+id).value='';}); ov.querySelector('#coState').value=''; clr.remove(); ov.querySelector('#coName').focus();};
    ov.querySelector('#coGo').onclick=submit;
    paint();
    document.addEventListener('keydown',esc_);
  }
  function esc_(e){if(e.key==='Escape')close();}
  function close(){if(!ov)return;ov.remove();ov=null;document.documentElement.style.overflow='';document.removeEventListener('keydown',esc_);}

  function applyCoupon(){
    var code=ov.querySelector('#coCode').value.trim().toUpperCase(), msg=ov.querySelector('#coCpMsg');
    if(!code){coupon=null;msg.textContent='';paint();return;}
    var done=function(r){ if(r&&r.ok){coupon={code:code,pct:r.pct};msg.style.color='#3E7A3E';msg.textContent=r.pct+'% off applied';}
      else {coupon=null;msg.style.color='#B4463A';msg.textContent='That code isn’t valid';} paint(); };
    if(!API) return done(null);
    fetch(API+'/api/coupon?code='+encodeURIComponent(code)).then(function(r){return r.json()}).then(done).catch(function(){done(null)});
  }

  function check(){
    var f=ov.querySelector('form'), ok=true, first=null;
    f.querySelectorAll('.co-err').forEach(function(x){x.remove()}); f.querySelectorAll('.bad').forEach(function(x){x.classList.remove('bad')});
    function bad(id,m){var i=f.querySelector('#'+id);i.classList.add('bad');var e=document.createElement('div');e.className='co-err';e.textContent=m;i.parentNode.insertBefore(e,i.nextSibling);ok=false;first=first||i;}
    var v=function(id){return f.querySelector('#'+id).value.trim();};
    if(v('coName').length<2)bad('coName','Please enter your name');
    if(!/^[6-9]\d{9}$/.test(v('coPhone')))bad('coPhone','Enter a 10-digit mobile number');
    if(v('coEmail')&&!/^\S+@\S+\.\S+$/.test(v('coEmail')))bad('coEmail','Check this email');
    if(v('coAddr').length<5)bad('coAddr','Please enter your house and street');
    if(!/^[1-9]\d{5}$/.test(v('coPin')))bad('coPin','6-digit pincode');
    if(v('coCity').length<2)bad('coCity','City');
    if(!v('coState'))bad('coState','Pick your state');
    if(first)first.focus();
    return ok?{name:v('coName'),phone:v('coPhone'),email:v('coEmail'),addr:v('coAddr'),area:v('coArea'),pin:v('coPin'),city:v('coCity'),state:v('coState')}:null;
  }

  function submit(){
    if(busy)return; var c=check(); if(!c)return; save(c);
    var body={item:{id:item.id,opts:item.opts,meta:item.meta||{}},qty:qty,coupon:coupon&&coupon.code,method:method,customer:c};
    var t=totals(), go=ov.querySelector('#coGo'); busy=true; go.disabled=true; go.textContent='Please wait…';
    if(!API){ setTimeout(function(){busy=false; done({ref:'EP-PREVIEW',method:method,total:t.total});},700); return; }
    fetch(API+'/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json()}).then(function(r){
        if(!r.ok) throw new Error(r.error||'Something went wrong');
        if(method==='cod'){ done({ref:r.ref,method:'cod',total:r.amount/100}); return; }
        withRazorpay(function(){
          var rz=new Razorpay({key:r.key,order_id:r.rzp_order,amount:r.amount,currency:'INR',name:'Ellie & Pip',description:item.name+' · '+item.opts,
            image:location.origin+'/img/logo.webp',prefill:{name:c.name,contact:'+91'+c.phone,email:c.email},notes:{ref:r.ref},theme:{color:'#2B1C16'},
            handler:function(p){
              fetch(API+'/api/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)})
                .then(function(x){return x.json()}).then(function(v){ v.ok?done({ref:r.ref,method:'online',total:r.amount/100}):fail('We couldn’t confirm the payment. If money was debited, WhatsApp us with ref '+r.ref+'.'); })
                .catch(function(){fail('We couldn’t confirm the payment. If money was debited, WhatsApp us with ref '+r.ref+'.');});
            },
            modal:{ondismiss:function(){busy=false;go.disabled=false;paint();}}});
          rz.on('payment.failed',function(){busy=false;go.disabled=false;paint();});
          rz.open();
        });
      }).catch(function(e){fail(e.message);});
  }
  function fail(m){busy=false;var go=ov&&ov.querySelector('#coGo');if(go){go.disabled=false;paint();}alertBox(m);}
  function alertBox(m){var n=ov.querySelector('.co-ft .co-note');n.style.color='#B4463A';n.style.opacity=1;n.textContent=m;}
  function withRazorpay(cb){ if(window.Razorpay)return cb(); var s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=cb;s.onerror=function(){fail('Couldn’t load the payment page. Check your connection and try again.');};document.head.appendChild(s);}

  function done(o){
    var box=ov.querySelector('.co'); busy=false;
    var wa='https://wa.me/918892181354?text='+encodeURIComponent('Hi Ellie & Pip! About my order '+o.ref+' ('+item.name+', '+item.opts+').');
    box.innerHTML=(API?'':'<div class="co-test">Preview · no real payment was taken</div>')+
      '<div class="co-done"><img src="/img/logo.webp" alt="Ellie &amp; Pip" style="width:110px;height:110px;border-radius:50%;margin:0 auto 6px;display:block"><h2>Thank you for your order!</h2>'+
      '<p>Order <b>'+esc(o.ref)+'</b> · '+rupee(o.total)+(o.method==='cod'?' to pay on delivery':' paid')+'</p>'+
      '<p>We\u2019ll share the tracking details soon.</p>'+
      '<p style="margin-top:18px"><a class="co-go" style="display:block;text-decoration:none" href="'+wa+'" target="_blank" rel="noopener">Questions? WhatsApp us</a></p>'+
      '<p><button type="button" class="co-x" style="width:auto;border-radius:10px;padding:8px 16px;font:600 14px Lora,serif" id="coClose">Keep shopping</button></p></div>';
    box.querySelector('#coClose').onclick=function(){close(); location.href='/';};
  }
  window.EPCheckout={open:open,close:close};
})();
