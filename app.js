const $ = (id) => document.getElementById(id);
const load = (k, d) => {
  try {
    const v = localStorage.getItem("mm3_" + k);
    return v === null ? d : JSON.parse(v);
  } catch {
    return d;
  }
};
const save = (k, v) => localStorage.setItem("mm3_" + k, JSON.stringify(v));

let toastTimer;
function showToast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 1800);
}

function openTab(tabName) {
  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.id === "tab-" + tabName);
  });
  document.querySelectorAll(".bottom-nav button").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
}

document.querySelectorAll(".bottom-nav button").forEach((b) => {
  b.onclick = () => openTab(b.dataset.tab);
});

$("open-start-1").onclick = () => openTab("start");
$("open-start-2").onclick = () => openTab("start");
$("back-from-start").onclick = () => openTab("chats");

document.querySelectorAll("[data-toast]").forEach((el) => {
  el.onclick = () => showToast(el.dataset.toast);
});

document.querySelectorAll("[data-preset-kind]").forEach((el) => {
  el.onclick = () => {
    $("ch-kind").value = el.dataset.presetKind;
    $("ch-name").focus();
  };
});

const CONTACTS = [
  { name: "Анненчик", ini: "АН", color: "#5b4bff", status: "В сети" },
  { name: "Арсений", ini: "АР", color: "#4f8cff", status: "Был(-а) недавно" },
  { name: "Алина", ini: "АЛ", color: "#ff9b54", status: "Был(-а) недавно" },
  { name: "Алексей", ini: "АК", color: "#34b37e", status: "Был(-а) недавно" }
];

function drawContacts(q = "") {
  const box = $("contacts-list");
  box.innerHTML = "";
  const query = q.trim().toLowerCase();
  CONTACTS.filter((c) => c.name.toLowerCase().includes(query)).forEach((c) => {
    const row = document.createElement("div");
    row.className = "item";
    const ava = document.createElement("div");
    ava.className = "ava";
    ava.style.background = c.color;
    ava.textContent = c.ini;
    const body = document.createElement("div");
    body.className = "item-body";
    const title = document.createElement("div");
    title.className = "row-title";
    title.textContent = c.name;
    const sub = document.createElement("div");
    sub.className = "row-sub";
    sub.textContent = c.status;
    body.append(title, sub);
    row.append(ava, body);
    row.onclick = () => showToast("Открыт локальный контакт: " + c.name);
    box.append(row);
  });
}

$("contact-search").oninput = (e) => drawContacts(e.target.value);
drawContacts();

const CALLS = [
  { name: "Групповой звонок", ini: "📞", color: "#4a90ff", info: "Звонок по ссылке · 1 ч 11 мин", date: "24.12", missed: false },
  { name: "Гоша (2)", ini: "👻", color: "#d5d5de", info: "Отменённый", date: "23.12", missed: false },
  { name: "Гоша", ini: "👻", color: "#d5d5de", info: "Пропущенный", date: "22.12", missed: true },
  { name: "Дедушка", ini: "🦉", color: "#34b37e", info: "Исходящий · 2 мин", date: "16.12", missed: false }
];

let callFilter = "all";
function drawCalls() {
  const box = $("calls-list");
  box.innerHTML = "";
  CALLS.filter((c) => callFilter === "all" || c.missed).forEach((c) => {
    const row = document.createElement("div");
    row.className = "item";
    const ava = document.createElement("div");
    ava.className = "ava";
    ava.style.background = c.color;
    ava.textContent = c.ini;
    const body = document.createElement("div");
    body.className = "item-body";
    const t = document.createElement("div");
    t.className = "row-title";
    t.textContent = c.name;
    const s = document.createElement("div");
    s.className = "row-sub" + (c.missed ? " missed" : "");
    s.textContent = c.info;
    body.append(t, s);
    const meta = document.createElement("div");
    meta.className = "item-meta";
    meta.textContent = c.date + " ⓘ";
    row.append(ava, body, meta);
    box.append(row);
  });
}

document.querySelectorAll("[data-call-filter]").forEach((btn) => {
  btn.onclick = () => {
    callFilter = btn.dataset.callFilter;
    document.querySelectorAll("[data-call-filter]").forEach((x) => x.classList.toggle("active", x === btn));
    drawCalls();
  };
});
drawCalls();

const ghost = $("ghost-cb");
ghost.checked = load("ghost", false);
ghost.onchange = () => save("ghost", ghost.checked);
const emit = (ev) => {
  $("signal-log").textContent = ghost.checked ? "Призрак: " + ev + " заблокировано" : "Событие: " + ev;
};

let chatFilter = "all";
let channels = load("channels", []);
let msgs = load("msgs", [
  { name: "Избранное", ini: "ИЗ", color: "#5b4bff", text: "Черновик MinïMax на GitHub Pages", time: "25.12", count: "", cat: "all" },
  { name: "Сферум · Учёба", ini: "СФ", color: "#3aa0ff", text: "Новое расписание на неделю", time: "1:06 PM", count: "1", cat: "sferum" },
  { name: "Простоквашино 24/7", ini: "ПР", color: "#ff9b54", text: "Обсуждение спецвыпусков", time: "4:37 PM", count: "76", cat: "new" }
]);
let chatCount = load("chatCount", msgs.length);

function drawChannels() {
  const box = $("channels-list");
  box.innerHTML = "";
  if (chatFilter !== "all" && chatFilter !== "channels") return;
  channels.forEach((c) => {
    const wrap = document.createElement("div");
    wrap.className = "stack";
    wrap.style.padding = "8px 0";
    const bn = document.createElement("div");
    bn.className = "banner";
    bn.style.background = c.url ? "url(" + JSON.stringify(c.url) + ") center/cover no-repeat" : c.theme;
    bn.textContent = c.btxt || c.name;
    const row = document.createElement("div");
    row.className = "row";
    const nm = document.createElement("span");
    nm.className = "row-title";
    nm.textContent = c.name;
    const bd = document.createElement("span");
    bd.className = "unread";
    bd.textContent = c.kind;
    row.append(nm, bd);
    wrap.append(bn, row);
    box.append(wrap);
  });
}

function drawChats() {
  const box = $("chats-list");
  box.innerHTML = "";
  if (chatFilter === "channels") return;
  msgs.filter((m) => chatFilter === "all" || m.cat === chatFilter).forEach((m) => {
    const row = document.createElement("div");
    row.className = "item";
    const ava = document.createElement("div");
    ava.className = "ava";
    ava.style.background = m.color || "#5b4bff";
    ava.textContent = m.ini || "MM";
    const body = document.createElement("div");
    body.className = "item-body";
    const t = document.createElement("div");
    t.className = "row-title";
    t.textContent = m.name;
    const s = document.createElement("div");
    s.className = "row-sub";
    s.textContent = m.text;
    body.append(t, s);
    const meta = document.createElement("div");
    meta.className = "item-meta";
    const tm = document.createElement("span");
    tm.textContent = m.time || "сейчас";
    meta.append(tm);
    if (m.count) {
      const b = document.createElement("span");
      b.className = "unread";
      b.textContent = m.count;
      meta.append(b);
    }
    row.append(ava, body, meta);
    row.onclick = () => emit("read");
    box.append(row);
  });
}

document.querySelectorAll("[data-chat-filter]").forEach((btn) => {
  btn.onclick = () => {
    chatFilter = btn.dataset.chatFilter;
    document.querySelectorAll("[data-chat-filter]").forEach((x) => x.classList.toggle("active", x === btn));
    drawChannels();
    drawChats();
  };
});

$("channel-form").onsubmit = (e) => {
  e.preventDefault();
  const name = $("ch-name").value.trim();
  if (!name) return;
  const u = $("ch-url").value.trim();
  channels.unshift({
    kind: $("ch-kind").value,
    name,
    btxt: $("ch-banner-text").value.trim(),
    theme: $("ch-theme").value,
    url: /^https?:\/\//i.test(u) ? u : ""
  });
  save("channels", channels);
  $("channel-form").reset();
  openTab("chats");
  drawChannels();
  showToast("Создано с баннером");
};

$("quick-msg-input").oninput = () => emit("typing");
$("quick-msg-form").onsubmit = (e) => {
  e.preventDefault();
  const txt = $("quick-msg-input").value.trim();
  if (!txt) return;
  msgs.unshift({ name: "Анненчик", ini: "АН", color: "#5b4bff", text: txt, time: "сейчас", count: "1", cat: "new" });
  chatCount += 1;
  save("msgs", msgs);
  save("chatCount", chatCount);
  $("quick-msg-input").value = "";
  drawChats();
  drawTag();
};

drawChannels();
drawChats();

$("toggle-cat-drawer").onclick = () => $("cat-drawer").classList.toggle("hidden");
let score = load("score", 0);
const drawScore = () => {
  $("cat-score").textContent = String(score);
  save("score", score);
};
$("cat-btn").onclick = () => { score += 1; drawScore(); };
$("cat-reset").onclick = () => { score = 0; drawScore(); };
drawScore();

$("toggle-edit-profile").onclick = () => $("profile-editor").classList.toggle("hidden");
$("open-scanner").onclick = () => $("scanner-panel").classList.toggle("hidden");

$("hide-ava").checked = load("hideAva", false);
const drawAva = () => {
  const h = $("hide-ava").checked;
  save("hideAva", h);
  $("profile-ava").classList.toggle("off", h);
  $("profile-ava").textContent = h ? "скрыто" : "🐱";
};
$("hide-ava").onchange = drawAva;
drawAva();

$("profile-banner-in").value = load("pBanner", "Баннер MinïMax");
const drawBanner = () => {
  const txt = $("profile-banner-in").value.trim() || "Баннер MinïMax";
  $("profile-banner").textContent = txt;
  save("pBanner", txt);
};
$("profile-banner-in").oninput = drawBanner;
drawBanner();

$("bio-vis").value = load("bioVis", "contacts");
$("bio-in").value = load("bioText", "");
const drawBio = () => {
  save("bioVis", $("bio-vis").value);
  save("bioText", $("bio-in").value);
  $("profile-bio-view").textContent = $("bio-vis").value === "nobody"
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
$("nick-tag-badge").textContent = active;
$("nick-tag-badge").classList.toggle("hidden", !active);
$("tag-note").textContent = active ? "Активный тег: " + active : (m === "custom" ? "Нужно 800 чатов" : "Без тега");
}
$("tag-sel").onchange = drawTag;
$("farm-btn").onclick = () => { chatCount += 100; save("chatCount", chatCount); drawTag(); };
$("buy-btn").onclick = () => {
const txt = $("custom-in").value.trim();
if (!txt) { $("tag-note").textContent = "Введи текст тега"; return; }
if (!unlocked) {
if (chatCount < 800) { $("tag-note").textContent = "Не хватает " + (800 - chatCount) + " чатов"; return; }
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
const pick = $("tier-sel").value === "random" ? keys[Math.floor(Math.random() * keys.length)] : $("tier-sel").value;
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
el.onchange = () => { perks[el.dataset.k] = el.checked; save("perks", perks); drawPerks(); };
});
drawPerks();
