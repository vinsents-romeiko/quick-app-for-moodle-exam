// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tex = (s) => { try { return katex.renderToString(s, { throwOnError: false }); } catch (e) { return `<code>${esc(s)}</code>`; } };
const texBlock = (s) => { try { return katex.renderToString(s, { throwOnError: false, displayMode: true }); } catch (e) { return `<code>${esc(s)}</code>`; } };

// progress in localStorage (works without it too)
let prog = { dev: {}, frm: {}, photo: { right: 0, total: 0, miss: {} }, desc: { right: 0, total: 0 }, prob: { right: 0, total: 0 } };
try { const s = localStorage.getItem("miet-progress"); if (s) prog = Object.assign(prog, JSON.parse(s)); } catch (e) {}
const save = () => { try { localStorage.setItem("miet-progress", JSON.stringify(prog)); } catch (e) {} };

const state = { tab: "exam", devMode: "browse", devGroup: "All", devQ: "", openDev: null, frmGroup: "All", frmSheet: "all", frmQ: "", frmMode: "browse", photo: null, desc: null, drill: null, frmDrill: null, prob: null, probTopic: "All" };
const TABS = [["exam", "Exam"], ["devices", "Devices"], ["formulas", "Formulas"], ["practice", "Practice"], ["notes", "Notes"], ["tables", "Tables"]];
const photoDevs = DEVICES.filter((d) => d.img);

// ---------- shell ----------
function renderNav() {
  $("#nav").innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" class="${state.tab === k ? "on" : ""}">${l}</button>`).join("");
}
function render() {
  renderNav();
  const v = $("#view");
  ({ exam: viewExam, devices: viewDevices, formulas: viewFormulas, practice: viewPractice, notes: viewNotes, tables: viewTables })[state.tab](v);
}

// ---------- EXAM ----------
function pct(map, ids) { const k = ids.filter((id) => map[id] === "ok").length; return Math.round(100 * k / ids.length); }
function viewExam(v) {
  const memo = FORMULAS.filter((f) => !f.sheet);
  v.innerHTML = `
  <div class="card"><h2>Exam format</h2>
    <p class="muted">${esc(EXAM.window)}</p>
    <table><tr><th>Part</th><th>Detail</th><th>Points</th></tr>
    ${EXAM.parts.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.detail)}</td><td>${p.pts}</td></tr>`).join("")}
    <tr><th colspan="2">Total</th><th>60</th></tr></table>
    <ul>${EXAM.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
    <h3>Grades (total course points)</h3>
    <div class="row">${EXAM.grades.map(([r, g]) => `<span class="chip">${r}: <b>${g}</b></span>`).join("")}</div>
  </div>
  <div class="card"><h2>Your progress</h2>
    <p class="small muted">Devices known</p><div class="bar"><i style="width:${pct(prog.dev, DEVICES.map((d) => d.id))}%"></i></div>
    <p class="small muted">Formulas known</p><div class="bar"><i style="width:${pct(prog.frm, FORMULAS.map((d) => d.id))}%"></i></div>
    <p class="small score">Photo quiz: ${prog.photo.right}/${prog.photo.total} · Describe quiz: ${prog.desc.right}/${prog.desc.total} · Practice: ${prog.prob.right}/${prog.prob.total}</p>
    <div class="row"><button class="b pri" data-go="devices:photo">Photo quiz (16 p)</button><button class="b" data-go="devices:drill">Explain a device (15 p)</button><button class="b" data-go="devices:browse">THE device: Pitot</button><button class="b" data-go="practice">Calculations (12 p)</button></div>
  </div>
  <div class="card"><h2>Formulas NOT on the equation sheet (memorise)</h2>
    <div class="grid">${memo.map((f) => `<div class="card" style="margin:0"><b>${esc(f.name)}</b><div class="formula">${tex(f.tex)}</div></div>`).join("")}</div>
  </div>
  <div class="card"><h2>Equation sheet (in the exam)</h2><div class="pic"><img src="img/equations.png" alt="Equation collection" data-zoom></div></div>`;
}

// ---------- DEVICES ----------
function devModeBar() {
  const m = [["browse", "Browse"], ["photo", "Photo quiz"], ["desc", "Which device?"], ["drill", "Explain drill"]];
  return `<div class="row" style="margin-bottom:12px">${m.map(([k, l]) => `<button class="b ${state.devMode === k ? "pri" : ""}" data-devmode="${k}">${l}</button>`).join("")}</div>`;
}
function viewDevices(v) {
  let html = devModeBar();
  if (state.devMode === "browse") html += devBrowse();
  if (state.devMode === "photo") html += photoQuiz();
  if (state.devMode === "desc") html += descQuiz();
  if (state.devMode === "drill") html += devDrill();
  v.innerHTML = html;
}
function devDetail(d, compact) {
  return `<div class="card"><div class="row sp"><h2 style="margin:0">${esc(d.name)}</h2><span class="chip">${esc(d.group)}</span></div>
  ${d.img ? `<div class="pic" style="margin:10px 0"><img src="${d.img}" alt="${esc(d.name)}" data-zoom></div>` : ""}
  <p><b>Measures:</b> ${esc(d.measures)}</p><p><b>How it works:</b> ${esc(d.principle)}</p>
  ${d.look ? `<p><b>How to recognise it:</b> ${esc(d.look)}</p>` : ""}
  <b>Key facts</b><ul>${d.facts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  ${!compact && d.slide ? `<div class="pic"><img src="${d.slide}" alt="slide" data-zoom></div>` : ""}
  ${!compact ? `<div class="row" style="margin-top:10px"><button class="b ok" data-mark="dev:${d.id}:ok">I know it</button><button class="b bad" data-mark="dev:${d.id}:again">Review again</button></div>` : ""}
  </div>`;
}
function devBrowse() {
  const groups = ["All", ...new Set(DEVICES.map((d) => d.group))];
  const q = state.devQ.toLowerCase();
  const list = DEVICES.filter((d) => (state.devGroup === "All" || d.group === state.devGroup) && (!q || (d.name + d.measures + d.principle + d.facts.join(" ")).toLowerCase().includes(q)));
  if (state.openDev) { const d = DEVICES.find((x) => x.id === state.openDev); return `<button class="b" data-closedev>← All devices</button><div style="height:10px"></div>${devDetail(d)}`; }
  return `<div class="row" style="margin-bottom:10px"><input type="search" id="devq" placeholder="Search devices…" value="${esc(state.devQ)}">
    ${groups.map((g) => `<span class="chip btn ${state.devGroup === g ? "on" : ""}" data-devgroup="${esc(g)}">${esc(g)}</span>`).join("")}</div>
    <div class="grid">${list.map((d) => `<div class="dev" data-opendev="${d.id}"><div class="ph ${d.img ? "" : "none"}">${d.img ? `<img src="${d.img}" alt="">` : "no photo"}</div>
    <div class="bd"><div class="nm">${esc(d.name)} ${prog.dev[d.id] === "ok" ? "✓" : ""}</div><div class="small muted">${esc(d.group)}</div></div></div>`).join("")}</div>`;
}
// photo quiz
function newPhotoQ() {
  const weights = photoDevs.map((d) => ({ d, w: 1 + 3 * (prog.photo.miss[d.id] || 0) }));
  const bag = weights.flatMap((x) => Array(x.w).fill(x.d));
  const d = bag[Math.floor(Math.random() * bag.length)];
  const same = shuffle(photoDevs.filter((x) => x.id !== d.id && x.group === d.group));
  const other = shuffle(photoDevs.filter((x) => x.id !== d.id && x.group !== d.group));
  const opts = shuffle([d, ...same.concat(other).slice(0, 3)]);
  state.photo = { d, opts, ans: null };
}
function photoQuiz() {
  if (!state.photo) newPhotoQ();
  const { d, opts, ans } = state.photo;
  return `<div class="card"><div class="row sp"><b>Which device is this?</b><span class="score muted">${prog.photo.right}/${prog.photo.total}</span></div>
  <div class="pic" style="margin:10px 0"><img src="${d.img}" alt="device" data-zoom></div>
  <div class="opts">${opts.map((o) => `<button class="b ${ans ? (o.id === d.id ? "ok" : o.id === ans ? "bad" : "") : ""}" data-photoans="${o.id}" ${ans ? "disabled" : ""}>${esc(o.name)}</button>`).join("")}</div>
  ${ans ? `<div class="fb ${ans === d.id ? "ok" : "bad"}"><b>${ans === d.id ? "Correct" : "It is the " + esc(d.name)}.</b> ${esc(d.measures)}<br><span class="small">${esc(d.look || "")}</span></div>
  <ul>${d.facts.slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}</ul><button class="b pri" data-photonext>Next</button>` : ""}</div>`;
}
// describe -> name quiz
function maskName(txt, d) {
  let out = txt;
  d.name.split(/[\s\/\(\)\-,]+/).filter((w) => w.length >= 5).forEach((w) => { out = out.replace(new RegExp(w, "gi"), "▇▇▇"); });
  return out;
}
function newDescQ() {
  const d = DEVICES[Math.floor(Math.random() * DEVICES.length)];
  const same = shuffle(DEVICES.filter((x) => x.id !== d.id && x.group === d.group));
  const other = shuffle(DEVICES.filter((x) => x.id !== d.id && x.group !== d.group));
  state.desc = { d, opts: shuffle([d, ...same.concat(other).slice(0, 3)]), ans: null };
}
function descQuiz() {
  if (!state.desc) newDescQ();
  const { d, opts, ans } = state.desc;
  return `<div class="card"><div class="row sp"><b>Which device is described?</b><span class="score muted">${prog.desc.right}/${prog.desc.total}</span></div>
  <p>${esc(maskName(d.principle, d))}</p><ul>${d.facts.slice(0, 2).map((x) => `<li>${esc(maskName(x, d))}</li>`).join("")}</ul>
  <div class="opts">${opts.map((o) => `<button class="b ${ans ? (o.id === d.id ? "ok" : o.id === ans ? "bad" : "") : ""}" data-descans="${o.id}" ${ans ? "disabled" : ""}>${esc(o.name)}</button>`).join("")}</div>
  ${ans ? `<div class="fb ${ans === d.id ? "ok" : "bad"}"><b>${esc(d.name)}</b>: ${esc(d.measures)}</div><div style="height:8px"></div><button class="b pri" data-descnext>Next</button>` : ""}</div>`;
}
// explain drill
function newDrill() {
  const bag = DEVICES.flatMap((d) => Array(prog.dev[d.id] === "ok" ? 1 : 3).fill(d));
  state.drill = { d: bag[Math.floor(Math.random() * bag.length)], show: false };
}
function devDrill() {
  if (!state.drill) newDrill();
  const { d, show } = state.drill;
  return `<div class="card"><p class="muted small">Exam style (3 p): explain the device. Say out loud: what does it measure, how does it work, advantages/limits, where is it used.</p>
  <h2>Explain: ${esc(d.name)}</h2>
  ${show ? devDetail(d, true) + `<div class="row"><button class="b ok" data-mark="drill:${d.id}:ok">I could explain it</button><button class="b bad" data-mark="drill:${d.id}:again">Missed parts</button></div>` : `<button class="b pri" data-drillshow>Reveal answer</button> <button class="b" data-drillskip>Skip</button>`}</div>`;
}

// ---------- FORMULAS ----------
function viewFormulas(v) {
  const modes = [["browse", "Browse"], ["drill", "Recall drill"]];
  let h = `<div class="row" style="margin-bottom:12px">${modes.map(([k, l]) => `<button class="b ${state.frmMode === k ? "pri" : ""}" data-frmmode="${k}">${l}</button>`).join("")}</div>`;
  h += state.frmMode === "browse" ? frmBrowse() : frmDrill();
  v.innerHTML = h;
}
function frmCard(f, full) {
  return `<div class="card"><div class="row sp"><b>${esc(f.name)}</b><span class="flag ${f.sheet ? "sheet" : "mem"}">${f.sheet ? "ON sheet" : "NOT on sheet"}</span></div>
  <div class="formula">${tex(f.tex)}</div>
  ${f.vars ? `<p class="small"><b>Symbols:</b> ${esc(f.vars)}</p>` : ""}
  ${f.when ? `<p><b>Use when:</b> ${esc(f.when)}</p>` : ""}
  ${f.why ? `<p><b>Understand:</b> ${esc(f.why)}</p>` : ""}
  ${f.trap ? `<div class="fb note small"><b>Watch out:</b> ${esc(f.trap)}</div>` : ""}
  ${full ? `<div class="row" style="margin-top:10px"><button class="b ok" data-mark="frm:${f.id}:ok">Know it ${prog.frm[f.id] === "ok" ? "✓" : ""}</button><button class="b bad" data-mark="frm:${f.id}:again">Review</button></div>` : ""}</div>`;
}
function frmBrowse() {
  const groups = ["All", ...new Set(FORMULAS.map((f) => f.group))];
  const q = state.frmQ.toLowerCase();
  const list = FORMULAS.filter((f) => (state.frmGroup === "All" || f.group === state.frmGroup) && (state.frmSheet === "all" || (state.frmSheet === "mem" ? !f.sheet : f.sheet)) && (!q || (f.name + f.when + f.why).toLowerCase().includes(q)));
  return `<div class="row" style="margin-bottom:10px"><input type="search" id="frmq" placeholder="Search formulas…" value="${esc(state.frmQ)}">
  ${["all", "mem", "sheet"].map((k) => `<span class="chip btn ${state.frmSheet === k ? "on" : ""}" data-frmsheet="${k}">${{ all: "All", mem: "Memorise (not on sheet)", sheet: "On sheet" }[k]}</span>`).join("")}</div>
  <div class="row" style="margin-bottom:12px">${groups.map((g) => `<span class="chip btn ${state.frmGroup === g ? "on" : ""}" data-frmgroup="${esc(g)}">${esc(g)}</span>`).join("")}</div>
  ${list.map((f) => frmCard(f, true)).join("")}`;
}
function newFrmDrill() {
  const bag = FORMULAS.flatMap((f) => Array(prog.frm[f.id] === "ok" ? 1 : 3).fill(f));
  state.frmDrill = { f: bag[Math.floor(Math.random() * bag.length)], show: false };
}
function frmDrill() {
  if (!state.frmDrill) newFrmDrill();
  const { f, show } = state.frmDrill;
  return `<div class="card"><p class="muted small">Write the formula from memory (paper), then reveal. For each: also say what each symbol is and why it works.</p>
  <h2>${esc(f.name)}</h2><p class="muted">${esc(f.when || "")}</p>
  ${show ? frmCard(f, false) + `<div class="row"><button class="b ok" data-mark="fdrill:${f.id}:ok">Got it</button><button class="b bad" data-mark="fdrill:${f.id}:again">Review</button></div>` : `<button class="b pri" data-frmshow>Reveal</button> <button class="b" data-frmskip>Skip</button>`}</div>`;
}

// ---------- PRACTICE ----------
function newProb() {
  const pool = PROBLEMS.filter((p) => state.probTopic === "All" || p.topic === state.probTopic);
  const p = pool[Math.floor(Math.random() * pool.length)];
  state.prob = { p, g: p.gen(), res: null, show: false };
}
function viewPractice(v) {
  if (!state.prob) newProb();
  const topics = ["All", ...new Set(PROBLEMS.map((p) => p.topic))];
  const { p, g, res, show } = state.prob;
  v.innerHTML = `<div class="row" style="margin-bottom:12px">${topics.map((t) => `<span class="chip btn ${state.probTopic === t ? "on" : ""}" data-probtopic="${t}">${t}</span>`).join("")}</div>
  <div class="card"><div class="row sp"><b>${esc(p.title)}</b><span class="score muted">${prog.prob.right}/${prog.prob.total}</span></div>
  <p>${g.q}</p>
  <p class="small muted">Practise like the exam: estimate by hand with round numbers, then enter your answer. Decimal comma accepted. Tolerance ±${Math.round(g.tol * 100)} %.</p>
  <div class="row"><input type="text" id="probans" class="ans" placeholder="answer" inputmode="decimal" ${res ? "disabled" : ""}> <span>${esc(g.unit)}</span>
  ${res ? "" : `<button class="b pri" data-probcheck>Check</button><button class="b" data-probshow>Show solution</button>`}</div>
  ${res ? `<div class="fb ${res.ok ? "ok" : "bad"}"><b>${res.ok ? "Correct" : "Not quite"}.</b> Answer ≈ ${f(g.ans, 4)} ${esc(g.unit)} (you: ${esc(res.val)})</div>` : ""}
  ${show || res ? `<h3>Solution</h3><ol>${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
  ${res || show ? `<button class="b pri" data-probnext>Next problem</button>` : ""}</div>`;
}

// ---------- NOTES ----------
function viewNotes(v) {
  v.innerHTML = NOTES.map((n) => `<div class="card"><h2>${esc(n.title)}</h2><ul>${n.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
  <div class="slides">${n.slides.map((s) => `<img src="${s}" alt="slide" data-zoom loading="lazy">`).join("")}</div></div>`).join("");
}

// ---------- TABLES ----------
function viewTables(v) {
  v.innerHTML = `<div class="card"><h2>Student's t-table (from Moodle)</h2>
  <p class="small muted">Degrees of freedom = n − 1. Use for 2 &lt; n &lt; 30. Above 30 samples use the normal λ: 1 → 68.3 %, 2 → 95.4 %, 3 → 99.7 %.</p>
  <div class="row"><label>n = <input type="text" id="tn" value="6" style="width:70px"></label><span id="tout" class="small"></span></div>
  <div style="overflow-x:auto"><table id="ttab"><tr><th>dof</th>${TTABLE.cols.map((c) => `<th>${c}</th>`).join("")}</tr>
  ${TTABLE.rows.map((r, i) => `<tr data-dof="${i + 1}"><td>${i + 1}</td>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div></div>
  <div class="card"><h2>Equation collection</h2><div class="pic"><img src="img/equations.png" alt="equations" data-zoom></div></div>
  <div class="card"><h2>Moist air example (chart + Excel)</h2><div class="pic"><img src="img/psychro_1.png" data-zoom alt=""></div><div class="pic" style="margin-top:8px"><img src="img/psychro_2.png" data-zoom alt=""></div></div>
  <div class="card"><h2>Venturi derivation (teacher's handout)</h2><div class="slides">${[1, 2, 3, 4].map((i) => `<img src="img/venturi_${i}.png" data-zoom alt="" loading="lazy">`).join("")}</div></div>`;
  updT();
}
function updT() {
  const el = $("#tn"); if (!el) return;
  const n = parseInt(el.value, 10), out = $("#tout");
  document.querySelectorAll("#ttab tr[data-dof]").forEach((r) => { r.style.background = ""; });
  if (n >= 2 && n <= 31) { const r = $(`#ttab tr[data-dof="${n - 1}"]`); r.style.background = "var(--warnbg)"; out.textContent = `dof = ${n - 1}: 95.0 % → ${TTABLE.rows[n - 2][1]}, 95.4 % → ${TTABLE.rows[n - 2][2]}`; }
  else out.textContent = n > 30 ? "n > 30: use λ (normal distribution)" : "n must be ≥ 2";
}

// ---------- events ----------
function mark(kind, id, val) {
  const map = kind === "frm" || kind === "fdrill" ? prog.frm : prog.dev;
  map[id] = val; save();
  if (kind === "drill") { state.drill = null; }
  if (kind === "fdrill") { state.frmDrill = null; }
  render();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab],[data-go],[data-devmode],[data-devgroup],[data-opendev],[data-closedev],[data-photoans],[data-photonext],[data-descans],[data-descnext],[data-drillshow],[data-drillskip],[data-mark],[data-frmmode],[data-frmgroup],[data-frmsheet],[data-frmshow],[data-frmskip],[data-probtopic],[data-probcheck],[data-probshow],[data-probnext],[data-zoom]");
  if (!t) { if (!$("#lightbox").hidden) $("#lightbox").hidden = true; return; }
  const d = t.dataset;
  if (d.zoom !== undefined) { $("#lightbox img").src = t.src; $("#lightbox").hidden = false; return; }
  if (d.tab) { state.tab = d.tab; }
  else if (d.go) { const [tab, mode] = d.go.split(":"); state.tab = tab; if (mode) { state.devMode = mode; state.openDev = mode === "browse" ? "pitot" : null; } }
  else if (d.devmode) { state.devMode = d.devmode; state.openDev = null; }
  else if (d.devgroup) state.devGroup = d.devgroup;
  else if (d.opendev) state.openDev = d.opendev;
  else if (t.hasAttribute("data-closedev")) state.openDev = null;
  else if (d.photoans) { const s = state.photo; if (s.ans) return; s.ans = d.photoans; prog.photo.total++; if (d.photoans === s.d.id) { prog.photo.right++; if (prog.photo.miss[s.d.id]) prog.photo.miss[s.d.id]--; } else prog.photo.miss[s.d.id] = (prog.photo.miss[s.d.id] || 0) + 1; save(); }
  else if (t.hasAttribute("data-photonext")) newPhotoQ();
  else if (d.descans) { const s = state.desc; if (s.ans) return; s.ans = d.descans; prog.desc.total++; if (d.descans === s.d.id) prog.desc.right++; save(); }
  else if (t.hasAttribute("data-descnext")) newDescQ();
  else if (t.hasAttribute("data-drillshow")) state.drill.show = true;
  else if (t.hasAttribute("data-drillskip")) newDrill();
  else if (d.mark) { const [k, id, val] = d.mark.split(":"); return mark(k, id, val); }
  else if (d.frmmode) state.frmMode = d.frmmode;
  else if (d.frmgroup) state.frmGroup = d.frmgroup;
  else if (d.frmsheet) state.frmSheet = d.frmsheet;
  else if (t.hasAttribute("data-frmshow")) state.frmDrill.show = true;
  else if (t.hasAttribute("data-frmskip")) newFrmDrill();
  else if (d.probtopic) { state.probTopic = d.probtopic; newProb(); }
  else if (t.hasAttribute("data-probcheck")) {
    const raw = $("#probans").value.trim(), val = parseFloat(raw.replace(",", ".")), g = state.prob.g;
    if (isNaN(val)) return;
    const ok = Math.abs(val - g.ans) <= g.tol * Math.abs(g.ans) + 1e-9;
    state.prob.res = { ok, val: raw }; prog.prob.total++; if (ok) prog.prob.right++; save();
  }
  else if (t.hasAttribute("data-probshow")) state.prob.show = true;
  else if (t.hasAttribute("data-probnext")) newProb();
  render();
  window.scrollTo({ top: 0 });
});
document.addEventListener("input", (e) => {
  if (e.target.id === "devq") { state.devQ = e.target.value; const pos = e.target.selectionStart; render(); const el = $("#devq"); el.focus(); el.setSelectionRange(pos, pos); }
  if (e.target.id === "frmq") { state.frmQ = e.target.value; const pos = e.target.selectionStart; render(); const el = $("#frmq"); el.focus(); el.setSelectionRange(pos, pos); }
  if (e.target.id === "tn") updT();
});
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "probans") { const b = $("[data-probcheck]"); if (b) b.click(); } if (e.key === "Escape") $("#lightbox").hidden = true; });

render();
