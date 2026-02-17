'use strict';

const $ = (s, p = document) => p.querySelector(s);

const elIn  = $('#in');
const elAdd = $('#add');
const elLs  = $('#ls');
const elCnt = $('#cnt');
const elClr = $('#clr');
const elEmp = $('#emp');
const elSeg = document.querySelectorAll('.seg__b');

const KEY = 'td.v1';

let st = {
  flt: 'all',   // all | act | done
  it: []        // { id, tx, done, t }
};

const uid = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));

const save = () => localStorage.setItem(KEY, JSON.stringify(st));
const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.it)) st = { ...st, ...parsed };
  } catch (_) {}
};

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

const view = (x) => {
  if (st.flt === 'act') return !x.done;
  if (st.flt === 'done') return x.done;
  return true;
};

const cnt = () => st.it.filter(x => !x.done).length;

const tpl = (x) => `
  <li class="it ${x.done ? 'is-done' : ''}" data-id="${x.id}">
    <div class="lf">
      <button class="ck" type="button" aria-label="Toggle task">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <span class="tx">${esc(x.tx)}</span>
    </div>
    <div class="rg">
      <button class="x" type="button" aria-label="Delete task">×</button>
    </div>
  </li>
`;

const render = () => {
  const list = st.it.filter(view);
  elLs.innerHTML = list.map(tpl).join('');
  elCnt.textContent = `${cnt()} left`;
  elEmp.hidden = st.it.length !== 0;
};

const addIt = () => {
  const tx = elIn.value.trim();
  if (!tx) return;

  st.it.unshift({ id: uid(), tx, done: false, t: Date.now() });
  elIn.value = '';
  save();
  render();
};

const togIt = (id) => {
  const x = st.it.find(v => v.id === id);
  if (!x) return;
  x.done = !x.done;
  save();
  render();
};

const delIt = (id) => {
  st.it = st.it.filter(v => v.id !== id);
  save();
  render();
};

const clrDone = () => {
  st.it = st.it.filter(v => !v.done);
  save();
  render();
};

const setFlt = (v) => {
  st.flt = v;
  elSeg.forEach(b => b.classList.toggle('is-on', b.dataset.flt === v));
  save();
  render();
};

// Events
elAdd.addEventListener('click', addIt);
elIn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addIt();
});

elClr.addEventListener('click', clrDone);

elSeg.forEach(b => b.addEventListener('click', () => setFlt(b.dataset.flt)));

elLs.addEventListener('click', (e) => {
  const li = e.target.closest('.it');
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.closest('.ck')) return togIt(id);
  if (e.target.closest('.x')) return delIt(id);
});

// Init
load();
setFlt(st.flt || 'all');
render();
