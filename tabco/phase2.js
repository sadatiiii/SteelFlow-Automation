(() => {
  const inputs = ["p2-count","p2-before","p2-after"].map(id => document.getElementById(id));
  const out = document.getElementById("p2-output"), button = document.getElementById("p2-run");
  if (!out || !button || inputs.some(i => !i)) return;
  const run = () => {
    const [n, a, b] = inputs.map(i => Math.max(0, Number(i.value) || 0));
    const hours = n * (a - b) / 60;
    const value = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(Math.abs(hours));
    out.innerHTML = `<span>${hours < 0 ? "زمان اضافه در ماه" : "صرفه‌جویی در ماه"}</span><strong>${value} ساعت</strong><small>برآورد بر اساس عددهای شما</small>`;
  };
  button.addEventListener("click", run);
  inputs.forEach(i => i.addEventListener("input", run));
  run();
})();
