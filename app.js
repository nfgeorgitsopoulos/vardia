// Βιβλίο Βάρδιας — εφαρμογή τεστ. Κώδικας: MIT. Νικόλαος Γεωργιτσόπουλος.
(function () {
  const SKILLS = window.SKILLS;
  const PER = 5, MAXS = PER * 3, NS = SKILLS.length, TOTAL_ITEMS = NS * PER, MAXT = NS * MAXS;
  const SPEC = { M: "Φύλακας Μουσείων και Αρχαιολογικών Χώρων", S: "Στέλεχος Ασφάλειας Προσώπων και Υποδομών" };
  const BAND = ["Αναπτυξιακή ανάγκη", "Επαρκές", "Ισχυρό"];
  const KEY = "vardia-state-v2";
  const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
  const qp = new URLSearchParams(location.search);
  const EMAIL = EMAIL_RE.test(qp.get("to") || "") ? qp.get("to") : "";
  const img = k => "img/" + k.toLowerCase() + ".jpg";

  const view = document.getElementById("view"), meta = document.getElementById("meta"), strip = document.getElementById("strip");
  let st = load() || fresh();

  function fresh() { return { phase: "intro", name: "", saek: "", spec: "", s: 0, i: 0, scores: SKILLS.map(() => Array(PER).fill(null)), started: null, ended: null }; }
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && v.scores && v.scores.length === NS ? v : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  const band = n => n <= 6 ? 0 : (n <= 11 ? 1 : 2);
  const tband = n => n <= 97 ? 0 : (n <= 167 ? 1 : 2);
  const skillScore = k => st.scores[k].reduce((a, b) => a + (b || 0), 0);
  const unclear = k => st.scores[k].includes(3) && st.scores[k].includes(0);
  const doneCount = () => st.scores.flat().filter(v => v !== null).length;
  const items = k => SKILLS[k][st.spec || "M"];

  function renderStrip() {
    const cur = (st.phase === "q" || st.phase === "cons") ? st.s * PER + st.i : -1;
    let k = 0, html = "";
    SKILLS.forEach((_, si) => {
      html += '<div class="ep">';
      for (let ii = 0; ii < PER; ii++) { const done = st.scores[si][ii] !== null; html += '<i class="' + (done ? "done" : (k === cur ? "now" : "")) + '"></i>'; k++; }
      html += "</div>";
    });
    strip.innerHTML = html;
    const d = doneCount();
    meta.textContent = st.phase === "result" ? "Ολοκληρώθηκε · " + TOTAL_ITEMS + "/" + TOTAL_ITEMS
      : st.phase === "intro" ? TOTAL_ITEMS + " περιστατικά · " + NS + " ημέρες"
      : "Ημέρα " + (st.s + 1) + "/" + NS + " · περιστατικό " + Math.min(d + 1, TOTAL_ITEMS) + "/" + TOTAL_ITEMS;
  }
  function show(html) { view.innerHTML = html; renderStrip(); view.querySelector("[data-focus]")?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }

  function intro() {
    show(`<img class="hero" src="${img("END")}" alt="Σήμα φύλαξης με ασπίδα">
    <div class="pad">
      <div class="eyebrow">Τεστ δεξιοτήτων · Φύλαξη & ασφάλεια</div>
      <h1>Η πρώτη σου σεζόν</h1>
      <p>Θα ζήσεις ${NS} ημέρες βάρδιας ως νέος φύλακας ή στέλεχος ασφαλείας, με ${PER} περιστατικά κάθε μέρα. Σε κάθε περιστατικό διάλεξε αυτό που θα έκανες στην πραγματικότητα, όχι αυτό που «πρέπει» να απαντήσεις.</p>
      <p class="lead">Δεν υπάρχει επιστροφή στις προηγούμενες απαντήσεις και κάποιες επιλογές έχουν συνέπειες που θα δεις αμέσως. Διάρκεια: περίπου 85 λεπτά. Αν κλείσεις τη σελίδα, συνεχίζεις από την ίδια συσκευή.</p>
      <div class="field"><label for="nm">Ονοματεπώνυμο *</label>
        <input type="text" id="nm" autocomplete="name" maxlength="80" value="${esc(st.name)}"></div>
      <div class="field"><label for="sk">ΣΑΕΚ (σχολή και πόλη) *</label>
        <input type="text" id="sk" autocomplete="off" maxlength="80" value="${esc(st.saek)}" placeholder="π.χ. ΣΑΕΚ Αιγάλεω"></div>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel" style="margin-bottom:6px">Ειδικότητα *</legend>
        <div class="choices">
          <label class="choice"><input type="radio" name="spec" id="spM" value="M" ${st.spec === "M" ? "checked" : ""}><span>Φύλακας Μουσείων και Αρχαιολογικών Χώρων<small>Μουσεία, αρχαιολογικοί χώροι, εκθέσεις</small></span></label>
          <label class="choice"><input type="radio" name="spec" id="spS" value="S" ${st.spec === "S" ? "checked" : ""}><span>Στέλεχος Ασφάλειας Προσώπων και Υποδομών<small>Εμπορικά, γραφεία, εκδηλώσεις, συνοδείες</small></span></label>
        </div>
      </fieldset>
      <p class="err" id="er" hidden></p>
      <div class="row"><button class="btn" id="go" data-focus>Ξεκίνα τη βάρδια</button></div>
      <p class="note">Πώς βαθμολογείται το τεστ: δες τη <a href="#methodologia">Μεθοδολογία</a>.</p>
    </div>`);
    document.getElementById("go").onclick = () => {
      const nm = document.getElementById("nm").value.trim(), sk = document.getElementById("sk").value.trim();
      const sp = (view.querySelector('input[name="spec"]:checked') || {}).value || "";
      const miss = []; if (!nm) miss.push("ονοματεπώνυμο"); if (!sk) miss.push("ΣΑΕΚ"); if (!sp) miss.push("ειδικότητα");
      if (miss.length) { const er = document.getElementById("er"); er.textContent = "Συμπλήρωσε: " + miss.join(", ") + "."; er.hidden = false; return; }
      st.name = nm; st.saek = sk; st.spec = sp; st.started = Date.now(); st.phase = "ep";
      save(); render();
    };
  }

  function confirmReset() {
    document.getElementById("cf").innerHTML = `<div class="confirm"><p>Θα σβηστούν οι απαντήσεις αυτής της συσκευής. Συνέχεια;</p>
      <div class="row"><button class="btn" id="yes">Ναι, από την αρχή</button><button class="btn ghost" id="no">Άκυρο</button></div></div>`;
    document.getElementById("yes").onclick = () => { st = fresh(); save(); render(); };
    document.getElementById("no").onclick = () => { document.getElementById("cf").innerHTML = ""; };
  }

  function episode() {
    const s = SKILLS[st.s];
    show(`<img class="hero" src="${img(s.img)}" alt="Εικονογράφηση της ημέρας ${s.num}: «${esc(s.ep)}»">
    <div class="pad">
      <div class="eyebrow">Ημέρα ${s.num} από ${NS}</div>
      <h2>${esc(s.ep)}</h2>
      <p class="lead">${PER} περιστατικά σε αυτή τη βάρδια. Διάλεξε αυτό που θα έκανες στην πραγματικότητα.</p>
      <div class="row"><button class="btn" id="go" data-focus>Ξεκίνα την ημέρα</button><button class="btn ghost" id="restart">Νέα προσπάθεια</button></div>
      <div id="cf"></div>
    </div>`);
    document.getElementById("go").onclick = () => { st.phase = "q"; save(); render(); };
    document.getElementById("restart").onclick = confirmReset;
  }

  function question() {
    const s = SKILLS[st.s], it = items(st.s)[st.i], L = ["Α", "Β", "Γ", "Δ"];
    show(`<div class="pad">
      <div class="stamp"><span class="t">Ημέρα ${s.num} · ${it.time}</span><span class="l">${esc(it.loc)}</span><span class="c">Περ. ${String(st.s * PER + st.i + 1).padStart(2, "0")}</span></div>
      <h2>${esc(it.title)}</h2>
      <p>${esc(it.text)}</p>
      <p class="ask">Τι κάνεις;</p>
      <div class="opts" role="group" aria-label="Επιλογές">
        ${it.opts.map((o, k) => `<button class="opt" data-k="${k}" ${k === 0 ? "data-focus" : ""}><b>${L[k]}</b><span>${esc(o[0])}</span></button>`).join("")}
      </div>
    </div>`);
    view.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const sc = it.opts[+b.dataset.k][1];
      st.scores[st.s][st.i] = sc;
      st.phase = sc <= 1 ? "cons" : next();
      save(); render();
    });
  }
  function next() {
    if (st.i < PER - 1) { st.i++; return "q"; }
    if (st.s < NS - 1) { st.s++; st.i = 0; return "ep"; }
    st.ended = Date.now(); return "result";
  }
  function consequence() {
    const it = items(st.s)[st.i];
    show(`<div class="pad">
      <div class="cons"><div class="eyebrow">Τι συνέβη στη συνέχεια</div><p>${esc(it.cons)}</p></div>
      <div class="row"><button class="btn" id="go" data-focus>Συνέχισε</button></div>
    </div>`);
    document.getElementById("go").onclick = () => { st.phase = next(); save(); render(); };
  }

  function consistency() {
    const u = SKILLS.filter((_, k) => unclear(k)).length;
    return { u, label: u <= 1 ? "Υψηλή" : (u <= 3 ? "Μέτρια" : "Χαμηλή"), cls: u <= 1 ? "b2" : (u <= 3 ? "b1" : "b0") };
  }
  function summaryText() {
    const tot = SKILLS.reduce((a, _, k) => a + skillScore(k), 0), c = consistency();
    const lines = ["ΒΙΒΛΙΟ ΒΑΡΔΙΑΣ – ΑΠΟΤΕΛΕΣΜΑΤΑ SOFT SKILLS",
      "Ονοματεπώνυμο: " + st.name, "ΣΑΕΚ: " + st.saek, "Ειδικότητα: " + SPEC[st.spec],
      "Ημερομηνία: " + new Date(st.ended || Date.now()).toLocaleDateString("el-GR"),
      "Σύνολο: " + tot + "/" + MAXT + " – " + BAND[tband(tot)],
      "Συνέπεια απαντήσεων: " + c.label + " (" + c.u + " ασαφείς δεξιότητες)", ""];
    SKILLS.forEach((s, k) => { const n = skillScore(k); lines.push(s.gr + ": " + n + "/" + MAXS + " – " + BAND[band(n)] + (unclear(k) ? " (ασαφές)" : "") + " [" + st.scores[k].join(",") + "]"); });
    return lines.join("\n");
  }

  function result() {
    const rows = SKILLS.map((s, k) => ({ s, k, n: skillScore(k) }));
    const tot = rows.reduce((a, r) => a + r.n, 0), tb = tband(tot), c = consistency();
    const sorted = [...rows].sort((a, b) => b.n - a.n), top = sorted.slice(0, 3), low = sorted.slice(-3).reverse();
    const mins = st.started && st.ended ? Math.max(1, Math.round((st.ended - st.started) / 60000)) : null;
    const txt = summaryText();
    const mail = EMAIL ? "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Βιβλίο Βάρδιας – " + st.name + " – " + st.saek) + "&body=" + encodeURIComponent(txt) : "";
    show(`<div class="pad">
      <div class="eyebrow">Τέλος σεζόν · ${esc(st.name)} · ${esc(st.saek)}</div>
      <h1>Το προφίλ σου</h1>
      <p class="note">${esc(SPEC[st.spec])}</p>
      <div class="total">
        <div class="big">${tot}<small> / ${MAXT}</small></div>
        <div><span class="pill b${tb}">${BAND[tb]}</span> <span class="pill ${c.cls}">Συνέπεια: ${c.label}</span>
          <p class="note" style="margin-top:6px">${TOTAL_ITEMS} περιστατικά${mins ? " · " + mins + " λεπτά" : ""}. Κάθε δεξιότητα βαθμολογείται 0–${MAXS}.</p></div>
      </div>
      ${c.u >= 4 ? `<p class="flag">Οι απαντήσεις σου σε ${c.u} δεξιότητες ήταν πολύ ανομοιόμορφες (άλλοτε η καλύτερη, άλλοτε η χειρότερη επιλογή). Καλό είναι να συζητηθούν με τον εκπαιδευτή.</p>` : ""}
      <div class="two">
        <div><h3>Δυνατά σημεία</h3><ul>${top.map(r => `<li>${esc(r.s.gr)} · ${r.n}/${MAXS}</li>`).join("")}</ul></div>
        <div><h3>Για ανάπτυξη</h3><ul>${low.map(r => `<li>${esc(r.s.gr)} · ${r.n}/${MAXS}</li>`).join("")}</ul></div>
      </div>
      <div class="sendbox">
        <h3>Αποστολή στον εκπαιδευτή</h3>
        ${EMAIL ? `<p class="note">Πάτησε «Αποστολή με email». Αν δεν ανοίξει το πρόγραμμα email ή το μήνυμα εμφανιστεί κομμένο, πάτησε «Αντιγραφή αποτελεσμάτων» και στείλε το κείμενο στη διεύθυνση:</p>
          <span class="addr">${esc(EMAIL)}</span>`
        : `<p class="note">Πάτησε «Αντιγραφή αποτελεσμάτων» και στείλε το κείμενο στον εκπαιδευτή σου, με τον τρόπο που σου έχει πει.</p>`}
        <div class="row">
          ${EMAIL ? `<a class="btn" id="mail" href="${esc(mail)}" data-focus>Αποστολή με email</a>` : ""}
          <button class="btn ${EMAIL ? "ghost" : ""}" id="copy" ${EMAIL ? "" : "data-focus"}>Αντιγραφή αποτελεσμάτων</button>
        </div>
        <textarea id="sumtxt" readonly hidden></textarea>
        <p class="note" id="copymsg" role="status"></p>
      </div>
    </div>
    <div class="pad" style="border-top:1px solid var(--line)">
      <div class="ledger">
      ${rows.map(r => { const b = band(r.n), u = unclear(r.k); return `<div class="lrow">
        <div class="lname">${esc(r.s.gr)}<small>${esc(r.s.en)}</small></div>
        <div class="lscore">${u ? '<span class="pill bx">Ασαφές</span>' : ""}<span class="pill b${b}">${BAND[b]}</span><span>${r.n}/${MAXS}</span></div>
        <div class="segs b${b}" role="img" aria-label="${r.n} από ${MAXS}">${Array.from({ length: MAXS }, (_, i) => `<i class="${i < r.n ? "on" : ""}"></i>`).join("")}</div>
        <p class="lfb">${esc(r.s.bands[b])}</p>
        ${u ? '<p class="flag">Ασαφές αποτέλεσμα: σε αυτή τη δεξιότητα διάλεξες και την καλύτερη και τη χειρότερη επιλογή σε διαφορετικά περιστατικά.</p>' : ""}
        </div>`; }).join("")}
      </div>
      <p class="note">Κλίμακα ανά δεξιότητα: 0–6 αναπτυξιακή ανάγκη · 7–11 επαρκές · 12–15 ισχυρό. Το τεστ δίνει ένδειξη για συζήτηση και ανάπτυξη· δεν είναι μοναδικό κριτήριο αξιολόγησης.</p>
      <div class="row"><button class="btn ghost" id="again">Νέα προσπάθεια</button></div>
      <div id="cf"></div>
    </div>`);
    document.getElementById("copy").onclick = () => {
      const msg = document.getElementById("copymsg");
      const fallback = () => { const ta = document.getElementById("sumtxt"); ta.value = txt; ta.hidden = false; ta.focus(); ta.select();
        msg.textContent = "Επίλεξε και αντίγραψε το κείμενο."; };
      try { navigator.clipboard.writeText(txt).then(() => { msg.textContent = "Αντιγράφηκε." + (EMAIL ? " Επικόλλησέ το σε νέο email προς " + EMAIL + "." : ""); }, fallback); } catch (e) { fallback(); }
    };
    document.getElementById("again").onclick = confirmReset;
  }

  function render() { ({ intro, ep: episode, q: question, cons: consequence, result })[st.phase](); }

  // Methodology table
  document.querySelector("#skills-table tbody").innerHTML = SKILLS.map(s =>
    `<tr><td class="num">${s.num}</td><td><strong>${esc(s.gr)}</strong><br><span class="note">${esc(s.en)}</span></td><td>${esc(s.def)}</td></tr>`).join("");

  // Teacher link builder
  const form = document.getElementById("linkform");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const v = document.getElementById("tmail").value.trim(), ok = EMAIL_RE.test(v);
    document.getElementById("tmail-err").hidden = ok;
    document.getElementById("linkres").hidden = !ok;
    if (!ok) return;
    const u = new URL(location.href); u.search = "?to=" + encodeURIComponent(v); u.hash = "";
    document.getElementById("linkval").textContent = u.toString();
    document.getElementById("linkmsg").textContent = "";
  });
  document.getElementById("linkcopy").onclick = () => {
    const t = document.getElementById("linkval").textContent, m = document.getElementById("linkmsg");
    try { navigator.clipboard.writeText(t).then(() => { m.textContent = "Αντιγράφηκε."; }, () => { m.textContent = "Επίλεξε το link και αντίγραψέ το."; }); }
    catch (e) { m.textContent = "Επίλεξε το link και αντίγραψέ το."; }
  };

  // Simple hash routing between test and documentation pages
  const sections = { test: "test-view", methodologia: "methodologia", odigos: "odigos" };
  function route() {
    const r = sections[location.hash.slice(1)] ? location.hash.slice(1) : "test";
    Object.entries(sections).forEach(([k, id]) => { document.getElementById(id).hidden = k !== r; });
    document.querySelectorAll(".nav a").forEach(a => {
      if (a.dataset.route === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (r === "test") render(); else window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", route);
  route();
})();
