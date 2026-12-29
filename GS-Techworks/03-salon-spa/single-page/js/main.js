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
// Hair strands that move with time and pointer
const hv=$('#hair'),N=46,cols=['#4A1942','#6B2A5C','#8E3F6E','#B4577D','#2E0F2A'];
hv.innerHTML=Array.from({length:N},(_,i)=>'<path fill="none" stroke="'+cols[i%5]+'" stroke-width="'+(1.5+i%4*1.4)+'" stroke-linecap="round" opacity="'+(i%3?.75:.45)+'"/>').join('');
const st=$$('path',hv);let px=0,tx=0;addEventListener('pointermove',e=>tx=(e.clientX/innerWidth-.5)*2);
const draw=t=>{px+=(tx-px)*.04;st.forEach((p,i)=>{const side=i%2,u=(i>>1)/(N/2),s=t/2600+u*2.4,x=side?1210-u*250:-10+u*250,d=side?-1:1,w=Math.sin(s)*34+px*50,q=Math.cos(s*.8+1)*44;
p.setAttribute('d','M'+(x-d*30)+' -20 C'+(x+d*(70+q))+' '+(150+u*60)+','+(x-d*(90-w))+' '+(330)+','+(x+d*(40+w))+' 470 S'+(x+d*(-60+q))+' 640,'+(x+d*(50+w*1.4))+' 730')})};draw(0);const tick=t=>{if(!still)draw(t);requestAnimationFrame(tick)};if(!calm)requestAnimationFrame(tick);
const pk=$$('.opts button'),tot=()=>{const on=pk.filter(b=>b.ariaPressed==='true'),m=on.reduce((a,b)=>a+ +b.dataset.m,0),c=on.reduce((a,b)=>a+ +b.dataset.c,0);
$('#mins').textContent=m>=60?Math.floor(m/60)+' h '+(m%60?m%60+' min':''):m+' min';$('#cost').textContent=rupee(c);$('#sum').textContent=on.length?on.length+(on.length>1?' treatments':' treatment'):'Nothing added yet';$('#arc').style.strokeDasharray=Math.min(100,m/3)+' 100'};
pk.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.ariaPressed!=='true');tot()});pk[0].click();pk[3].click();
$('#bk').onclick=()=>$('.form textarea').value=pk.filter(b=>b.ariaPressed==='true').map(b=>$('b',b).textContent).join(', ');
