(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var WA='923028574738';
// header shadow, scroll-to-top
var hd=$('.hd'),up=$('.up');
function onS(){var y=window.scrollY;if(hd)hd.classList.toggle('sc',y>10);if(up)up.classList.toggle('on',y>600)}
window.addEventListener('scroll',onS,{passive:true});onS();
if(up)up.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
// mobile menu
var mb=$('.mb'),nl=$('#nl');if(mb)mb.onclick=function(){var o=nl.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
// reveal on scroll
var rv=$$('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(e){io.observe(e)})}else rv.forEach(function(e){e.classList.add('in')});
// counters
var cs=$$('[data-n]');
if(cs.length&&'IntersectionObserver' in window){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);var el=e.target,n=+el.dataset.n,suf=el.dataset.s||'',t0=null;
 function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1600);el.textContent=Math.round(n*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)})},{threshold:.4});cs.forEach(function(e){co.observe(e)})}
// hero slider
var sd=$$('.hero .sd'),dt=$$('.hdots button'),cur=0,tm;
function go(n){sd[cur].classList.remove('on');dt[cur].removeAttribute('aria-current');cur=(n+sd.length)%sd.length;sd[cur].classList.add('on');dt[cur].setAttribute('aria-current','true');var im=sd[cur].querySelector('img');if(im)im.loading='eager'}
function auto(){clearInterval(tm);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)tm=setInterval(function(){go(cur+1)},6000)}
if(sd.length){dt.forEach(function(b,i){b.onclick=function(){go(i);auto()}});auto();var x0=null,h=$('.hero');
 h.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});h.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50){go(cur+(d<0?1:-1));auto()}x0=null})}
// gallery lightbox
var lb=$('#lb');if(lb){$$('.gal button').forEach(function(b){b.onclick=function(){$('#lbi').src=b.dataset.full;$('#lbi').alt=b.querySelector('img').alt;lb.showModal()}});$('#lb .qx').onclick=function(){lb.close()};lb.onclick=function(e){if(e.target===lb)lb.close()}}
// forms -> WhatsApp
function waForm(f,title){f.addEventListener('submit',function(e){e.preventDefault();var lines=[title];$$('[data-l]',f).forEach(function(i){if(i.value.trim())lines.push(i.dataset.l+': '+i.value.trim())});
 var u='https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\n')),ok=$('.ok',f);ok.hidden=false;var a=$('a',ok);a.href=u;try{window.open(u,'_blank','noopener')}catch(x){}})}
$$('form[data-wa]').forEach(function(f){waForm(f,f.dataset.wa)});
// products: quick view and quote list
if(!window.IBX)return;
var P=window.IBX,C=window.IBXC,dlg=$('#qv'),curP,cart={};
try{cart=JSON.parse(localStorage.getItem('ibxq')||'{}')}catch(e){}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function open(id){var p=P[id];curP=id;$('#qi').src='img/p/'+p.i+'.webp?v=20261223c';$('#qi').alt=p.n;$('#qc').textContent=C[p.c];$('#qn').textContent=p.n;$('#qu').textContent=p.u;$('#qa').textContent=p.a?('Also called: '+p.a):'';
 $('#qs').innerHTML=p.s.length?'<table class="st"><thead><tr><th>Size</th><th>Code</th></tr></thead><tbody>'+p.s.map(function(s){return '<tr><td>'+esc(s[1])+'</td><td>'+esc(s[0])+'</td></tr>'}).join('')+'</tbody></table>':'<p><b>Sizes:</b> on request. Ask our sales team for sizes and pressure class.</p>';
 $('#qw').href='https://wa.me/'+WA+'?text='+encodeURIComponent('Assalam o Alaikum. Please send the price of '+p.n+' ('+C[p.c]+'). Size: ___ Quantity: ___');
 $('#qadd').textContent=cart[id]?'Added to quote':'Add to quote';dlg.showModal()}
$$('[data-p]').forEach(function(b){b.addEventListener('click',function(){open(b.dataset.p)})});
$('.qx',dlg).onclick=function(){dlg.close()};dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
function save(){try{localStorage.setItem('ibxq',JSON.stringify(cart))}catch(e){}bar()}
function bar(){var k=Object.keys(cart).filter(function(i){return P[i]});$('#ql').hidden=!k.length;$('#qln').textContent=k.length+(k.length>1?' products':' product')+' in your quote';
 $('#qls').href='https://wa.me/'+WA+'?text='+encodeURIComponent('Assalam o Alaikum. Please send prices for:\n'+k.map(function(i,n){return (n+1)+'. '+P[i].n+' ('+C[P[i].c]+') size ___ qty ___'}).join('\n'))}
$('#qadd').onclick=function(){cart[curP]=1;save();$('#qadd').textContent='Added to quote'};$('#qlc').onclick=function(){cart={};save()};bar();
// shop search
var q=$('#q');if(q){function filt(){var t=q.value.toLowerCase().trim(),n=0;$$('.grid .pc').forEach(function(c){var p=P[c.dataset.id],h=(p.n+' '+p.a+' '+C[p.c]+' '+p.s.map(function(s){return s.join(' ')}).join(' ')).toLowerCase();var ok=!t||t.split(/\s+/).every(function(w){return h.indexOf(w)>=0});c.hidden=!ok;if(ok)n++});$('#none').hidden=!!n}
 q.addEventListener('input',filt);var m=location.search.match(/[?&]q=([^&]*)/);if(m){q.value=decodeURIComponent(m[1].replace(/\+/g,' '));filt()}}
})();
