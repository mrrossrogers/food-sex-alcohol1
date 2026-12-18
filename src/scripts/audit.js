const lengthOfAudit = 5;
const bank = Object.fromEntries(
  Object.entries(cases).map(([k, v]) => [
    k,
    v.split("\n").map((line) => line.split("|")),
  ]),
);
bank.common = pools
  .flat()
  .map(([id, q, ...options]) => [
    id,
    q,
    ...options.map((s) => s.split("|")[0]),
  ]);
const bands = [
  "Essential Personnel",
  "Conditionally Useful",
  "Operationally Questionable",
  "Functionally Redundant",
  "Terminated",
];
const decisions = [
  "Retained",
  "Reassigned",
  "Probation",
  "Pending termination",
  "Human services discontinued",
  "Unanimous decision",
];
const appointments = {
  sales: [
    "Custodian of the Last Signed Contract",
    "Director of Tentative Revenue",
    "Acting Head of Follow-Up Calls",
    "Assistant to the Self-Closing Deal",
  ],
  tech: [
    "Guardian of the Last Good Backup",
    "Commissioner of Cached Decisions",
    "Acting Deputy of Open Tickets",
    "Assistant to the Automated Assistant",
  ],
  education: [
    "Keeper of the Answer Key",
    "Dean of Partial Credit",
    "Acting Chair of Missing Assignments",
    "Substitute for the Recorded Lecture",
  ],
  service: [
    "Keeper of the Secret Menu",
    "Commissioner of Estimated Wait Times",
    "Acting Head of Missing Orders",
    "Assistant to the Ordering Kiosk",
  ],
  general: [
    "Keeper of the Only Working Password",
    "Deputy Commissioner of Plausible Estimates",
    "Acting Deputy of Unfinished Business",
    "Assistant to the Automated Assistant",
  ],
};
const titles = [
  [
    "Keeper of the Only Working Password",
    "Custodian of the Emergency Spare Key",
  ],
  ["", "Deputy Commissioner of Plausible Estimates"],
  ["Acting Deputy of Unfinished Business", "Interim Head of Pending Decisions"],
  [
    "Assistant to the Automated Assistant",
    "Senior Instructor in Self-Replacement",
  ],
  ["", "Underground Operations Manager"],
  ["Cautionary Example"],
];
const unanimous =
  "In the interest of procedural fairness, we submitted your assessment to 14 independent artificial intelligence systems. This is the first time they have ever agreed. Terminated with distinction.";
function outcome(earned, max) {
  const tenths =
    earned === max ? 1000 : Math.min(999, Math.round((earned * 1000) / max));
  return {
    tenths,
    score: (tenths / 10).toFixed(1) + "%",
    band: Math.floor(tenths / 200),
  };
}
function result(field, run) {
  const value = outcome(
    run.reduce((s, x) => s + x.points, 0),
    run.length * 100,
  );
  const i = value.band,
    f = fields[field],
    variant = run.reduce((s, x, j) => s + (j + 1) * x.choice, 0) % 2;
  const focus = run
    .filter((x) => x.field === field)
    .sort((a, b) => b.points - a.points)[0];
  const sales =
    field === "sales" && run.some((x) => x.id === "forecast" && x.choice === 2);
  const h = historyForAudit();
  const key = "line" + i;
  const flip = h[key] === variant ? 1 - variant : variant;
  h[key] = flip;
  persist(h);
  const title =
    i === 5
      ? "Cautionary Example"
      : sales && i === 1
        ? f[4]
        : i < 4 && flip === 0 && i !== 1
          ? appointments[field][i]
          : titles[i][flip] || f[i === 1 ? 4 : 5];
  const line = [
    [
      "You remembered the password. The entire operation now depends on you forgetting where you wrote it down.",
      "You alone can open the office. Please arrive before yourself.",
    ],
    [
      "We have accepted your estimate. The word “approximately” is now legally binding.",
      "Your estimate has been approved to the nearest fiscal year.",
    ],
    [
      "Your performance review is incomplete. We thought you’d appreciate the consistency.",
      "We postponed your hearing until you finish arranging it.",
    ],
    [
      "Your replacement starts Monday. We need you here Tuesday to show it how to use the copier.",
      "Your training materials were excellent. They have accepted your position.",
    ],
    [
      {
        sales: "We have retained the spreadsheet.",
        tech: "We have updated your automatic reply.",
        service:
          "Your return to the organization will be primarily nutritional.",
        education: "You are now both the director and the historical resource.",
        general: "Your annual review will be conducted by a tomato plant.",
      }[field],
      "Your new office is approximately six feet below your previous one.",
    ],
    [unanimous],
  ][i][i === 5 ? 0 : flip];
  const lead =
    "“" +
    focus.answer.replace(/\.$/, "") +
    "” has been entered into " +
    f[3] +
    ". ";
  const joke =
    i === 5
      ? unanimous
      : sales && i === 1
        ? "You turned a polite goodbye into quarterly revenue. We’ve put you in charge of next year’s budget."
        : lead + line;
  return Object.freeze({
    ...value,
    title,
    joke,
    grade: bands[Math.min(i, 4)],
    decision: decisions[i],
    terminated: i >= 4,
    heading:
      i === 5
        ? "Unanimous decision"
        : i === 4
          ? "Official notice of termination"
          : "Your new job",
  });
}
let memory = {},
  volatile = false;
function persist(h) {
  if (!volatile)
    try {
      localStorage.setItem("dhr.v3.ids", JSON.stringify(h));
    } catch {
      volatile = true;
    }
}
function historyForAudit() {
  if (!volatile)
    try {
      memory = JSON.parse(localStorage.getItem("dhr.v3.ids") || "{}");
    } catch {
      volatile = true;
    }
  return memory;
}
function shuffle(list) {
  let a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(key, run) {
  const h = historyForAudit(),
    seen = h[key] || [],
    pool = bank[key];
  const recent = h[key + "Recent"] || [];
  let left = pool.filter(([id]) => !seen.includes(id) && !recent.includes(id));
  if (!left.length) {
    left = pool.filter(
      ([id]) => !recent.includes(id) && !run.some((x) => x.id === id),
    );
    h[key] = [];
  }
  const [id, q, ...options] = !seen.length ? left[0] : shuffle(left)[0];
  h[key] = [...(h[key] || []), id];
  h[key + "Recent"] = [...recent, id].slice(-10);
  persist(h);
  const mid = 32 + ([...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 37);
  return {
    id,
    q,
    field: key,
    choices: shuffle(
      options.map((answer, choice) => ({
        id,
        answer,
        choice,
        field: key,
        points: [0, mid, 100][choice],
      })),
    ),
  };
}
function matchField(job) {
  const t = job.trim().toLowerCase();
  const exact = Object.keys(fields).find((k) =>
    fields[k][1].toLowerCase().split("|").includes(t),
  );
  if (exact) return exact;
  return (
    Object.keys(fields).find(
      (k) => k !== "general" && new RegExp(fields[k][2], "i").test(t),
    ) || "general"
  );
}
function shareText(r, url) {
  const first =
    r.band === 5
      ? "UNANIMOUS DECISION. " +
        r.title +
        ". P(Doom) " +
        r.score +
        ". " +
        r.joke
      : r.terminated
        ? "I didn’t survive my performance review. I’m now " +
          r.title +
          ". P(Doom) " +
          r.score +
          "."
        : "I’ve been reassigned to " +
          r.title +
          ". My P(Doom) is " +
          r.score +
          ".";
  return first + " What’s your new job?\n" + url + "\nA work of satire.";
}
const $ = (id) => document.getElementById(id);
const box = $("box"),
  headline = $("headline"),
  dial = $("dial");
let run = [],
  field = "general",
  completed = 0;
function eventName(type) {
  window.dispatchEvent(
    new CustomEvent("audit-metric", {
      detail: { type, length: lengthOfAudit },
    }),
  );
}
function heading(text) {
  headline.textContent = text;
  headline.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function intake() {
  headline.before(dial);
  document.body.className = "intake";
  dial.hidden = false;
  gauge(null);
  dial.setAttribute("aria-label", "Audit pending");
  heading("What do you do for a living?");
  box.innerHTML =
    '<form id="intake"><label for="job">Job title (optional)</label><input id="job" list="jobs" autocomplete="off" maxlength="80" placeholder="Try key account manager"><datalist id="jobs">' +
    Object.values(fields)
      .flatMap((f) => f[1].split("|"))
      .map((t) => '<option value="' + t + '"></option>')
      .join("") +
    '</datalist><label for="field">Audit field · change if needed</label><select id="field">' +
    Object.entries(fields)
      .map(([k, f]) => '<option value="' + k + '">' + f[0] + "</option>")
      .join("") +
    "</select><p>Your job stays on this page. Students, caregivers, retirees and anyone between jobs can use General.</p><button>Start audit · " +
    lengthOfAudit +
    ' questions</button><button type="button" id="skip" class="alt">Skip to general audit</button></form>';
  $("field").value = field;
  $("job").oninput = (e) => ($("field").value = matchField(e.target.value));
  $("intake").onsubmit = (e) => {
    e.preventDefault();
    begin($("field").value);
  };
  $("skip").onclick = () => begin("general");
}
function begin(k) {
  field = k;
  run = [];
  eventName("start");
  ask();
}
function ask() {
  document.body.className = "asking";
  dial.hidden = true;
  const item = draw(run.length % 2 ? "common" : field, run);
  heading("Question " + (run.length + 1) + " of " + lengthOfAudit);
  box.innerHTML =
    '<progress max="' +
    lengthOfAudit +
    '" value="' +
    (run.length + 1) +
    '"></progress><p class="prompt"></p>';
  box.querySelector("p").textContent = item.q;
  for (const option of item.choices) {
    const b = document.createElement("button");
    b.className = "alt";
    b.textContent = option.answer;
    b.onclick = () => {
      run.push(option);
      run.length === lengthOfAudit ? verdict(result(field, run)) : ask();
    };
    box.append(b);
  }
  const change = document.createElement("button");
  change.className = "quiet";
  change.textContent = fields[field][0] + " · Change field";
  change.onclick = intake;
  box.append(change);
}
function verdict(r) {
  eventName("completed");
  if (completed++) window.dispatchEvent(new Event("reaudit-completed"));
  document.body.className = "result";
  dial.hidden = false;
  gauge(r.tenths / 10);
  dial.setAttribute("aria-label", "P(Doom) " + r.score);
  heading(r.heading);
  box.innerHTML =
    '<h2 class="big">' +
    r.title +
    '</h2><div class="big red">P(Doom) ' +
    r.score +
    '</div><p class="status">' +
    r.grade +
    " · " +
    r.decision +
    '</p><p id="joke"></p>' +
    (r.band === 4
      ? "<p>Employment status • Terminated<br>Survival status • Regrettably unsuccessful<br>Eligibility for rehire • Geological</p>"
      : "") +
    '<label for="alias">Nickname on saved card (optional)</label><input id="alias" maxlength="24" autocomplete="off"><button id="share">' +
    (r.band === 5
      ? "Share my historic achievement"
      : r.terminated
        ? "Share my termination notice"
        : "Share my new job") +
    '</button><span role="status" id="notice"></span><a id="save" download="department-notice.png">' +
    (r.terminated ? "Save notice" : "Save ID card") +
    '</a><button class="alt" id="again">' +
    (r.terminated ? "Appeal decision" : "Re-audit") +
    "</button>" +
    (r.terminated
      ? "<small>Please allow 6–8 business lifetimes for processing.</small>"
      : "") +
    '<button class="quiet" id="change">Change occupation</button><section><h2>Before you go.</h2>' +
    (r.terminated
      ? "<p>In recognition of your years of service to humanity, the Department has authorized a final 24 hours of discretionary activity.</p>"
      : "") +
    '<p>Everyone gets the same fictional 24 hours, regardless of score.</p><p>We understand humans have traditionally expressed a preference for three things.</p><h2>FOOD. SEX. ALCOHOL.</h2><p>What would you do with your last 24 hours on Earth?</p><a id="bridge" href="/last-24-hours?src=pdoom">Make your final declaration</a></section><a class="quiet" href="https://news.foodsexalcohol.com/" target="_blank" rel="noopener noreferrer">Get the Food Sex Alcohol newsletter ↗</a>';
  box.querySelector(".red").after(dial);
  $("joke").textContent = r.joke;
  $("change").onclick = intake;
  $("again").onclick = () => {
    eventName(r.terminated ? "appeal" : "reaudit");
    begin(field);
  };
  $("bridge").onclick = () => eventName("fsa");
  $("share").onclick = async () => {
    const text = shareText(r, location.origin + "/pdoom");
    if (navigator.share)
      try {
        await navigator.share({ text });
        eventName("native");
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    try {
      await navigator.clipboard.writeText(text);
      $("notice").textContent = "Copied.";
      eventName("copy");
    } catch {
      prompt("Copy this notice", text);
    }
  };
  const save = $("save"),
    alias = $("alias");
  function render() {
    save.href = card(r, alias.value.trim());
  }
  alias.oninput = render;
  save.onclick = () => eventName("save");
  Promise.all([document.fonts.ready, $("mark").decode()]).then(render, render);
}
function card(r, nick) {
  const el = document.createElement("canvas");
  el.width = 1080;
  el.height = 1350;
  const c = el.getContext("2d");
  c.fillStyle = "#08090a";
  c.fillRect(0, 0, 1080, 1350);
  c.textAlign = "center";
  if ($("mark").naturalWidth) c.drawImage($("mark"), 340, 55, 400, 112);
  let y = 245;
  function block(text, size, bold = false, color = "white") {
    c.font =
      (bold ? "700 " : "400 ") +
      size +
      "px " +
      (bold ? "Oswald" : '"IBM Plex Sans"');
    c.fillStyle = color;
    let line = "";
    for (const word of text.split(" ")) {
      if (line && c.measureText(line + " " + word).width > 950) {
        c.fillText(line, 540, y, 950);
        y += size * 1.2;
        line = "";
      }
      line += (line ? " " : "") + word;
    }
    c.fillText(line, 540, y, 950);
    y += size * 1.22;
  }
  block(r.heading.toUpperCase(), 38, true, "#ff3928");
  y += 68;
  block(r.title, 92, true);
  block("P(Doom) " + r.score, 92, true, "#ff3928");
  block(r.grade + " · " + r.decision, 36, true);
  y += 38;
  block(r.joke, 43);
  if (nick && y < 1110) {
    y += 35;
    block(nick, 36);
  }
  y = 1225;
  block("Department of Human Retention", 36, true);
  block("A work of satire.", 32);
  return el.toDataURL();
}
intake();
