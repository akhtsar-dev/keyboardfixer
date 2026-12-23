const DIG = "٠١٢٣٤٥٦٧٨٩";
const EXTRA_WIN = {"أ":"H","إ":"Y","آ":"N","؟":"?","،":","};
function build(pairs, winRule){
  const en2ar = new Map(pairs);
  for(let i=0;i<10;i++) en2ar.set(String(i), DIG[i]);
  const ar2en = new Map();
  for(const [en,ar] of en2ar){
    const ok = winRule ? (ar.length===1 && (en===en.toLowerCase() || !/[A-Za-z]/.test(en))) : true;
    if(ok && !ar2en.has(ar)) ar2en.set(ar,en);
  }
  if(winRule) for(const k in EXTRA_WIN) ar2en.set(k, EXTRA_WIN[k]);
  return {en2ar, ar2en};
}
const T = {win: build(WIN,true), mac: build(MAC,false)};
const isAr = c => /[\u0600-\u06FF]/.test(c) && !/[\u0660-\u0669]/.test(c);
function pick(text, t){
  let a=0,l=0;
  for(const c of text){ if(isAr(c)) a++; else if(/[A-Za-z]/.test(c)) l++; }
  if(!a && !l) return null;
  return a>l ? t.ar2en : t.en2ar;
}
function undoCaps(w){
  const letters = w.match(/[A-Za-z]/g) || [];
  return letters.length>=2 && letters.every(c=>c===c.toUpperCase()) ? w.toLowerCase() : w;
}
function convert(text, t){
  const main = pick(text, t);
  if(!main) return text;
  return text.split(/(\s+)/).map(part=>{
    const tab = pick(part, t) || main;
    if(tab===t.en2ar) part = undoCaps(part);
    return Array.from(part).map(c=>tab.get(c) ?? c).join("");
  }).join("");
}

let layout = "win";
const $ = id => document.getElementById(id);
const inp = $("demo-in"), out = $("demo-out");
function render(){ out.textContent = convert(inp.value, T[layout]); }
inp.addEventListener("input", render);
for(const [id,k] of [["l-win","win"],["l-mac","mac"]]){
  $(id).addEventListener("click", ()=>{
    layout = k;
    $("l-win").setAttribute("aria-pressed", k==="win");
    $("l-mac").setAttribute("aria-pressed", k==="mac");
    render();
  });
}
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click", ()=>{ inp.value = b.dataset.v; render(); }));
$("copy").addEventListener("click", async ()=>{
  const o = $("copy").innerHTML;
  try{ await navigator.clipboard.writeText(out.textContent); $("copy").textContent = "✓"; setTimeout(()=>{ $("copy").innerHTML = o; }, 1200); }catch(e){}
});

function setLang(l){
  document.documentElement.lang = l;
  document.documentElement.dir = l==="ar" ? "rtl" : "ltr";
  $("lang-t").textContent = l==="ar" ? "EN" : "عربي";
  try{ localStorage.setItem("kf-lang", l); }catch(e){}
}
$("lang").addEventListener("click", ()=>setLang(document.documentElement.lang==="ar" ? "en" : "ar"));
let start = "en";
try{ start = localStorage.getItem("kf-lang") || ((navigator.language||"").toLowerCase().startsWith("ar") ? "ar" : "en"); }catch(e){}
if(start==="ar") setLang("ar");
render();
