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
const hr=$('#hour');
if(hr){const keys=[[6,'#F29A7E','#FFE1A8'],[9,'#79C1EA','#E9F6F5'],[13,'#4FA8E0','#D8F0F7'],[17,'#6FA3D8','#FFD9A0'],[18.5,'#5B4B8A','#FF9A62'],[20,'#1B2558','#6A4C86'],[22,'#0C1338','#23305F']];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const wins=$$('.win'),base=wins.map(w=>w.getAttribute('fill'));
const paint=()=>{const h=+hr.value;let i=0;while(i<keys.length-2&&h>keys[i+1][0])i++;const [a,b]=[keys[i],keys[i+1]],t=(h-a[0])/(b[0]-a[0]);
 $('#s1').setAttribute('stop-color',mix(a[1],b[1],t));$('#s2').setAttribute('stop-color',mix(a[2],b[2],t));
 const d=(h-6)/13,sun=$('#sun');sun.setAttribute('cx',60+d*780);sun.setAttribute('cy',h>19?1200:470-Math.sin(Math.PI*d)*360);
 const n=Math.max(0,Math.min(1,(h-17.5)/3));$('#dark').setAttribute('opacity',n*.72);$('#stars').setAttribute('opacity',n);$('#clouds').setAttribute('opacity',.8-n*.7);
 $('#glow').innerHTML=wins.filter(w=>+w.dataset.r<n*.7).map(w=>'<rect x="'+w.getAttribute('x')+'" y="'+w.getAttribute('y')+'" width="'+w.getAttribute('width')+'" height="13" rx="1.5" fill="#FFD98A"/>').join('');
 const H=Math.floor(h),m=Math.round((h-H)*60);$('#hourOut').textContent=(H>12?H-12:H)+(m?'.'+String(m).padStart(2,'0'):'')+(H>=12?' pm':' am')};
let auto=!calm,go=1;hr.addEventListener('input',()=>{auto=false;paint()});hr.value=calm?18:7;paint();
let last=0;const run=t=>{if(!auto)return;if(t-last>60){last=t;let v=+hr.value+.25*go*.34;if(v>=18.4){auto=false;return}hr.step='any';hr.value=v;paint()}requestAnimationFrame(run)};requestAnimationFrame(run)}
if($('#e1')){const calc=()=>{const L=$('#e1').value*1e5,r=$('#e2').value/1200,n=$('#e3').value*12,e=L*r*(1+r)**n/((1+r)**n-1);
$('#o1').textContent='₹'+$('#e1').value+' lakh';$('#o2').textContent=(+$('#e2').value).toFixed(2)+'%';$('#o3').textContent=$('#e3').value;$('#emiV').textContent=rupee(e);$('#tot').textContent='Total interest '+rupee(e*n-L)};
['#e1','#e2','#e3'].forEach(i=>$(i).addEventListener('input',calc));calc()}
$$('.dd>button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();b.setAttribute('aria-expanded',b.parentNode.classList.toggle('on'))}));document.addEventListener('click',()=>$$('.dd').forEach(d=>d.classList.remove('on')));
const pick=()=>{const v=location.hash.slice(1);v&&$('[data-pick="p"][data-v="'+v+'"]')?.click()};pick();addEventListener('hashchange',pick);
