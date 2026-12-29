// Shared behaviour: settings, menu, scroll reveals, gallery, form
const S=window.SITE||{},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const waLink=t=>'https://wa.me/'+(S.whatsapp||'')+'?text='+encodeURIComponent(t);
const rupee=n=>'₹'+Math.round(n).toLocaleString('en-IN');
$$('[data-s]').forEach(e=>{const k=e.dataset.s,v=S[k];if(!v)return;e.textContent=v;if(e.tagName==='A'){if(k==='phone')e.href='tel:'+v.replace(/\s/g,'');if(k==='email')e.href='mailto:'+v}});
Object.entries(S.colours||{}).forEach(([k,v])=>v&&document.documentElement.style.setProperty('--'+k,v));
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
$$('[data-wa]').forEach(e=>e.href=waLink('Hello '+S.name+', I found your website.'));
const navEl=$('.nav'),bg=$('.burger');
bg?.addEventListener('click',()=>bg.setAttribute('aria-expanded',navEl.classList.toggle('open')));
$$('.nav nav a').forEach(a=>a.addEventListener('click',()=>{navEl.classList.remove('open');bg?.setAttribute('aria-expanded',false)}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.rv').forEach(e=>{e.style.setProperty('--d',Math.min([...e.parentNode.children].indexOf(e),5)*.08+'s');io.observe(e)});
// Highlight the menu link of the section on screen
const spy=$$('.nav nav a[href^="#"]:not(.btn)'),so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)spy.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50%'});
$$('main section[id]').forEach(s=>so.observe(s));
// Footer button that pauses all moving parts
let still=calm;$$('.still').forEach(b=>{b.hidden=calm;b.onclick=()=>{still=!still;document.documentElement.classList.toggle('still-on',still);b.setAttribute('aria-pressed',still);b.textContent=still?'Play animations':'Pause animations'}});
const lb=$('.lb');
$$('[data-full]').forEach(b=>b.addEventListener('click',()=>{const i=$('img',lb);i.src=b.dataset.full;i.alt=$('img',b).alt;lb.showModal()}));
$$('.form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const st=$('.status',f);$$('.err',f).forEach(x=>x.remove());$$('[aria-invalid]',f).forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')});
 const bad=$$('[required]',f).filter(i=>!i.value.trim());
 bad.forEach(i=>{const s=document.createElement('span');s.className='err';s.id=i.id+'-err';s.textContent='Enter your '+i.name.toLowerCase()+' so we can reply.';i.after(s);i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',s.id)});
 if(bad.length){st.textContent='Fill in the fields marked in red.';bad[0].focus();return}
 const msg=$$('[name]',f).filter(i=>i.value).map(i=>i.name+': '+i.value).join('\n');
 st.innerHTML='Your message is ready. ';const a=document.createElement('a');a.href=waLink(msg);a.target='_blank';a.rel='noopener';a.textContent='Open WhatsApp to send it';st.append(a)}));
// Buttons that switch panels: data-pick="group" data-v="value" shows [data-in~="value"]
$$('[data-pick]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.pick;$$('[data-pick="'+g+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('[data-g="'+g+'"]').forEach(p=>{p.hidden=!(b.dataset.v==='all'||p.dataset.in.split(' ').includes(b.dataset.v));p.classList.add('in')})}));
// ---- This template ----
// Draggable windows
let z=5;const dsk=$('#desk'),small=matchMedia('(max-width:860px)');
$$('.win').forEach(w=>{w.addEventListener('pointerdown',()=>w.style.zIndex=++z);const b=$('.bar',w);b.addEventListener('pointerdown',e=>{if(small.matches||e.target.closest('button'))return;b.setPointerCapture(e.pointerId);const sx=e.clientX-w.offsetLeft,sy=e.clientY-w.offsetTop;
const mv=m=>{w.style.left=Math.max(-40,Math.min(dsk.clientWidth-90,m.clientX-sx))+'px';w.style.top=Math.max(0,Math.min(dsk.clientHeight-60,m.clientY-sy))+'px'};b.addEventListener('pointermove',mv);b.addEventListener('pointerup',()=>b.removeEventListener('pointermove',mv),{once:true})});
$('.bar button',w).onclick=()=>{w.hidden=true;$('[data-o="'+w.id.slice(2)+'"]').classList.add('off')}});
$$('[data-o]').forEach(b=>b.onclick=()=>{const w=$('#w-'+b.dataset.o);w.hidden=false;w.style.zIndex=++z;b.classList.remove('off')});
addEventListener('pointermove',e=>{const s=$('#eyes');const r=s.getBoundingClientRect(),a=Math.atan2(e.clientY-r.top,e.clientX-r.left);s.setAttribute('transform','translate('+Math.cos(a)*7+' '+Math.sin(a)*6+')')});
// Command line
const out=$('#out'),R={help:'Try: skills, projects, coffee, hire, clear',skills:'Java, Spring Boot, React, TypeScript, PostgreSQL',projects:'Kirana, Batti, Dukaan kit, Patra. Scroll down to open them.',coffee:'Brewing... it is chai, actually.',hire:'Good choice. The form is at the bottom of this page.'};
let typing;const say=t=>{clearInterval(typing);const l=document.createElement('div');out.append(l);if(calm){l.textContent=t;return}let i=0;typing=setInterval(()=>{l.textContent=t.slice(0,++i);out.scrollTop=1e5;if(i>=t.length)clearInterval(typing)},18)};
const run=c=>{c=c.trim().toLowerCase();if(!c)return;if(c==='clear'){out.textContent='';return}$$('div',out).slice(0,-6).forEach(d=>d.remove());const l=document.createElement('div');l.textContent='> '+c;out.append(l);say(R[c]||'I do not know "'+c+'". Type help.')};
$('#cmd').onsubmit=e=>{e.preventDefault();run($('#ci').value);$('#ci').value=''};$$('.keys button').forEach(b=>b.onclick=()=>run(b.textContent));setTimeout(()=>say('Welcome. Type help, or tap a button below.'),700);
const tg=$$('#tags button'),flt=f=>{tg.forEach(t=>{const m=f!=='all'&&t.dataset.k===f;t.classList.toggle('hot',m);t.classList.toggle('dim',f!=='all'&&!m)});$$('#kf button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f))};$$('#kf button').forEach(b=>b.onclick=()=>flt(b.dataset.f));tg.forEach(t=>t.onclick=()=>flt(t.dataset.k));
