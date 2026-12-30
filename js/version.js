// رقم آخر نسخة من كل برنامج، من صفحة الإصدارات نفسها. لو الطلب فشل بيفضل الرقم المكتوب في الصفحة
async function latest(repo){
  const key = "ver-" + repo;
  try { const v = sessionStorage.getItem(key); if (v) return v; } catch (e) {}
  const r = await fetch("https://api.github.com/repos/akhtsar-dev/" + repo + "/releases/latest");
  if (!r.ok) return "";
  const v = (await r.json()).tag_name.replace(/^v/i, "");
  try { sessionStorage.setItem(key, v); } catch (e) {}
  return v;
}
const verEls = [...document.querySelectorAll("[data-ver]")];
new Set(verEls.map(el => el.dataset.ver)).forEach(repo => latest(repo).then(v => {
  if (/^\d[\w.-]*$/.test(v)) verEls.filter(el => el.dataset.ver === repo).forEach(el => { el.textContent = v; });
}).catch(() => {}));
