// Shared behaviour: business details, menu, filters, gallery, form
const S=window.SITE||{},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rupee=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const waLink=t=>'https://wa.me/'+(S.whatsapp||'')+'?text='+encodeURIComponent(t);
$$('[data-s]').forEach(e=>{const k=e.dataset.s,v=S[k];if(!v)return;e.textContent=v;if(e.tagName==='A'){if(k==='phone')e.href='tel:'+v.replace(/\s/g,'');if(k==='email')e.href='mailto:'+v}});
Object.entries(S.colours||{}).forEach(([k,v])=>v&&document.documentElement.style.setProperty('--'+k,v));
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
$$('[data-wa]').forEach(e=>{e.href=waLink('Hello '+S.name+', I found your website.');e.target='_blank';e.rel='noopener'});
// Menu: hides while you scroll down, returns when you scroll up
const nav=$('.nav'),bg=$('.burger');let ly=0;
const menu=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>menu(!nav.classList.contains('open'));$$('.nav nav a').forEach(a=>a.addEventListener('click',()=>menu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}});
const onS=()=>{const y=scrollY;nav.classList.toggle('stuck',y>40);if(Math.abs(y-ly)>6){nav.classList.toggle('away',y>ly&&y>500&&!nav.classList.contains('open')&&!nav.contains(document.activeElement));ly=y}};addEventListener('scroll',onS,{passive:true});onS();
// Pause button for anything that moves on its own
$$('.still').forEach(b=>b.onclick=()=>{const on=document.documentElement.classList.toggle('still-on');b.setAttribute('aria-pressed',on);b.textContent=on?'Play animations':'Pause animations'});
// Buttons that filter: data-pick="group" data-v="value" shows [data-in-group~="value"]
$$('[data-pick]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.pick;$$('[data-pick="'+g+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('[data-g="'+g+'"]').forEach(p=>p.hidden=!(b.dataset.v==='all'||p.dataset.is.split(' ').includes(b.dataset.v)))}));
const lb=$('.lb');$$('[data-full]').forEach(b=>b.addEventListener('click',()=>{const i=$('img',lb);i.src=b.dataset.full;i.alt=$('img',b).alt;lb.showModal()}));lb?.addEventListener('click',e=>{if(e.target===lb)lb.close()});
// Links with data-fill="text" write that text in the form message
$$('[data-fill]').forEach(a=>a.addEventListener('click',()=>{const t=$('.form textarea');if(t)t.value=a.dataset.fill}));
$$('.form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const st=$('.status',f);$$('.err',f).forEach(x=>x.remove());$$('[aria-invalid]',f).forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')});
 const bad=$$('[required]',f).filter(i=>!i.value.trim());
 bad.forEach(i=>{const s=document.createElement('span');s.className='err';s.id=i.id+'-err';s.textContent='Enter your '+i.name.toLowerCase()+' so we can reply.';i.after(s);i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',s.id)});
 if(bad.length){st.textContent='Fill in the marked fields.';bad[0].focus();return}
 const msg=$$('[name]',f).filter(i=>i.value).map(i=>i.name+': '+i.value).join('\n');
 st.textContent='Your message is ready. ';const a=document.createElement('a');a.href=waLink(msg);a.target='_blank';a.rel='noopener';a.textContent='Open WhatsApp to send it';st.append(a)}));
// ---- This template ----
// Hero: tap a landscape to change the photo and words. It moves on by itself until you choose.
const pics=$$('.bgi'),sb=$$('.sw button'),hw=$('#hw');let hi=0,tm;const go=(i)=>{hi=i;pics.forEach((p,j)=>p.classList.toggle('on',i===j));sb.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));hw.classList.remove('sw1');void hw.offsetWidth;hw.classList.add('sw1');hw.textContent=sb[i].dataset.w;$('#hp').textContent=sb[i].dataset.t};
sb.forEach((b,i)=>b.onclick=()=>{clearInterval(tm);$('.sw').classList.remove('auto');go(i)});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){$('.sw').classList.add('auto');$('.hero h1').removeAttribute('aria-live');tm=setInterval(()=>{if(!document.hidden&&!document.documentElement.classList.contains('still-on'))go((hi+1)%sb.length)},6000)}
