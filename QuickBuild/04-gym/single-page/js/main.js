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
const pl=$('#pl'),B=$('#bar');let load=[];const spec={20:['#EB8148',300,40],10:['#E8B84A',230,32],5:['#FFFFFF',160,24]};
const says=[[20,'An empty bar. Everyone starts here.'],[60,'A steady warm-up.'],[100,'Now it is a workout.'],[140,'Three digits. Chalk up.'],[200,'Someone spot you, please.']];
const drawB=anim=>{let a=296,b=904,h='';load.forEach((k,i)=>{const [c,H,w]=spec[k],an=anim&&i===load.length-1?' class="plate"':'';a-=w+3;h+='<g'+an+' style="--f:-300px"><rect x="'+a+'" y="'+(180-H/2)+'" width="'+w+'" height="'+H+'" rx="9" fill="'+c+'"/></g><g'+an+' style="--f:300px"><rect x="'+b+'" y="'+(180-H/2)+'" width="'+w+'" height="'+H+'" rx="9" fill="'+c+'"/></g>';b+=w+3});pl.innerHTML=h;
const t=20+load.reduce((x,y)=>x+y*2,0);$('#kg').textContent=t+' kg';$('#say').textContent=says.find(s=>t<=s[0])?.[1]||'That bar is heavier than most fridges.';B.classList.remove('bend');B.getBBox();if(anim)B.classList.add('bend')};
const add=k=>{if(!k)load=[];else if(load.reduce((s,x)=>s+spec[x][2]+3,0)+spec[k][2]<255)load.push(k);else{$('#say').textContent='The bar is full. Clear it and go again.';return}drawB(true)};
let q=[20,20,10,5],qt=setInterval(()=>{q.length?add(q.shift()):clearInterval(qt)},calm?1:700);
$$('[data-kg]').forEach(b=>b.onclick=()=>{clearInterval(qt);add(+b.dataset.kg)});
