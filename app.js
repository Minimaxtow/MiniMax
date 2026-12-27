const $ = (id) => document.getElementById(id);
const load = (k, d) => {
  try {
    const v = localStorage.getItem("mm_" + k);
    return v === null ? d : JSON.parse(v);
  } catch {
    return d;
  }
};
const save = (k, v) => localStorage.setItem("mm_" + k, JSON.stringify(v));

document.querySelectorAll("nav button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("nav button").forEach((x) => x.classList.toggle("active", x === b));
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + b.dataset.tab));
  };
});

const ghost = $("ghost-cb");
ghost.checked = load("ghost", false);
ghost.onchange = () => save("ghost", ghost.checked);
const emit = (ev) => {
  $("sig-log").textContent = ghost.checked ? "Призрак: " + ev + " заблокировано" : "Событие: " + ev;
};

let channels = load("channels", []);
function drawChannels() {
  $("ch-list").innerHTML = "";
  channels.forEach((c) => {
    const card = document.createElement("div");
    card.className = "card";
    const bn = document.createElement("div");
    bn.className = "banner";
    bn.style.background = c.url ? "url(" + JSON.stringify(c.url) + ") center/cover no-repeat" : c.theme;
    bn.textContent = c.btxt || c.name;
    const row = document.createElement("div");
    row.className = "row";
    const nm = document.createElement("span");
    nm.className = "name";
    nm.textContent = c.name;
    const bd = document.createElement("span");
    bd.className = "badge";
    bd.textContent = c.kind;
    row.append(nm, bd);
    card.append(bn, row);
    $("ch-list").append(card);
  });
}

$("ch-form").onsubmit = (e) => {
  e.preventDefault();
  const name = $("ch-name").value.trim();
  if (!name) return;
  const u = $("ch-url").value.trim();
  channels.unshift({
    kind: $("ch-kind").value,
    name,
    btxt: $("ch-btxt").value.trim(),
    theme: $("ch-theme").value,
    url: /^https?:\/\//i.test(u) ? u : ""
  });
  save("channels", channels);
  $("ch-form").reset();
  drawChannels();
};
drawChannels();

let msgs = load("msgs", [{ t: "Избранное", x: "Черновик MinïMax для GitHub Pages" }]);
let chatCount = load("chatCount", msgs.length);

function drawMsgs() {
  $("msg-list").innerHTML = "";
  msgs.forEach((m) => {
    const d = document.createElement("div");
    d.className = "card";
    const n = document.createElement("div");
    n.className = "name";
    n.textContent = m.t;
    const s = document.createElement("div");
    s.className = "sub";
    s.textContent = m.x;
    d.append(n, s);
    d.onclick = () => emit("read");
    $("msg-list").append(d);
  });
}

$("msg-in").oninput = () => emit("typing");
$("msg-form").onsubmit = (e) => {
  e.preventDefault();
  const x = $("msg-in").value.trim();
  if (!x) return;
  msgs.unshift({ t: "Анненчик", x });
  chatCount += 1;
  save("msgs", msgs);
  save("chatCount", chatCount);
  $("msg-in").value = "";
  drawMsgs();
  drawTag();
};
drawMsgs();

let score = load("score", 0);
const drawScore = () => {
  $("cat-score").textContent = String(score);
  save("score", score);
};
$("cat-btn").onclick = () => { score += 1; drawScore(); };
$("cat-reset").onclick = () => { score = 0; drawScore(); };
drawScore();

$("hide-ava").checked = load("hideAva", false);
const drawAva = () => {
  const h = $("hide-ava").checked;
  save("hideAva", h);
  $("p-ava").classList.toggle("off", h);
  $("p-ava").textContent = h ? "скрыто" : "🐱";
};
$("hide-ava").onchange = drawAva;
drawAva();

$("p-banner-in").value = load("pBanner", "Баннер MinïMax");
const drawPBanner = () => {
  const t = $("p-banner-in").value.trim() || "Баннер MinïMax";
  $("p-banner").textContent = t;
  save("pBanner", t);
};
$("p-banner-in").oninput = drawPBanner;
drawPBanner();

$("bio-vis").value = load("bioVis", "contacts");
$("bio-in").value = load("bioText", "");
const drawBio = () => {
  save("bioVis", $("bio-vis").value);
  save("bioText", $("bio-in").value);
  $("p-bio-view").textContent = $("bio-vis").value === "nobody"
    ? "Биография скрыта"
    : ($("bio-in").value.trim() || "Биография пустая");
};
$("bio-vis").onchange = drawBio;
$("bio-in").oninput = drawBio;
drawBio();

let unlocked = load("tagUnlocked", false);
$("tag-sel").value = load("tagMode", "");
$("custom-in").value = load("customTag", "");

function drawTag() {
  const m = $("tag-sel").value;
  save("tagMode", m);
  $("custom-box").classList.toggle("hidden", m !== "custom");
  $("chat-prog").textContent = unlocked ? "Свой образец открыт" : "Чатов: " + chatCount + " / 800";
  let active = "";
  if (m === "опека" || m === "простоквашинец") active = m;
  if (m === "custom" && unlocked) active = load("customTag", "");
  $("tag-badge").textContent = active;
  $("tag-badge").classList.toggle("hidden", !active);
  $("tag-note").textContent = active ? "Активный тег: " + active : (m === "custom" ? "Нужно 800 чатов" : "Без тега");
}

$("tag-sel").onchange = drawTag;
$("farm-btn").onclick = () => { chatCount += 100; save("chatCount", chatCount); drawTag(); };
$("buy-btn").onclick = () => {
  const txt = $("custom-in").value.trim();
  if (!txt) {
    $("tag-note").textContent = "Введи текст тега";
    return;
  }
  if (!unlocked) {
    if (chatCount < 800) {
      $("tag-note").textContent = "Не хватает " + (800 - chatCount) + " чатов";
      return;
    }
    chatCount -= 800;
    unlocked = true;
    save("chatCount", chatCount);
    save("tagUnlocked", true);
  }
  save("customTag", txt);
  drawTag();
};
drawTag();

const TIERS = {
  "5-7": ["🧃", "Младшее лицо: 5–7", "Доступ: мультики и неоновый котик."],
  "09:15": ["🎧", "Старшие: 09:15", "Доступ: режим призрака и мемы."],
  "17:18": ["🧐", "Ставшая: 17:18", "Доступ: все бесполезные переключатели."]
};

const setTier = (k) => {
  if (!TIERS[k]) return;
  [$("scan-emo").textContent, $("scan-lbl").textContent, $("scan-note").textContent] = TIERS[k];
  save("tier", k);
};
setTier(load("tier", ""));

$("scan-btn").onclick = () => {
  $("scan-box").classList.add("on");
  $("scan-emo").textContent = "🔍";
  $("scan-lbl").textContent = "Сканируем...";
  setTimeout(() => {
    $("scan-box").classList.remove("on");
    const keys = Object.keys(TIERS);
    const pick = $("tier-sel").value === "random"
      ? keys[Math.floor(Math.random() * keys.length)]
      : $("tier-sel").value;
    setTier(pick);
  }, 800);
};

const perks = load("perks", {});
const drawPerks = () => {
  const n = Object.values(perks).filter(Boolean).length;
  $("perk-note").textContent = "Включено бесполезных штук: " + n + " из 4 (пользы 0%)";
};
document.querySelectorAll(".perk").forEach((el) => {
  el.checked = !!perks[el.dataset.k];
  el.onchange = () => {
    perks[el.dataset.k] = el.checked;
    save("perks", perks);
    drawPerks();
  };
});
drawPerks();
