(() => {
  const block = document.getElementById('budget');
  if (!block) return;
  const inputs = Array.from(block.querySelectorAll('input'));
  const currency = new Intl.NumberFormat(document.documentElement.lang, {style:'currency',currency:'EUR'});
  function calculate() {
    const valid = inputs.every(field => field.validity.valid);
    const [price, taxes, costs] = inputs.map(field => Math.round((field.valueAsNumber || 0) * 100));
    block.querySelector('#fees').textContent = valid ? currency.format((taxes + costs) / 100) : '—';
    block.querySelector('#total').textContent = valid ? currency.format((price + taxes + costs) / 100) : '—';
  }
  block.addEventListener('input', calculate);
  window.addEventListener('pageshow', calculate);
  block.hidden = false;
  calculate();
})();
