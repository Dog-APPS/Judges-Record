/* Pure logic, no browser code, so it can be reused in a native app. */
const Logic = (() => {
  const D = s => new Date(s + "T00:00:00");
  const addM = (s, m) => { const d = D(s); d.setMonth(d.getMonth() + m); return d.toLocaleDateString("en-CA"); };
  function rulesOn(date, R = RULES) {
    const o = {};
    for (const v of R.versions) { if (v.from > date) break;
      for (const k in v) { if (k === "from") continue; const x = v[k];
        o[k] = x && typeof x === "object" && !Array.isArray(x) ? { ...o[k], ...x } : x; } }
    return o;
  }
  const need = (b, r) => b.tier[0] === "v" ? r.variety[b.tier.slice(2)] : r.tiers[b.tier];
  const byDate = A => [...A].sort((x, y) => x.date < y.date ? -1 : 1);

  function handsOn(b, A, today) {
    const r = rulesOn(today), req = need(b, r), rows = []; let n = 0, cs = 0, mock = false;
    for (const a of byDate(A)) for (const e of a.breeds) if (e.breedId === b.id) {
      const t = rulesOn(a.date).types[a.type] || ["Unknown show type", "no"], d = +e.dogs || 0;
      let st = t[1], why = "", c = d;
      if (st === "cc") { st = "no"; why = "CC appointment, not hands-on experience"; }
      else if (st === "no") why = "Doesn't count: " + t[0];
      else if (!d) { st = "no"; why = "No dogs recorded as present"; }
      else if (d === 1) { if (rulesOn(a.date).capPct) st = "cap"; else { st = "no"; why = "Only one dog of the breed present"; } }
      if (st !== "no" && t[2] === "oneoff") { if (mock) { st = "no"; why = "Only one mock class or assessment counts"; } else { mock = true; c = Math.min(d, 5); } }
      if (st === "y") n += c; else if (st === "cap") cs += c;
      rows.push({ a, e, st, why, c });
    }
    const lim = r.capPct && req != null ? Math.floor(req * r.capPct / 100) : Infinity;
    return { req, counted: n + Math.min(cs, lim), capped: cs > lim, rows };
  }

  // Next-level checklist for one breed (b.level = level the judge holds in that breed).
  function progress(b, S, today) {
    const r = rulesOn(today), h = handsOn(b, S.appts, today), T = S.train.filter(t => t.breedId === b.id), rows = [], L = +b.level;
    const row = (l, ok, d = "") => rows.push({ l, ok, d });
    if (L < 2) { row("Breed Appreciation Day", T.some(t => t.kind === "bad")); row("Multiple Choice Exam", T.some(t => t.kind === "mce" && t.outcome === "pass")); }
    if (L === 2) {
      const m = T.filter(t => t.kind === "mentor"), rd = m.filter(t => t.outcome === "pass").length, ob = T.filter(t => t.kind === "obs" && t.outcome === "pass").length;
      row("Mentoring route met", r.mentoring.routes.some(x => m.length >= x.sessions && rd >= x.ready && ob >= x.obs), `${m.length} sessions, ${rd} ready, ${ob} observed`);
      row("Hands-on experience", h.req != null && h.counted >= h.req, h.req == null ? "placeholder in rules.js" : `${h.counted} / ${h.req}`);
      if (r.appointmentsRequired !== undefined) {
        const n = S.appts.filter(a => ["champ_nocc", "open", "special", "limited"].includes(a.type) && a.breeds.some(e => e.breedId === b.id)).length;
        row("Judging appointments", r.appointmentsRequired != null && n >= r.appointmentsRequired, `${n} / ${r.appointmentsRequired ?? "placeholder in rules.js"}`);
      }
    }
    if (L === 3) { row("Breed Specific Assessment", T.some(t => t.kind === "bsa" && t.outcome === "pass")); row("Eye for a Dog (4th and later CC breeds)", S.train.some(t => t.kind === "eye" && t.outcome === "pass"), "if this is your 4th+ CC breed"); }
    return { h, rows };
  }

  function warnings(S, today, bn) {
    const w = [], A = byDate(S.appts), cc = A.filter(a => a.type === "champ_cc");
    cc.forEach((a, i) => cc.slice(0, i).forEach(p => a.breeds.forEach(e => p.breeds.forEach(f => {
      if (e.breedId === f.breedId && (e.sex === "Both" || f.sex === "Both" || e.sex === f.sex)) {
        const m = rulesOn(a.date).gaps.ccMonths;
        if (a.date < addM(p.date, m)) w.push(`CC gap: ${bn(e.breedId)} on ${a.date} is less than ${m} months after ${p.date} (${p.show}).`);
      } }))));
    for (const a of A) {
      if (a.invited && a.accepted && a.accepted < a.invited) w.push(`${a.show}: acceptance is dated before the invitation.`);
      if (a.accepted && a.confirmed && a.confirmed < a.accepted) w.push(`${a.show}: confirmation is dated before the acceptance.`);
      if (a.date > today && !a.confirmed) w.push(`${a.show}: no written confirmation yet, so don't announce it.`);
      if (a.date <= today && a.critique === "no") w.push(`${a.show}: critique not yet submitted.`);
    }
    const rs = S.train.find(t => t.kind === "rdsj"), ex = S.train.find(t => t.kind === "rdsj_exam");
    if (ex && (!rs || ex.date < rs.date)) w.push("RDSJ exam is only valid after the RDSJ seminar.");
    return w;
  }
  return { rulesOn, need, handsOn, progress, warnings, addM };
})();
if (typeof module !== "undefined") module.exports = Logic;
