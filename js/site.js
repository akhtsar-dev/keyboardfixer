// اللغة، مشتركة بين كل الصفحات
function setLang(l){
  document.documentElement.lang = l;
  document.documentElement.dir = l==="ar" ? "rtl" : "ltr";
  document.getElementById("lang-t").textContent = l==="ar" ? "EN" : "عربي";
  document.querySelectorAll("video").forEach(v=>v.pause());
  try{ localStorage.setItem("kf-lang", l); }catch(e){}
}
document.getElementById("lang").addEventListener("click", ()=>setLang(document.documentElement.lang==="ar" ? "en" : "ar"));
let start = "en";
try{ start = localStorage.getItem("kf-lang") || ((navigator.language||"").toLowerCase().startsWith("ar") ? "ar" : "en"); }catch(e){}
if(start==="ar") setLang("ar");
