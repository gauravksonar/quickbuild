// Copy guard for the online demos. build-site.mjs puts this around each demo's scripts.
// It cannot make copying impossible. It makes a copied demo show a notice instead of a working website.
export const LINK_ID = 'gs-demo';
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };

export const guard = (host, home, code) => `(()=>{
const name=location.hostname.replace(/^www\\./,'');let h=2166136261;for(let i=0;i<name.length;i++)h=Math.imul(h^name.charCodeAt(i),16777619)>>>0;
if((h!==${hash(host.replace(/^www\./, ''))}&&!name.endsWith('.translate.goog'))||!document.getElementById('${LINK_ID}')){
const b=document.createElement('div');b.setAttribute('role','alert');b.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#14161A;color:#F4F3EF;display:grid;place-content:center;justify-items:center;gap:20px;padding:24px;text-align:center;font:400 18px/1.5 system-ui,sans-serif';
const p=document.createElement('p');p.style.cssText='margin:0;max-width:34ch;font-size:26px;line-height:1.25;font-weight:600';p.textContent='This is a copied demo. The design belongs to GS Techworks.';
const a=document.createElement('a');a.href=${JSON.stringify(home)};a.textContent='Buy the original design';a.style.cssText='background:#F4F3EF;color:#14161A;padding:14px 24px;border-radius:12px;font-weight:600;text-decoration:none';
b.append(p,a);document.body.append(b);document.documentElement.style.overflow='hidden';return}
${code}
})();`;
