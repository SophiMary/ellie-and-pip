/* Product pages: one view switcher, swipe, blurred photo fill, full-screen real photos */
(function(){
  var st=document.querySelector('.stage'), mi=document.getElementById('mi');
  if(st&&mi){
    var f=document.createElement('div'); f.className='fill'; f.setAttribute('aria-hidden','true'); st.insertBefore(f,st.firstChild);
    var up=function(){ var u=mi.currentSrc||mi.getAttribute('src'); if(u) f.style.backgroundImage='url("'+u.replace(/"/g,'%22')+'")'; };
    new MutationObserver(up).observe(mi,{attributes:true,attributeFilter:['src']}); mi.addEventListener('load',up); up();
  }
  var vb=[].slice.call(document.querySelectorAll('.vt button'));
  if(st&&vb.length>1){
    var nav=document.createElement('div'); nav.className='pvn';
    nav.innerHTML='<button type="button" aria-label="Previous view">\u2039</button><span aria-live="polite"></span><button type="button" aria-label="Next view">\u203A</button>';
    st.appendChild(nav); var lab=nav.querySelector('span');
    var idx=function(){ for(var i=0;i<vb.length;i++) if(vb[i].classList.contains('on')) return i; return 0; };
    var show=function(){ var i=idx(); lab.textContent=vb[i].textContent.trim()+'  \u00B7  '+(i+1)+'/'+vb.length; };
    var go=function(d){ var i=(idx()+d+vb.length)%vb.length; vb[i].click(); show(); };
    nav.children[0].addEventListener('click',function(){go(-1);}); nav.children[2].addEventListener('click',function(){go(1);});
    var sx=null,sy=null; st.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    st.addEventListener('touchend',function(e){ if(sx===null) return; var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; sx=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)) go(dx<0?1:-1); });
    show();
  }
  var real=[].slice.call(document.querySelectorAll('.real img'));
  real.forEach(function(im,k){ im.addEventListener('click',function(){ light(real.map(function(x){return [x.getAttribute('src'),x.alt];}),k); }); });
  function light(list,start){
    var i=start||0, de=document.documentElement, bo=de.style.overflow, pushed=false;
    var ov=document.createElement('div'); ov.className='eplb'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','Photos');
    ov.innerHTML='<div class="eplb-top"><span class="eplb-n"></span><button type="button" class="eplb-x" aria-label="Close">\u00D7</button></div><div class="eplb-track"></div><button type="button" class="eplb-a eplb-p" aria-label="Previous">\u2039</button><button type="button" class="eplb-a eplb-nx" aria-label="Next">\u203A</button><p class="eplb-cap"></p>';
    var tr=ov.querySelector('.eplb-track');
    list.forEach(function(ph){ var fr=document.createElement('div'); fr.className='eplb-f'; var im=document.createElement('img'); im.src=ph[0]; im.alt=ph[1]||''; fr.appendChild(im); tr.appendChild(fr); });
    function go(k){ i=(k+list.length)%list.length; tr.style.transform='translateX('+(-100*i)+'%)'; ov.querySelector('.eplb-n').textContent=(i+1)+' / '+list.length; ov.querySelector('.eplb-cap').textContent=list[i][1]||''; }
    function shut(){ if(!ov.parentNode) return; ov.remove(); de.style.overflow=bo; window.removeEventListener('popstate',onPop); document.removeEventListener('keydown',key); }
    function onPop(){ pushed=false; shut(); }
    function close(){ if(pushed){ pushed=false; history.back(); } else shut(); }
    function key(e){ if(e.key==='Escape') close(); if(e.key==='ArrowRight') go(i+1); if(e.key==='ArrowLeft') go(i-1); }
    ov.querySelector('.eplb-x').addEventListener('click',close);
    ov.querySelector('.eplb-p').addEventListener('click',function(){go(i-1);});
    ov.querySelector('.eplb-nx').addEventListener('click',function(){go(i+1);});
    var sx=null,sy=null; tr.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    tr.addEventListener('touchend',function(e){ if(sx===null) return; var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; sx=null;
      if(Math.abs(dy)>90&&Math.abs(dy)>Math.abs(dx)){ close(); return; } if(Math.abs(dx)>40) go(i+(dx<0?1:-1)); });
    if(list.length<2){ ov.querySelector('.eplb-p').hidden=true; ov.querySelector('.eplb-nx').hidden=true; }
    de.style.overflow='hidden'; document.body.appendChild(ov); document.addEventListener('keydown',key); go(i);
    try{ history.pushState({eplb:1},'',location.href); pushed=true; window.addEventListener('popstate',onPop); }catch(e){}
  }
})();
