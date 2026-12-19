const $ = s => document.querySelector(s), uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KEY = "judgeApp.v1"; let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
S = S || { breeds: [], appts: [], train: [] };
let tab = "progress"; const today = new Date().toLocaleDateString("en-CA");
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const fd = s => s ? new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "none";
const bn = id => (S.breeds.find(b => b.id === id) || { name: "?" }).name;
const opt = (a, s) => a.map(([v, l]) => `<option value="${esc(v)}"${v === s ? " selected" : ""}>${esc(l)}</option>`).join("");
const base = RULES.versions[0], R = () => Logic.rulesOn(today);
const TIERS = [1, 2, 3, 4, 5, 6].map(n => ["" + n, "Tier " + n]).concat(Object.keys(base.variety).map(k => ["v:" + k, k + " (variety breed)"]));
const LEVELS = [1, 2, 3, 4, 5, 6].map(n => ["" + n, "Level " + n]);
const TYPES = Object.entries(base.types).map(([k, v]) => [k, v[0]]);
const K = [["steward", "Stewarding day"], ["cm", "Conformation & Movement seminar"], ["rdsj", "RDSJ seminar"], ["rdsj_exam", "RDSJ exam"], ["points", "Points of a Dog assessment"], ["ringq", "Ring stewarding quiz"], ["critq", "Critique writing quiz"], ["bad", "Breed Appreciation Day (breed)"], ["mce", "Multiple Choice Exam (breed)"], ["mentor", "Mentoring session (breed)"], ["obs", "Observation (breed)"], ["bsa", "Breed Specific Assessment (breed)"], ["eye", "Eye for a Dog"]];
const BK = ["bad", "mce", "mentor", "obs", "bsa"], kl = k => K.find(x => x[0] === k)[1];
const tl = k => (TYPES.find(x => x[0] === k) || [0, k])[1];
const go = t => { tab = t; render(); };
const del = (k, id) => { S[k] = S[k].filter(x => x.id !== id); save(); render(); };

function ring(n, req) {
  const N = 30, f = req ? Math.min(N, Math.round(N * n / req)) : 0; let d = "";
  for (let i = 0; i < N; i++) { const a = i / N * 6.283 - 1.5708; d += `<circle cx="${100 + 84 * Math.cos(a)}" cy="${100 + 84 * Math.sin(a)}" r="9" fill="${i < f ? "#ff5c70" : "#2a3252"}"/>`; }
  return `<svg viewBox="0 0 200 200" class="ring">${d}<circle cx="100" cy="100" r="62" fill="none" stroke="#7b9cff" stroke-width="3"/><text x="100" y="104" text-anchor="middle" class="big">${n}</text><text x="100" y="126" text-anchor="middle" class="sm">${req == null ? "requirement not set" : "of " + req + " dogs"}</text></svg>`;
}
const row = (l, ok, d = "") => `<div class="row ${ok ? "ok" : ""}"><span>${esc(l)}</span><b>${esc(d)} ${ok ? "✓" : ""}</b></div>`;

function vProgress() {
  const r = R(), W = Logic.warnings(S, today, bn); let h = "";
  if (Object.values(r.tiers).includes(null) || r.appointmentsRequired === null) h += `<div class="card warn"><p>Some requirements for today's rules are placeholders. Fill them in <code>rules.js</code>.</p></div>`;
  if (W.length) h += `<div class="card warn"><h2>Warnings</h2>${W.map(x => `<p>${esc(x)}</p>`).join("")}</div>`;
  const T = S.train, has = k => T.some(t => t.kind === k && t.outcome === "pass"), sd = T.filter(t => t.kind === "steward" && t.full).length;
  h += `<div class="card"><h2>Level 1 and stewarding</h2>${[["cm", "Conformation & Movement seminar"], ["rdsj", "RDSJ seminar"], ["rdsj_exam", "RDSJ exam"], ["points", "Points of a Dog assessment"], ["ringq", "Ring stewarding quiz"], ["critq", "Critique writing quiz"]].map(([k, l]) => row(l, has(k))).join("")}${row("Full-day stewarding", sd >= r.stewarding.total, sd + " / " + r.stewarding.total)}<p class="mut">${r.stewarding.perLevel ? `At least ${r.stewarding.perLevel} days at each of Levels 1, 2 and 3.` : ""}</p></div>`;
  for (const b of S.breeds) {
    const p = Logic.progress(b, S, today), ho = p.h, no = ho.rows.filter(x => x.st === "no");
    h += `<div class="card"><div class="top"><h2>${esc(b.name)}</h2><select onchange="setLevel('${b.id}',this.value)">${opt(LEVELS, "" + b.level)}</select></div>${ring(ho.counted, ho.req)}<p class="mut">Dogs judged that count as hands-on experience${ho.capped ? ` (capped awards limited to ${r.capPct}% of the requirement)` : ""}.</p>${p.rows.map(x => row(x.l, x.ok, x.d)).join("")}${no.length ? `<details><summary>${no.length} not counted</summary>${no.map(x => `<p>${fd(x.a.date)} ${esc(x.a.show)}: ${esc(x.why)}</p>`).join("")}</details>` : ""}<button class="ghost" onclick="if(confirm('Delete this breed?'))del('breeds','${b.id}')">Delete breed</button></div>`;
  }
  return h + `<div class="card"><h2>Add a breed</h2><label>Breed<input id="bn" placeholder="e.g. Whippet"></label><label>Tier (see the RKC list)<select id="bt">${opt(TIERS)}</select></label><label>Your level in this breed<select id="bl">${opt(LEVELS, "1")}</select></label><button class="go" onclick="addBreed()">Add breed</button></div>`;
}
function setLevel(id, v) { S.breeds.find(b => b.id === id).level = v; save(); render(); }
function addBreed() { const n = $("#bn").value.trim(); if (!n) return $("#bn").focus(); S.breeds.push({ id: uid(), name: n, tier: $("#bt").value, level: $("#bl").value }); save(); render(); }

const brRow = br => `<div class="br"><select class="bi">${opt(br)}</select><input class="bd" type="number" min="0" placeholder="Dogs present"><input class="bc" placeholder="Classes judged"><select class="bs">${opt([["Both", "Dogs & bitches"], ["Dogs", "Dogs"], ["Bitches", "Bitches"]])}</select></div>`;
const addRow = () => $("#brs").insertAdjacentHTML("beforeend", brRow(S.breeds.map(b => [b.id, b.name])));
function vAppts() {
  if (!S.breeds.length) return `<div class="card"><p>Add a breed on the Progress tab first.</p></div>`;
  const list = [...S.appts].sort((a, b) => a.date < b.date ? 1 : -1).map(a => `<div class="item"><div><b>${esc(a.show)}</b><small>${fd(a.date)}, ${esc(a.society)}</small><small>${esc(tl(a.type))}</small><small>${a.breeds.map(e => `${esc(bn(e.breedId))}: ${e.dogs} dogs${e.classes ? ", " + esc(e.classes) : ""}`).join("; ")}</small><small>${a.confirmed ? "Confirmed " + fd(a.confirmed) : "Not confirmed"}; critique ${{ yes: "submitted", no: "outstanding", na: "not required" }[a.critique]}</small></div><button class="ghost" onclick="del('appts','${a.id}')">Delete</button></div>`).join("");
  return `<div class="card"><h2>Add an appointment</h2><label>Show date<input type="date" id="ad"></label><label>Society<input id="as"></label><label>Show name<input id="an"></label><label>Show type<select id="at">${opt(TYPES)}</select></label><label>Breeds judged</label><div id="brs">${brRow(S.breeds.map(b => [b.id, b.name]))}</div><button class="ghost" onclick="addRow()">Add another breed</button><label>Invitation received<input type="date" id="ai"></label><label>Your acceptance<input type="date" id="aa"></label><label>Society's confirmation<input type="date" id="ac"></label><label>Critique submitted<select id="ak">${opt([["na", "Not required"], ["yes", "Yes"], ["no", "Not yet"]])}</select></label><button class="go" onclick="saveAppt()">Save appointment</button></div><div class="card"><h2>Appointments</h2>${list || '<p class="mut">None yet.</p>'}</div>`;
}
function saveAppt() {
  const g = i => $("#" + i).value, date = g("ad"); if (!date || !g("an").trim()) return $(date ? "#an" : "#ad").focus();
  const breeds = [...document.querySelectorAll(".br")].map(r => ({ breedId: r.querySelector(".bi").value, dogs: +r.querySelector(".bd").value || 0, classes: r.querySelector(".bc").value.trim(), sex: r.querySelector(".bs").value }));
  S.appts.push({ id: uid(), date, society: g("as").trim(), show: g("an").trim(), type: g("at"), breeds, invited: g("ai"), accepted: g("aa"), confirmed: g("ac"), critique: g("ak") }); save(); render();
}

function vTrain() {
  const list = [...S.train].sort((a, b) => a.date < b.date ? 1 : -1).map(t => `<div class="item"><div><b>${esc(kl(t.kind))}</b><small>${fd(t.date)}${t.breedId ? ", " + esc(bn(t.breedId)) : ""}${t.kind === "steward" ? (t.full ? ", full day" : ", part day") : ", " + (t.outcome === "pass" ? "passed / ready" : "not yet")}</small>${t.note ? `<small>${esc(t.note)}</small>` : ""}</div><button class="ghost" onclick="del('train','${t.id}')">Delete</button></div>`).join("");
  return `<div class="card"><h2>Add training</h2><label>Date<input type="date" id="td"></label><label>What<select id="tk">${opt(K)}</select></label><label>Breed (for items marked breed)<select id="tb">${opt([["", "Not breed-specific"]].concat(S.breeds.map(b => [b.id, b.name])))}</select></label><label>Outcome<select id="to">${opt([["pass", "Passed / ready"], ["more", "Not yet / needs more"]])}</select></label><label><input type="checkbox" id="tf" style="width:auto"> Stewarding: full day, start to end of judging</label><label>Note<input id="tn"></label><button class="go" onclick="saveTrain()">Save training</button></div><div class="card"><h2>Training record</h2>${list || '<p class="mut">None yet.</p>'}</div>`;
}
function saveTrain() {
  const g = i => $("#" + i).value, k = g("tk"); if (!g("td")) return $("#td").focus(); if (BK.includes(k) && !g("tb")) return $("#tb").focus();
  S.train.push({ id: uid(), date: g("td"), kind: k, breedId: g("tb"), outcome: g("to"), full: $("#tf").checked, note: g("tn").trim() }); save(); render();
}

function exportText() {
  const L = [`Judging record, ${fd(today)}`, "", "BREEDS"];
  S.breeds.forEach(b => { const h = Logic.handsOn(b, S.appts, today); L.push(`${b.name}: Level ${b.level}, ${h.counted} / ${h.req ?? "?"} dogs counted`); });
  L.push("", "APPOINTMENTS");
  [...S.appts].sort((a, b) => a.date < b.date ? -1 : 1).forEach(a => L.push(`${fd(a.date)} - ${a.society} - ${a.show} - ${tl(a.type)} - ${a.breeds.map(e => `${bn(e.breedId)} (${e.dogs} dogs${e.classes ? ", " + e.classes : ""})`).join("; ")} - invited ${fd(a.invited)}, accepted ${fd(a.accepted)}, confirmed ${fd(a.confirmed)} - critique ${a.critique}`));
  L.push("", "TRAINING");
  [...S.train].sort((a, b) => a.date < b.date ? -1 : 1).forEach(t => L.push(`${fd(t.date)} - ${kl(t.kind)}${t.breedId ? " - " + bn(t.breedId) : ""} - ${t.kind === "steward" ? (t.full ? "full day" : "part day") : t.outcome}${t.note ? " - " + t.note : ""}`));
  return L.join("\n") + "\n\n" + RULES.note;
}
const vExport = () => `<div class="card"><h2>For your Breed Education Coordinator</h2><p class="mut">Copy this list, or download a backup file you can restore on another device.</p><textarea id="ex" readonly>${esc(exportText())}</textarea><button class="ghost" onclick="$('#ex').select();document.execCommand('copy')">Copy list</button> <button class="ghost" onclick="dl()">Download backup</button><label>Restore a backup<input type="file" accept=".json" onchange="imp(this.files[0])"></label></div>`;
function dl() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" })); a.download = "judging-record.json"; a.click(); }
function imp(f) { if (!f) return; const r = new FileReader(); r.onload = () => { try { const x = JSON.parse(r.result); if (x.breeds && x.appts && x.train) { S = x; save(); render(); } } catch (e) {} }; r.readAsText(f); }

function render() {
  $("#app").innerHTML = { progress: vProgress, appts: vAppts, train: vTrain, export: vExport }[tab]();
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  $("#foot").innerHTML = `${esc(RULES.note)} <a style="color:#7b9cff" href="${RULES.sourceUrl}">RKC judging page</a>`;
}
render();
