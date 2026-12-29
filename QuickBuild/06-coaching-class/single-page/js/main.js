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
const Q=[["A train covers 180 km in 2.5 hours. What is its average speed?", ["64 km/h", "72 km/h", "75 km/h", "90 km/h"], 1, "Speed = distance ÷ time = 180 ÷ 2.5 = 72 km/h."], ["What is the value of x if 3x − 7 = 20?", ["7", "8", "9", "11"], 2, "Add 7 to both sides: 3x = 27, so x = 9."], ["Which gas do plants take in during photosynthesis?", ["Oxygen", "Nitrogen", "Hydrogen", "Carbon dioxide"], 3, "Plants use carbon dioxide and water to make glucose, and give out oxygen."], ["A ₹800 bag is sold at 15% off. What do you pay?", ["₹680", "₹685", "₹700", "₹720"], 0, "15% of 800 is 120. 800 − 120 = ₹680."]];let qi=0;const dots=$('#dots');dots.innerHTML=Q.map(()=>'<i></i>').join('');
const ask=()=>{const q=Q[qi];$('#qq').textContent=q[0];$('#qa').textContent='';$('#qo').innerHTML='';q[1].forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.onclick=()=>{if(i===q[2]){b.className='ok';$('#qa').textContent='Correct. '+q[3];dots.children[qi].className='on'}else{b.className='no';$('#qa').textContent='Not that one. Try again.'}};$('#qo').append(b)})};
$('#qn').onclick=()=>{qi=(qi+1)%Q.length;ask()};ask();
const px=$('#px'),mv=()=>{const x=+px.value,t=(x+3)/6,X=(1-t)**2*110+2*t*(1-t)*300+t*t*500,Y=(1-t)**2*40+2*t*(1-t)*860+t*t*40;$('#pt').setAttribute('cx',X);$('#pt').setAttribute('cy',Y);const l=$('#ptt');l.textContent='x = '+x.toFixed(1)+', y = '+(x*x).toFixed(1);};px.oninput=mv;mv();
