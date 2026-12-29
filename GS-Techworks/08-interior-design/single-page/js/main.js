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
const paintR=(t,c)=>{if(t==='Wall')$('#wall').setAttribute('fill',c);if(t==='Floor')$('#floor').setAttribute('fill',c);if(t==='Sofa')$$('#room .sf').forEach(e=>e.setAttribute('fill',c));$$('[data-t="'+t+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))};
const sws=$$('[data-t]');let ai=0,at=calm?0:setInterval(()=>{if(ai>=4){clearInterval(at);return}const g=['Wall','Sofa','Wall','Floor'][ai++%4],o=sws.filter(b=>b.dataset.t===g);const n=o[(o.findIndex(b=>b.ariaPressed==='true')+1)%o.length];paintR(g,n.dataset.c)},2400);
sws.forEach(b=>b.onclick=()=>{clearInterval(at);paintR(b.dataset.t,b.dataset.c)});
$('#lamp').onclick=e=>{const on=e.target.ariaPressed!=='true';e.target.setAttribute('aria-pressed',on);e.target.textContent=on?'Turn the lamp off':'Turn the lamp on';$('#beam').setAttribute('opacity',on?.55:0)};
let ar=800;const est=()=>{const k=+$('#fin').value,r=[900,1400,2100][k];$('#finO').textContent=['Simple','Comfortable','Premium'][k];const T=ar*r,p=[['Woodwork',45],['Civil, tiles',20],['Lights, electric',12],['Paint, fabric',13],['Design',10]];
const L=n=>'₹'+(n/1e5).toFixed(1)+' L';if(!$('#bars').children.length)$('#bars').innerHTML='<p></p>'+p.map(x=>'<div><span>'+x[0]+'</span><i></i><b></b></div>').join('');$('#bars p').textContent=L(T*.9)+' to '+L(T*1.15);$$('#bars div').forEach((d,i)=>{$('i',d).style.setProperty('--v',Math.min(100,p[i][1]*2*Math.min(1.1,.45+T/4e6)));$('b',d).textContent=L(T*p[i][1]/100)})};
$$('#bh button').forEach(b=>b.onclick=()=>{ar=+b.dataset.a;$$('#bh button').forEach(x=>x.setAttribute('aria-pressed',x===b));est()});$('#fin').oninput=est;est();
