// لوجو اختصار: الماوس عليه يتحول من الشكل 1 للشكل 6، ولما يبعد يرجع
const LOWER = "l-29.28,43.54h-61.33v-74.34c0-28.51,23.11-51.61,51.61-51.61h83.32l-65.66,65.98c-3.16,3.18-.91,8.59,3.57,8.59h13.57c4.04,0,6.44,4.51,4.19,7.85z";
const UPPER = "v74.34c0,28.51-23.11,51.61-51.61,51.61h-75.88l60.36-60.36c3.17-3.17.93-8.6-3.56-8.6h-14.63c-4.03,0-6.43-4.5-4.18-7.85l33.05-49.14z";
const TIME = 420;                                   // مدة الحركة بالمللي ثانية
const box = document.getElementById("biglogo"), shape = box.querySelector("path");
const curve = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
let now = 0, goal = 0, last = 0, running = false;
function draw() {
  const t = now * now * (3 - 2 * now);              // بداية ونهاية ناعمة
  // مكان القطعة العليا بالنسبة للسفلى، ماشي على نفس مسار الخطوات الستة
  const x = curve(t, -61.95, -14, 50, 113.59), y = curve(t, -178.84, -112, -82.42, -82.42);
  // evenodd بيفرّغ الجزء المتداخل، والأرقام الثابتة بتخلي اللوجو في النص طول الحركة
  shape.setAttribute("d", `M${(86.9 - x) / 2},${(-43.55 - y) / 2}${LOWER}M${(86.9 + x) / 2},${(-43.55 + y) / 2}${UPPER}`);
}
function step(time) {
  const change = Math.min(time - last, 40) / TIME;
  last = time;
  now = goal > now ? Math.min(goal, now + change) : Math.max(goal, now - change);
  draw();
  running = now !== goal;
  if (running) requestAnimationFrame(step);
}
function go(to) {
  goal = to;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { now = to; return draw(); }
  if (!running && now !== goal) { running = true; last = performance.now(); requestAnimationFrame(step); }
}
box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") go(1); });
box.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") go(0); });
box.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") go(goal ? 0 : 1); });    // على الموبايل: لمسة تقلبه
draw();
