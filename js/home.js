// زوار الماك يشوفوا زراير الماك
if (/Mac/.test(navigator.platform)) document.querySelectorAll(".short kbd").forEach(k => { k.textContent = {Ctrl: "⌘", Alt: "⌥"}[k.textContent] || k.textContent; });
