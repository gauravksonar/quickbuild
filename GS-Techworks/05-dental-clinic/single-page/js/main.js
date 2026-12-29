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
const TT=[["Molar", "Root canal", "Two visits, about 45 minutes each. Numbed first, always.", "from ₹3,500"], ["Premolar", "Tooth-coloured filling", "One visit. You can eat after two hours.", "from ₹900"], ["Canine", "Gum check and cleaning", "Thirty minutes, once every six months.", "₹800"], ["Side tooth", "Bonding for a chip", "One visit, no drilling in most cases.", "from ₹2,000"], ["Front tooth", "Whitening", "One hour in the chair. Not suitable for everyone, so we check first.", "₹6,500"], ["Front tooth", "Straightening", "Clear trays or braces. We show you both plans.", "from ₹28,000"], ["Side tooth", "Veneers", "Two visits, a week apart.", "from ₹7,000"], ["Canine", "Crown", "Made to match, fitted in a week.", "from ₹4,500"], ["Premolar", "Tooth removal", "Only when a tooth cannot be saved.", "from ₹1,000"], ["Molar", "Implant", "A few visits across three to six months.", "from ₹25,000"]];const th=$$('.th');
const tap=i=>{th.forEach((t,j)=>t.classList.toggle('on',i===j));$('#tn').textContent=TT[i][1];$('#td').textContent=TT[i][2];$('#tp').textContent=TT[i][3];const b=$('path',th[i]).getBBox();
$('#spark').innerHTML=[[b.x+b.width-8,b.y+30,1],[b.x+6,b.y+b.height-20,.6]].map(([x,y,s])=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path class="sp" d="M0-34 8-8 34 0 8 8 0 34-8 8-34 0-8-8z" fill="#FFC93C"/></g>').join('')};
let ti=4,tmr=calm?0:setInterval(()=>{tap(ti=(ti+1)%10);if(ti===4)clearInterval(tmr)},2600);tap(4);th.forEach((t,i)=>{const go=()=>{clearInterval(tmr);tap(i)};t.onclick=go;t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
