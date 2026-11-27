/* =========================================================
   SkillBridge HR — interactions (prototype, sample data)
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  }

  /* ---------- Shared state ---------- */
  const state = {
    excelVerified: false,
    gigHours: 6,
    gigCap: 32,
    applied: new Set(),
    mentor: "Carla Mendoza"
  };

  /* ---------- Mobile menu (hamburger, ≤ 900px) ---------- */
  const menuBtn = $("#menu-btn");
  const scrim = $("#scrim");
  const mobileMQ = window.matchMedia("(max-width: 900px)");

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    scrim.hidden = !open;
    if (open) { const first = $(".tab.is-active") || $(".tab"); first.focus(); }
  }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  scrim.addEventListener("click", () => setMenu(false));
  $$(".tab").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
  });
  mobileMQ.addEventListener("change", e => { if (!e.matches) setMenu(false); });

  /* ---------- Routing ---------- */
  const VIEWS = ["marketplace", "match", "passport", "mentorship", "dashboard"];
  const USERS = {
    employee: { name: "Ana Reyes", role: "Support Agent · Tech Support", initials: "AR" },
    hr: { name: "Maria Cruz", role: "HR Manager", initials: "MC" }
  };

  function show(view) {
    if (!VIEWS.includes(view)) view = "marketplace";
    $$(".view").forEach(v => v.classList.toggle("is-active", v.dataset.view === view));
    const navKey = view === "match" ? "marketplace" : view;
    $$(".tab").forEach(a => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    const isHR = view === "dashboard";
    document.body.classList.toggle("is-hr", isHR);
    $("#hr-badge").hidden = !isHR;
    const u = isHR ? USERS.hr : USERS.employee;
    $("#who-name").textContent = u.name;
    $("#who-role").textContent = u.role;
    $("#who-avatar").textContent = u.initials;

    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));

  /* =========================================================
     Match score (QA Analyst)
     score = min(yours / required, 1) × verification multiplier
     points = score × weight
     ========================================================= */
  function qaSkills() {
    return [
      { name: "Quality auditing", note: "Must-have · min. level 2", weight: 30, req: 3, yours: 2, ver: "verified" },
      { name: "Process documentation", note: "Must-have · min. level 1", weight: 20, req: 2, yours: 2, ver: "verified" },
      { name: "Excel and data reporting", note: "", weight: 20, req: 3, yours: 3, ver: state.excelVerified ? "verified" : "self" },
      { name: "Communication", note: "", weight: 15, req: 3, yours: 4, ver: "verified" },
      { name: "Six Sigma Green Belt", note: "Nice-to-have", weight: 15, req: 1, yours: 0, ver: "none" }
    ];
  }
  const MULT = { verified: 1, self: 0.8, none: 1 };

  function scoreRow(s) {
    const score = Math.min(s.yours / s.req, 1) * MULT[s.ver];
    return { ...s, score, points: score * s.weight };
  }
  function qaTotal() {
    return qaSkills().map(scoreRow).reduce((t, s) => t + s.points, 0);
  }

  function verChip(ver) {
    if (ver === "verified") return '<span class="chip chip--solid">Verified</span>';
    if (ver === "self") return '<span class="chip chip--outline">Self-declared ×0.8</span>';
    return '<span class="muted">None</span>';
  }

  function renderMatch() {
    const rows = qaSkills().map(scoreRow);
    $("#score-rows").innerHTML = rows.map(r => `
      <tr>
        <th scope="row"><b>${r.name}</b>${r.note ? `<small>${r.note}</small>` : ""}</th>
        <td data-label="Weight">${r.weight}</td>
        <td data-label="Required">${r.req}</td>
        <td data-label="Yours">${r.yours}</td>
        <td data-label="Verification">${verChip(r.ver)}</td>
        <td data-label="Score">${r.score.toFixed(2)}</td>
        <td data-label="Points"><b>${r.points.toFixed(1)}</b></td>
      </tr>`).join("");

    const total = qaTotal();
    const rounded = Math.round(total);
    $("#score-total").textContent = total.toFixed(1);
    ["#match-score", "#hero-score", "#elig-score"].forEach(id => { $(id).textContent = rounded; });
    $(".ring").setAttribute("aria-label", `${rounded} percent match`);
    $(".ring").style.setProperty("--pct", rounded);

    const btn = $("#skills-check");
    if (state.excelVerified) {
      btn.textContent = "Verified";
      btn.disabled = true;
      $("#hero-note").textContent = "Both must-have skills met: Quality auditing and Process documentation. Excel verified. Earn Six Sigma Green Belt to add 15 points.";
      $("#path-excel").textContent = "Excel: verified";
    }
  }

  /* =========================================================
     Marketplace
     ========================================================= */
  const OPPS = [
    { id: "pres", type: "gig", title: "Design a client presentation", meta: "Marketing · 2 days · ~16 hrs", hrs: 16, pct: 88,
      desc: "Uses your PowerPoint and storytelling skills. Counts toward your gig hours.", action: "apply" },
    { id: "jp", type: "gig", title: "Translate one document to Japanese", meta: "Client Services · 1 day · ~6 hrs", hrs: 6, pct: 74,
      desc: "Japanese (level 3, verified) is a must-have for this gig.", action: "apply" },
    { id: "train", type: "role", title: "Training Specialist", meta: "Learning & Development · Full-time", pct: 76,
      desc: "Must-haves met. Facilitation endorsed by 2 managers.", action: "view" },
    { id: "tl", type: "role", title: "Team Leader – Technical Support", meta: "Tech Support · Full-time", pct: 64,
      desc: "Below 70%: add Conflict management (level 3) to qualify.", action: "gap",
      gap: "Conflict management is self-declared at level 2. Reach level 3 and get it verified to cross 70%." },
    { id: "xl", type: "gig", title: "Build an Excel dashboard for Ops", meta: "Operations · 3 days · ~12 hrs", hrs: 12, pct: 69,
      desc: "Verify your Excel skill to cross the 70% threshold.", action: "gap",
      gap: "Your Excel level counts at 80% until verified. Take the 20-minute skills check on the QA Analyst match page." },
    { id: "da", type: "role", title: "Data Analyst Trainee", meta: "Analytics · Full-time", pct: 58,
      desc: "Matches your career goal. SQL and Python training suggested.", action: "gap",
      gap: "Add SQL (level 2) and Python (level 1) to your Talent Passport. Both courses are in the learning catalog." }
  ];
  let filter = "all";
  let query = "";

  function oppPct(o) {
    return o.id === "xl" && state.excelVerified ? 73 : o.pct;
  }

  function oppAction(o) {
    const pct = oppPct(o);
    if (o.action === "gap" && pct >= 70) return { label: "Apply", kind: "apply" };
    if (o.action === "apply") return { label: "Apply", kind: "apply" };
    if (o.action === "view") return { label: "View match", kind: "view" };
    return { label: "See the gap", kind: "gap" };
  }

  function renderCards() {
    const q = query.trim().toLowerCase();
    const list = OPPS.filter(o =>
      (filter === "all" || o.type === filter) &&
      (!q || `${o.title} ${o.meta} ${o.desc}`.toLowerCase().includes(q)));

    $("#cards").innerHTML = list.map(o => {
      const pct = oppPct(o);
      const a = oppAction(o);
      const done = state.applied.has(o.id);
      const low = pct < 70;
      return `
      <article class="card${low ? " card--low" : ""}" data-id="${o.id}">
        <div class="card__top">
          <span class="badge ${o.type === "role" ? "badge--solid" : "badge--outline"}">${o.type === "role" ? "Open role" : "Quick gig"}</span>
          <span class="card__pct">${pct}%</span>
        </div>
        <h3 class="card__title">${o.title}</h3>
        <p class="card__meta">${o.meta}</p>
        <div class="bar"><span class="bar__fill" style="width:${pct}%"></span></div>
        <p class="card__desc">${o.desc}</p>
        <p class="card__gap" hidden>${o.gap || ""}</p>
        <button class="card__action${done ? " is-done" : ""}" type="button" data-kind="${a.kind}" aria-expanded="${a.kind === "gap" ? "false" : ""}">
          ${done ? "Applied ✓" : `${a.label} →`}
        </button>
      </article>`;
    }).join("");
    $("#cards-empty").hidden = list.length > 0;
  }

  function renderGig() {
    $("#gig-used").textContent = state.gigHours;
    $("#gig-bar").style.width = `${(state.gigHours / state.gigCap) * 100}%`;
  }

  $("#cards").addEventListener("click", e => {
    const btn = e.target.closest(".card__action");
    if (!btn) return;
    const card = btn.closest(".card");
    const o = OPPS.find(x => x.id === card.dataset.id);
    const kind = btn.dataset.kind;

    if (kind === "gap") {
      const gap = $(".card__gap", card);
      const open = gap.hidden;
      gap.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Hide the gap ↑" : "See the gap →";
      return;
    }
    if (kind === "view") { toast(`${o.title}: must-haves met, 76/100. Express interest from the role page.`); return; }
    if (state.applied.has(o.id)) return;

    if (o.type === "gig") {
      if (state.gigHours + o.hrs > state.gigCap) {
        toast(`Not enough gig hours left: ${o.hrs} hrs needed, ${state.gigCap - state.gigHours} left this month`);
        return;
      }
      state.gigHours += o.hrs;
      renderGig();
    }
    state.applied.add(o.id);
    renderCards();
    toast(`Application sent: ${o.title}`);
  });

  $$("[data-filter]").forEach(btn => btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    $$("[data-filter]").forEach(b => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    renderCards();
  }));
  $("#search").addEventListener("input", e => { query = e.target.value; renderCards(); });

  $("#save-qa").addEventListener("click", e => {
    const b = e.currentTarget;
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "Saved" : "Save";
    toast(on ? "Saved: Quality Assurance Analyst" : "Removed from saved roles");
  });

  function setVisible(on) {
    $("#visibility").classList.toggle("is-off", !on);
    $("#visibility-text").textContent = on ? "Visible in marketplace" : "Hidden from marketplace";
    $("#sw-market").setAttribute("aria-checked", String(on));
  }
  $("#visibility").addEventListener("click", () => {
    const on = $("#sw-market").getAttribute("aria-checked") !== "true";
    setVisible(on);
    toast(on ? "Hiring managers can now see your profile" : "You're hidden from the marketplace");
  });

  /* ---------- Match page actions ---------- */
  $("#skills-check").addEventListener("click", () => {
    if (state.excelVerified) return;
    state.excelVerified = true;
    renderMatch();
    renderSkills();
    renderCards();
    toast("Skills check passed: Excel and data reporting verified (+4 pts)");
  });
  $("#view-training").addEventListener("click", () => toast("Lean Six Sigma Green Belt: January cohort, 6 weeks. Request sent to L&D."));
  $("#express").addEventListener("click", e => {
    const b = e.currentTarget;
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = "Interest sent ✓";
    toast("Your Talent Passport was sent to R. Santos and HR");
  });

  /* =========================================================
     Talent Passport
     ========================================================= */
  const LEVELS = ["", "Basic", "Working", "Advanced", "Expert"];
  function passportSkills() {
    return [
      { name: "Communication", kind: "Soft skill", src: "Endorsed by 2 managers", lvl: 4, ver: true },
      { name: "Quality auditing", kind: "Hard skill", src: "Endorsed by T. Lim, call audits", lvl: 2, ver: true },
      { name: "Process documentation", kind: "Hard skill", src: "Company training record", lvl: 2, ver: true },
      { name: "Excel and data reporting", kind: "Hard skill", src: state.excelVerified ? "Skills check passed" : "Self-declared", lvl: 3, ver: state.excelVerified },
      { name: "Japanese", kind: "Hard skill", src: "JLPT N3 certificate", lvl: 3, ver: true },
      { name: "PowerPoint storytelling", kind: "Hard skill", src: "Endorsed by Marketing gig lead", lvl: 3, ver: true },
      { name: "Conflict management", kind: "Soft skill", src: "Self-declared", lvl: 2, ver: false }
    ];
  }
  function renderSkills() {
    $("#skills").innerHTML = passportSkills().map(s => `
      <li class="skill">
        <div class="skill__who">
          <b>${s.name}</b>
          <span>${s.kind} · ${s.src}</span>
        </div>
        <div class="skill__lvl" aria-label="Level ${s.lvl} of 4, ${LEVELS[s.lvl]}">
          <span class="dots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= s.lvl ? "on" : ""}"></i>`).join("")}</span>
          <span class="skill__lvl-name">${LEVELS[s.lvl]}</span>
        </div>
        ${s.ver ? '<span class="chip chip--solid chip--wide">Verified</span>' : '<span class="chip chip--outline chip--wide">Self-declared · counts 80%</span>'}
      </li>`).join("");
  }

  $("#sw-market").addEventListener("click", () => {
    const on = $("#sw-market").getAttribute("aria-checked") !== "true";
    setVisible(on);
    toast(on ? "You're visible in the marketplace" : "You're hidden from the marketplace");
  });
  $("#sw-mentor").addEventListener("click", e => {
    const b = e.currentTarget;
    const on = b.getAttribute("aria-checked") !== "true";
    b.setAttribute("aria-checked", String(on));
    toast(on ? "You've joined mentorship matching" : "You've left mentorship matching");
  });
  $("#add-skill").addEventListener("click", () => toast("Add a skill, level and evidence. Your manager will be asked to verify it."));
  $("#dispute").addEventListener("click", () => toast("Choose the skill or endorsement to flag. HR replies within 5 working days."));

  /* =========================================================
     Mentorship
     ========================================================= */
  const MENTORS = [
    { name: "Carla Mendoza", short: "C. Mendoza", init: "CM", role: "QA Team Lead · 9 yrs", total: 90,
      parts: [["Skill fit", 36, 40], ["Career match", 28, 30], ["Availability", 18, 20], ["Working style", 8, 10]],
      why: "Advanced in quality auditing and Six Sigma. Same night shift. 2 of 3 mentee slots open.",
      talk: ["What a QA Analyst's week really looks like", "How to read a call-audit scorecard", "Preparing for the Six Sigma Green Belt"] },
    { name: "Paolo Garcia", short: "P. Garcia", init: "PG", role: "Senior QA Analyst · 6 yrs", total: 82,
      parts: [["Skill fit", 34, 40], ["Career match", 26, 30], ["Availability", 16, 20], ["Working style", 6, 10]],
      why: "Expert in Excel reporting, your biggest gap. Mid shift; 1 slot open.",
      talk: ["Building a QA report in Excel from raw audit data", "Which metrics QA leads actually look at", "Getting your Excel skill verified"] },
    { name: "Liza Bautista", short: "L. Bautista", init: "LB", role: "Operations Manager · 12 yrs", total: 79,
      parts: [["Skill fit", 28, 40], ["Career match", 24, 30], ["Availability", 20, 20], ["Working style", 7, 10]],
      why: "Strong coach for leadership and conflict management. Fully flexible schedule.",
      talk: ["Handling your first difficult conversation", "Moving from agent to analyst: what changes", "Planning a long-term career path in operations"] }
  ];

  function renderMentors() {
    $("#mentors").innerHTML = MENTORS.map(m => {
      const sel = m.name === state.mentor;
      return `
      <article class="mentor${sel ? " is-selected" : ""}">
        <div class="mentor__head">
          <div class="avatar ${sel ? "avatar--light" : "avatar--dark"}" aria-hidden="true">${m.init}</div>
          <div class="mentor__who"><b>${m.name}</b><span>${m.role}</span></div>
          <div class="mentor__score">${m.total}<small>/100</small></div>
        </div>
        <ul class="mbars">
          ${m.parts.map(([l, v, max]) => `
            <li><span>${l}</span><span class="bar"><span class="bar__fill" style="width:${(v / max) * 100}%"></span></span><b>${v}/${max}</b></li>`).join("")}
        </ul>
        <p class="mentor__why">${m.why}</p>
        <button class="btn btn--block ${sel ? "btn--white" : "btn--outline"}" type="button" data-mentor="${m.name}" ${sel ? 'aria-pressed="true"' : ""}>
          ${sel ? "Selected · awaiting HR" : `Choose ${m.name.split(" ")[0]}`}
        </button>
      </article>`;
    }).join("");

    const m = MENTORS.find(x => x.name === state.mentor);
    $("#plan-mentor").textContent = m.name;
    $("#dec-mentor").textContent = m.short;
    $("#talking-points").innerHTML = m.talk.map(t => `<li>${t}</li>`).join("");
  }

  $("#mentors").addEventListener("click", e => {
    const b = e.target.closest("[data-mentor]");
    if (!b || b.dataset.mentor === state.mentor) return;
    state.mentor = b.dataset.mentor;
    renderMentors();
    toast(`${state.mentor} selected. HR will confirm the pairing.`);
  });

  const boxes = $$("#milestones input");
  function updatePlan() {
    const done = boxes.filter(b => b.checked).length;
    $("#plan-count").textContent = `${done} of ${boxes.length} milestones`;
    $("#plan-bar").style.width = `${(done / boxes.length) * 100}%`;
  }
  boxes.forEach(b => b.addEventListener("change", updatePlan));
  $("#playbooks").addEventListener("click", () => toast("Knowledge library: 24 playbooks from senior staff"));

  /* =========================================================
     HR Dashboard (sample data)
     ========================================================= */
  const GAPS = [["Communication", 42], ["Coaching", 18], ["Scheduling & WFM", 11], ["Performance reviews", 6], ["Conflict management", 0]];
  $("#gaps").innerHTML = GAPS.map(([name, n]) => `
    <li>
      <span class="gaps__name">${name}</span>
      <span class="bar bar--thick"><span class="bar__fill${n < 10 ? " bar__fill--dark" : ""}" style="width:${(n / 50) * 100}%"></span></span>
      <b>${n} / 50</b>
    </li>`).join("");

  const FAIR = [["Women", 31], ["Men", 29], ["Age 40+", 23], ["Night shift", 27]];
  const top = Math.max(...FAIR.map(f => f[1]));
  $("#fairness").innerHTML = FAIR.map(([g, r]) => {
    const ratio = r / top;
    const ok = ratio >= 0.8;
    return `<tr>
      <th scope="row">${g}</th>
      <td data-label="Shortlist rate">${r}%</td>
      <td data-label="Ratio to highest">${ratio.toFixed(2)}</td>
      <td data-label="Status">${ok ? "OK" : '<span class="chip chip--black">Below 0.80 · investigate</span>'}</td>
    </tr>`;
  }).join("");

  $("#add-ld").addEventListener("click", e => {
    const b = e.currentTarget;
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = "Added ✓";
    toast("Conflict management workshop added to the L&D plan");
  });

  $("#decisions").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || b.classList.contains("is-done")) return;
    b.classList.add("is-done");
    toast(`Marked as handled: ${$("b", b).textContent}`);
  });

  /* ---------- Boot ---------- */
  renderMatch();
  renderCards();
  renderGig();
  renderSkills();
  renderMentors();
  updatePlan();
  show(location.hash.slice(1));
})();
