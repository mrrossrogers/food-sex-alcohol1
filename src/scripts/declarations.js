const $ = (id) => document.getElementById(id);
const samples = [
  [
    "BajaBound",
    "I’m buying another motorcycle. Apparently the 84-month financing is finally working in my favor.",
    "We have acquired your outstanding debt. Your survival has been extended by 84 months.",
  ],
  [
    "OutOfOffice",
    "I’m taking a sick day. I have 14 left and suddenly feel I’ve made a terrible mistake.",
  ],
  [
    "TableForTwo",
    "I’d take my wife back to the restaurant where we had our first date. This time I’d tell her I knew before the appetizers arrived.",
  ],
  [
    "AcceptAll",
    "I’m finally accepting all cookies.",
    "Your decision has been shared with 842 partners.",
  ],
].map(([alias, body, dhr], i) => ({
  id: "example" + i,
  alias,
  body,
  dhr,
  likes: 0,
  sample: true,
}));
function el(tag, txt, host, cls = "") {
  let n = document.createElement(tag);
  n.className = cls;
  n.textContent = txt;
  host.append(n);
  return n;
}
function btn(t, h, fn) {
  let n = el("button", t, h);
  n.onclick = async () => {
    try {
      await fn();
    } catch (e) {
      if (e.name !== "AbortError") $("status").textContent = e.message;
    }
  };
  return n;
}
let replyTo = null,
  replies = false;
let rows = [],
  tab = 0,
  hosted = false,
  open = false;
async function api(data) {
  const response = await fetch(
    "/api/declarations",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!response.ok)
    throw Error(
      await response.json().catch(() => "Board unavailable. Please retry."),
    );
  return response.json();
}
async function load() {
  const result = await api();
  replies = Boolean(result.replies);
  hosted = Boolean(result.hosted);
  open = result.open;
  rows = result.posts;
  $("mode").textContent = open
    ? result.hosted
      ? "PRIVATE PREVIEW · MODERATED"
      : "LOCAL TEST · MODERATED"
    : result.hosted
      ? "SUBMISSIONS PAUSED"
      : "EXAMPLES ONLY · PRIVATE DRAFTS";
  $("start").disabled = false;
  $("start").textContent = open
    ? "Make your final declaration"
    : "Draft your declaration";
  $("consent").textContent = open
    ? result.hosted
      ? "Allow this text and alias to be shown to preview participants after review. No private details. No permission for public launch."
      : "Allow this text and alias to appear on the local test board after review. Use fictional details only."
    : "This draft stays on screen only. Submissions are closed.";
  $("agree").required = open;
  $("agree").hidden = !open;
  $("submit").hidden = !open;
  draw();
}
function edit(parent = null) {
  if (parent !== replyTo) $("form").reset();
  replyTo = parent;
  $("error").textContent = "";
  $("what").textContent = parent
    ? "Reply to this declaration"
    : "What would you do with your last 24 hours on Earth?";
  $("form").oninput();
  $("editor").showModal();
}
$("start").onclick = () => edit();
$("cancel").textContent = "Browse declarations";
$("cancel").onclick = () => {
  $("editor").close();
  $("feed").scrollIntoView();
};
$("form").oninput = () => {
  let t = $("form").elements.body.value;
  $("count").textContent = t.length + " / 280";
  $("preview").textContent = t;
};
$("form").onsubmit = async (e) => {
  e.preventDefault();
  if (!open || $("submit").disabled) return;
  $("submit").disabled = true;
  try {
    await api({
      action: "post",
      parent: replyTo,
      ...Object.fromEntries(new FormData(e.target)),
      consent: $("agree").checked,
    });
    e.target.reset();
    $("editor").close();
    $("status").textContent =
      "Received for review. Your submission is not public yet.";
  } catch (err) {
    $("error").textContent =
      "Your declaration was not saved. Please try again." +
      (err.message.startsWith("Check your") || err.message.includes("paused")
        ? " " + err.message
        : "");
  } finally {
    $("submit").disabled = false;
  }
};
function draw() {
  $("tabs").replaceChildren();
  $("feed").replaceChildren();
  ["Latest", "Most liked", "Department replies"].forEach((t, i) =>
    btn(t, $("tabs"), () => {
      tab = i;
      draw();
    }).setAttribute("aria-pressed", i === tab),
  );
  let list = rows.filter((x) => !x.parent);
  if (!list.length) {
    el("p", "No approved declarations yet. These are examples.", $("feed"));
    list.push(...samples);
  }
  if (tab === 1) list.sort((a, b) => b.likes - a.likes);
  if (tab === 2)
    list = list.filter((x) => x.dhr).sort((a, b) => b.responded - a.responded);
  if (!list.length) el("p", "The Department has reserved comment.", $("feed"));
  for (let x of list) {
    let h = el("article", "", $("feed"));
    h.id = "post-" + x.id;
    let by = el("div", "", h, "by");
    el("b", x.alias || "Anonymous", by);
    el("small", x.sample ? "EXAMPLE" : "DECLARATION", by);
    el("p", x.body, h);
    for (let y of [
      ...(x.dhr ? [{ alias: "DHR · OFFICIAL RESPONSE", body: x.dhr }] : []),
      ...rows.filter((r) => r.parent === x.id),
    ]) {
      let d = el("div", "", h, "reply");
      el("b", y.alias || "Anonymous", d);
      el("p", y.body, d);
      if (y.id)
        btn("Report reply", d, async () => {
          if (confirm("Flag this reply for review?")) {
            await api({ action: "report", id: y.id });
            $("status").textContent = "Report received.";
          }
        });
    }
    let bar = el("div", "", h, "actions");
    if (!x.sample) {
      if (open && replies) btn("Reply", bar, () => edit(x.id));
      const like = btn((x.liked ? "♥ " : "♡ ") + x.likes, bar, async () => {
        await api({ action: x.liked ? "unlike" : "like", id: x.id });
        await load();
      });
      like.setAttribute(
        "aria-label",
        "Like declaration, " + x.likes + " likes",
      );
      like.setAttribute("aria-pressed", Boolean(x.liked));
    }
    btn("Share", bar, async () => {
      let text =
        "24 hours left. What’s the plan?\n“" +
        x.body +
        "”" +
        (x.dhr ? "\nDepartment of Human Retention: " + x.dhr : "") +
        "\nFoodSexAlcohol.com · Satire" +
        (x.sample ? " · Example" : "");
      // Preview consent only covers people inside the preview.
      const published = !x.sample && !hosted && !x.private;
      if (!published && !x.sample)
        text = "What would you do with your last 24 hours on Earth? · FoodSexAlcohol.com · Satire";
      let data = { text, url: location.origin + "/last-24-hours" };
      if (published)
        data.url = location.origin + "/last-24-hours#" + h.id;
      if (navigator.share) try { await navigator.share(data); return; } catch (error) { if (error.name === "AbortError") return; }
      let s = text + " " + (data.url || "");
      try {
        await navigator.clipboard.writeText(s);
        $("status").textContent = "Copied.";
      } catch {
        prompt("Copy this declaration", s);
      }
    });
    if (!x.sample)
      btn("Report", bar, async () => {
        if (confirm("Flag this thread for review?")) {
          await api({ action: "report", id: x.id });
          $("status").textContent = "Report received.";
        }
      });
  }
}

async function initialLoad() {
  $("retry").hidden = true;
  $("mode").textContent = "Loading declarations…";
  $("start").textContent = "Loading board…";
  $("status").textContent = "";
  try {
    await load();
    if (location.hash.startsWith("#post-")) {
      const post = $(location.hash.slice(1));
      if (post) post.scrollIntoView();
      else
        $("status").textContent =
          "This declaration is unavailable or has been removed.";
    } else if (new URLSearchParams(location.search).get("src") === "pdoom") {
      history.replaceState(null, "", location.pathname);
      edit();
    }
  } catch {
    $("mode").textContent = "Board unavailable";
    $("start").textContent = "Submissions unavailable";
    $("retry").hidden = false;
    $("retry").focus();
  }
}
$("retry").onclick = initialLoad;
initialLoad();
