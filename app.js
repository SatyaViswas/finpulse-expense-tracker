const KEY = 'finpulse_tx_v1';
const BUDGET = 5000;
const COLORS = {
  'Cloud Infra': '#38bdf8',
  'AI APIs': '#a78bfa',
  'Team Ops': '#10b981',
  'Marketing': '#fbbf24',
};
const DEFAULTS = [
  { id: '1', desc: 'Render + Supabase Hosting', amount: 420, cat: 'Cloud Infra' },
  { id: '2', desc: 'Gemini & Adaption LLM Inference', amount: 680, cat: 'AI APIs' },
  { id: '3', desc: 'Product Hunt Launch Kit', amount: 350, cat: 'Marketing' },
  { id: '4', desc: 'GitHub Team Seats', amount: 160, cat: 'Team Ops' },
];

let items = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return Array.isArray(raw) && raw.length ? raw : DEFAULTS;
  } catch { return DEFAULTS; }
})();

function save() { localStorage.setItem(KEY, JSON.stringify(items)); }

function drawDonut() {
  const canvas = document.getElementById('donut');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 140, 140);

  const totals = {};
  Object.keys(COLORS).forEach(k => totals[k] = 0);
  items.forEach(i => totals[i.cat] = (totals[i.cat] || 0) + Number(i.amount));
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);

  let start = -Math.PI / 2;
  Object.entries(totals).forEach(([cat, val]) => {
    if (!val || !sum) return;
    const slice = (val / sum) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(70, 70, 56, start, start + slice);
    ctx.arc(70, 70, 34, start + slice, start, true);
    ctx.closePath();
    ctx.fillStyle = COLORS[cat];
    ctx.fill();
    start += slice;
  });

  const legend = document.getElementById('legend');
  legend.innerHTML = Object.entries(totals).map(([cat, val]) => `
    <div class="leg-item">
      <span class="dot" style="background:${COLORS[cat]}"></span>
      <span>${cat}: <strong>$${val.toFixed(0)}</strong></span>
    </div>`).join('');
}

function render() {
  const spent = items.reduce((acc, i) => acc + Number(i.amount), 0);
  const rem = BUDGET - spent;
  document.getElementById('kSpent').textContent = `$${spent.toLocaleString()}`;
  const remEl = document.getElementById('kRem');
  remEl.textContent = `$${rem.toLocaleString()}`;
  remEl.style.color = rem < 0 ? '#fb7185' : '#10b981';

  const f = document.getElementById('filterCat').value;
  const visible = f === 'ALL' ? items : items.filter(i => i.cat === f);
  const list = document.getElementById('txList');
  list.innerHTML = '';
  visible.forEach(tx => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="cat-tag">${tx.cat}</span>
        <span class="tx-desc" style="font-weight:600;"></span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <strong>$${Number(tx.amount).toFixed(2)}</strong>
        <button class="del-btn" data-id="${tx.id}">✕</button>
      </div>`;
    row.querySelector('.tx-desc').textContent = tx.desc;
    list.appendChild(row);
  });
  drawDonut();
}

document.getElementById('expForm').onsubmit = (e) => {
  e.preventDefault();
  const desc = document.getElementById('descInput').value.trim();
  const amt = parseFloat(document.getElementById('amtInput').value);
  const cat = document.getElementById('catSelect').value;
  if (!desc || !amt || amt <= 0) return;
  items.unshift({ id: 'tx_' + Date.now(), desc, amount: amt, cat });
  document.getElementById('descInput').value = '';
  document.getElementById('amtInput').value = '';
  save(); render();
};

document.getElementById('filterCat').onchange = render;
document.getElementById('txList').onclick = (e) => {
  const id = e.target.getAttribute('data-id');
  if (id) {
    items = items.filter(i => i.id !== id);
    save(); render();
  }
};
document.getElementById('resetBtn').onclick = () => {
  items = [...DEFAULTS];
  save(); render();
};
document.getElementById('exportBtn').onclick = () => {
  const csv = ['Description,Category,Amount', ...items.map(i => `"${i.desc.replace(/"/g, '""')}",${i.cat},${i.amount}`)].join('
');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'finpulse-expenses.csv';
  a.click();
};

render();
