(() => {
  const inputs = ["p2-count","p2-before","p2-after"].map(id => document.getElementById(id));
  const out = document.getElementById("p2-output");
  if (!out || inputs.some(i => !i)) return;
  const f = v => new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(v);
  const run = () => {
    inputs.forEach(i => i.previousElementSibling.textContent = f(i.value));
    const [n, a, b] = inputs.map(i => Number(i.value));
    const hours = n * (a - b) / 60;
    out.innerHTML = `<span>${hours < 0 ? "زمان اضافه در ماه" : "صرفه‌جویی در ماه"}</span><strong>${f(Math.abs(hours))} ساعت</strong><small>برآورد بر اساس عددهای شما، نه اندازه‌گیری واقعی</small>`;
  };
  inputs.forEach(i => i.addEventListener("input", run));
  run();
})();
