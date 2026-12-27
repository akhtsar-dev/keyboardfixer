// تجربة مصغرة من القايمة: دوس تجمع، اسحب ترتّب، الصق
const SAMPLES = {
  ar: [["صفحة ويب", "globe", "المقاس ٤٠ في ٦٠ سم"], ["رسالة", "comment", "التوصيل خلال ٣ أيام"], ["كلام جوه صورة", "image", "خصم ٢٠٪ لحد الخميس"], ["ملف PDF", "file", "الضمان سنة كاملة"]],
  en: [["Web page", "globe", "Size 40 by 60 cm"], ["Message", "comment", "Delivery within 3 days"], ["Text inside an image", "image", "20% off until Thursday"], ["PDF file", "file", "One year warranty"]]
};
const WORDS = {
  ar: {empty: "القايمة فاضية", n: n => "اتجمع " + n, out: "اللي هتلصقه هيظهر هنا", remove: "شيل"},
  en: {empty: "The list is empty", n: n => n + " collected", out: "What you paste shows up here", remove: "Remove"}
};
const el = id => document.getElementById(id);
const lang = () => document.documentElement.lang === "ar" ? "ar" : "en";
let picked = [0, 3], pasted = [], drag = null;
function draw() {
  const s = SAMPLES[lang()], w = WORDS[lang()];
  el("srcs").replaceChildren(...s.map(([where, icon, text], i) => {
    const b = document.createElement("button"), small = document.createElement("small"), ic = document.createElement("i");
    b.type = "button"; b.className = "src" + (icon === "image" ? " img" : ""); b.disabled = picked.includes(i);
    ic.className = "fa-solid fa-" + icon; small.append(ic, " " + where); b.append(small, text);
    b.onclick = () => { picked.push(i); draw(); };
    return b;
  }));
  el("phead").textContent = picked.length ? w.n(picked.length) : w.empty;
  el("plist").replaceChildren(...picked.map((i, pos) => {
    const li = document.createElement("li"), n = document.createElement("b"), t = document.createElement("span"), x = document.createElement("button");
    n.textContent = pos + 1; t.textContent = s[i][2]; x.textContent = "✕"; x.type = "button"; x.setAttribute("aria-label", w.remove + ": " + s[i][2]);
    x.onclick = () => { picked = picked.filter(p => p !== i); draw(); };
    li.append(n, t, x); li.classList.toggle("lift", drag === i);
    li.onpointerdown = e => { if (e.target !== x) { e.preventDefault(); drag = i; draw(); } };
    return li;
  }));
  el("ppaste").disabled = el("pclear").disabled = !picked.length;
  el("pout").textContent = pasted.length ? pasted.map(i => s[i][2]).join("\n") : w.out;
  el("pout").classList.toggle("empty", !pasted.length);
}
addEventListener("pointermove", e => {
  if (drag === null) return;
  const rows = [...el("plist").children], from = picked.indexOf(drag);
  let to = rows.findIndex(r => e.clientY < r.getBoundingClientRect().bottom);
  if (to < 0) to = rows.length - 1;
  if (to !== from) { picked.splice(to, 0, picked.splice(from, 1)[0]); draw(); }
});
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => { if (drag !== null) { drag = null; draw(); } });
el("ppaste").onclick = () => { pasted = [...picked]; draw(); };
el("pclear").onclick = () => { picked = []; draw(); };
el("lang").addEventListener("click", draw);
draw();
