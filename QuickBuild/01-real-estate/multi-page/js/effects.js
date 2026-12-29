/* Scroll effects, powered by Motion (js/motion.min.js). Add these to any tag:
   data-in="up|left|right|scale|clip"  appears when it scrolls into view
   data-split        heading rises word by word        data-read   text lights up as you scroll
   data-par="60"     drifts by that many pixels        data-zoom   photo settles from zoomed in
   data-count="42"   number counts up                  data-pin    section scrolls sideways
   People who ask their device for less motion see everything at once. */
(()=>{const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,M=window.Motion;
const all=(s,r=document)=>[...r.querySelectorAll(s)];
if(calm||!M){root.classList.remove('js');return}
const {animate,inView,scroll,stagger,Lenis}=M,ease=[.22,1,.36,1];
// Smooth wheel scrolling. Touch screens keep their own scrolling.
const lenis=new Lenis({lerp:.11,anchors:{offset:-84},prevent:n=>!!n.closest('dialog,textarea,select,[data-lenis-prevent]')});
const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);window.siteScroll=lenis;
all('[data-split],[data-read]').forEach(h=>{const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const o=document.createElement('span'),i=document.createElement('span');o.className='wd';i.textContent=w;o.append(i);f.append(o)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(h);h.classList.add('ready')});
all('[data-split]').forEach(h=>inView(h,()=>{animate(all('.wd>span',h),{y:['165%','0%'],rotate:[5,0]},{duration:.95,delay:stagger(.055),ease})},{amount:.25}));
all('[data-read]').forEach(h=>{const w=all('.wd>span',h);scroll(p=>{const n=p*w.length*1.15;w.forEach((x,i)=>x.style.opacity=Math.max(.16,Math.min(1,n-i)))},{target:h,offset:['start 0.85','end 0.5']})});
const from={up:{opacity:[0,1],y:[48,0]},left:{opacity:[0,1],x:[-56,0]},right:{opacity:[0,1],x:[56,0]},scale:{opacity:[0,1],scale:[.9,1]},clip:{opacity:[1,1],clipPath:['inset(100% 0 0 0 round 0px)','inset(0% 0 0 0 round 0px)']}};
all('[data-in]').forEach(e=>{const sib=[...e.parentNode.children].filter(x=>x.hasAttribute('data-in')),d=Math.min(sib.indexOf(e),5)*.08;
 inView(e,()=>{const a=animate(e,from[e.dataset.in]||from.up,{duration:.95,delay:d,ease});a.finished?.then(()=>{e.style.transform='';e.style.clipPath='';e.classList.add('seen')})},{amount:e.dataset.in==='clip'?0:.12})});
const small=matchMedia('(max-width:860px)').matches;
all('[data-par]').forEach(e=>{const d=+e.dataset.par*(small?.45:1);scroll(animate(e,{y:[d,-d]},{ease:'linear'}),{target:e.parentElement,offset:['start end','end start']})});
all('[data-zoom]').forEach(e=>scroll(animate(e,{scale:[1.28,1]},{ease:'linear'}),{target:e.parentElement,offset:['start end','end start']}));
all('[data-count]').forEach(e=>inView(e,()=>{const n=+e.dataset.count,x=e.dataset.after||'';animate(0,n,{duration:1.6,ease,onUpdate:v=>e.textContent=Math.round(v).toLocaleString('en-IN')+x})}));
if(!small)all('[data-pin]').forEach(s=>{const t=s.querySelector('.track');const size=()=>{const x=Math.max(0,t.scrollWidth-innerWidth);s.style.height=innerHeight+x+'px';return x};let x=size();s.classList.add('pinned');x=size();addEventListener('resize',()=>x=size());addEventListener('load',()=>x=size());
 scroll(p=>t.style.transform='translate3d('+-p*x+'px,0,0)',{target:s,offset:['start start','end end']});
 t.addEventListener('focusin',e=>{const r=e.target.getBoundingClientRect();if(r.right>innerWidth||r.left<0)lenis.scrollTo(s.offsetTop+Math.min(x,e.target.offsetLeft))})});
const bar=document.querySelector('.prog');if(bar)scroll(animate(bar,{scaleX:[0,1]},{ease:'linear'}));
})();
