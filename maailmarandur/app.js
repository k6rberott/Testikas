"use strict";

const view = document.querySelector("#view");
const sound = document.querySelector("#sound");
const key = "maailmarandur-v1";
const blank = { sound: true, done: {}, mistakes: {}, tests: {}, latestTests: {}, lessons: {} };
let state = { ...blank };
let storageError = false;
try {
  state = { ...blank, ...JSON.parse(localStorage.getItem(key)) };
} catch {
  storageError = true;
}
const note = document.querySelector("#storage-note");
function storageNotice() {
  note.textContent = storageError ? "Brauseri kohalik salvestus pole praegu saadaval." : "";
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    storageError = false;
  } catch {
    storageError = true;
  }
  storageNotice();
}
function updateSound() {
  sound.textContent = state.sound ? "♪ Heli sees" : "♪ Heli väljas";
  sound.setAttribute("aria-pressed", state.sound);
}
let audio;
function play(correct) {
  if (!state.sound) return;
  try {
    audio ||= new AudioContext();
    audio.resume().catch(() => {});
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    oscillator.frequency.setValueAtTime(correct ? 520 : 300, now);
    oscillator.frequency.setValueAtTime(correct ? 700 : 220, now + .1);
    volume.gain.setValueAtTime(.12, now);
    volume.gain.exponentialRampToValueAtTime(.001, now + .25);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .25);
  } catch {
    // Õppimine toimib ka helitoeta brauseris.
  }
}
sound.onclick = () => {
  state.sound = !state.sound;
  save();
  updateSound();
  play(true);
};
updateSound();
storageNotice();

let moduleIndex = 0;
let lesson = 0;
let session;
const moduleData = () => moodulid[moduleIndex];
const missionKey = index => moduleData().id + ":" + index;
const lessonKey = index => moduleData().id + ":" + index;
const questionKey = id => moduleData().id + ":" + id;
const medals = () => moduleData().missioonid.filter((_, index) => state.done[missionKey(index)]).length;
const mistakes = () => moduleData().kusimused.filter(([id]) => state.mistakes[questionKey(id)]);
const lessonCount = () => moduleData().tunnid.filter((_, index) => state.lessons[lessonKey(index)]).length;
const header = (title, description) => '<h1>' + title + '</h1><p class="muted">' + description + '</p>';
const link = (id, label, primary = false) => '<a class="button' + (primary ? ' primary' : '') + '" href="#' + id + '">' + label + '</a>';
const tile = (id, icon, title, text) => '<a class="card tile" href="#' + id + '"><span class="icon" aria-hidden="true">' + icon +
  '</span><h2>' + title + '</h2><p>' + text + '</p><strong>Ava →</strong></a>';
const globe = (size, attrs = "") => '<canvas width="' + size + '" height="' + size + '" ' + attrs + '>Maa gloobuse kujutis</canvas>';

function home() {
  view.innerHTML = '<section class="hero"><div><p class="eyebrow">Loodusõpetus · 4. klass</p><h1>Maailmarändur</h1><p>Keeruta gloobust, loe kaarte ja kogu rännakul medaleid.</p><div class="actions">' +
    link("opi", "Alusta õppimist", true) + '</div></div>' +
    globe(380, 'role="img" aria-label="Maa gloobus, millel on näha Euroopa ja Aafrika"') + '</section>' +
    (moodulid.length > 1 ? '<div class="actions"><label for="module">Õppemoodul</label><select id="module">' +
      moodulid.map((item, i) => '<option value="' + i + '"' + (i === moduleIndex ? ' selected' : '') + '>' + item.nimi + '</option>').join("") + '</select></div>' : '') +
    '<section class="section"><h2>' + moduleData().nimi + '</h2><p class="muted">Õpitud teemasid ' + lessonCount() + ' / ' +
    moduleData().tunnid.length + ' · Medaleid ' + medals() + ' / ' + moduleData().missioonid.length +
    ' · Kordamist ootab ' + mistakes().length + '</p><div class="grid">' +
    tile("seiklus", "⚑", "Seiklus", "Täida missioonid ja ava järgmine tase.") +
    tile("gloobus", "◉", "Gloobus", "Uuri Maad eri külgedelt.") +
    tile("labor", "◇", "Kaardilabor", "Leia suund ja mõõda vahemaad.") +
    tile("too", "✓", "Kontrolltöö", "Proovi, kui palju oskad.") +
    tile("korda", "↻", "Kordamine", "Harjuta küsimusi, mis läksid valesti.") + '</div></section>';
  joonistaMaa(view.querySelector("canvas"), 12, 20, true);
  const select = view.querySelector("#module");
  if (select) select.onchange = () => {
    moduleIndex = Number(select.value);
    lesson = 0;
    home();
    view.querySelector("#module").focus();
  };
}

function study(focusTab = false) {
  const [title, text, caption, art] = moduleData().tunnid[lesson];
  const pictures = {
    gloobus: globe(260, 'role="img" aria-label="Maa kerakujuline mudel"'),
    jooned: globe(260, 'role="img" aria-label="Gloobus, kollane ekvaator ja roosa meridiaan"'),
    atlas: '<div class="atlas-page"><strong>Atlase sisukord</strong><ol><li>Maailma kaart</li><li>Euroopa kaart</li><li>Eesti kaart</li></ol></div>',
    legend: '<div class="symbols"><span><strong>●</strong>Küla</span><span><strong>▲</strong>Mets</span><span><strong>≈</strong>Järv</span></div>',
    ilmakaared: '<div aria-hidden="true" style="font-size:1.4rem">P<br>L ← ✦ → I<br>Lõ</div>',
    moot: '<div class="scale-bar" aria-hidden="true"></div>'
  };
  view.innerHTML = header("Õpi", "Vali teema ja vaata näidet.") + '<div class="actions tabs" aria-label="Teemad">' +
    moduleData().tunnid.map(([name], index) => '<button data-lesson="' + index + '" aria-pressed="' + (lesson === index) +
      '">' + name + (state.lessons[lessonKey(index)] ? ' ✓' : '') + '</button>').join("") + '</div>' +
    '<article class="card visual"><div><h2>' + title + '</h2><p>' + text + '</p><div class="actions">' +
    '<button class="primary" id="learned">' + (state.lessons[lessonKey(lesson)] ? '✓ Õpitud' : 'Märgi õpituks') + '</button>' +
    (lesson + 1 < moduleData().tunnid.length ? '<button id="next-lesson">Järgmine teema →</button>' : link("seiklus", "Mine seiklema")) +
    '</div></div><div class="illustration">' + (pictures[art] || "") + '<div>' + caption + '</div></div></article>';
  const canvas = view.querySelector("canvas");
  if (canvas) joonistaMaa(canvas, art === "jooned" ? 0 : 20, 12, art === "jooned");
  view.querySelectorAll("[data-lesson]").forEach(button => {
    button.onclick = () => { lesson = Number(button.dataset.lesson); study(true); };
  });
  const mark = view.querySelector("#learned");
  mark.onclick = () => {
    state.lessons[lessonKey(lesson)] = true;
    save();
    study();
    view.querySelector("#learned").focus();
  };
  const next = view.querySelector("#next-lesson");
  if (next) next.onclick = () => { lesson++; study(true); };
  if (focusTab) view.querySelector('[aria-pressed="true"]').focus();
}

function adventure() {
  view.innerHTML = header("Seiklus", "Iga missioon annab medali, kui vastad vähemalt 75% küsimustest õigesti.") +
    '<p><strong>Medalid ' + medals() + ' / ' + moduleData().missioonid.length + '</strong></p><div class="grid">' +
    moduleData().missioonid.map(({ nimi, kirjeldus }, index) => {
      const won = state.done[missionKey(index)];
      const locked = index > 0 && !state.done[missionKey(index - 1)];
      return '<article class="card"><p class="eyebrow">Tase ' + (index + 1) + (won ? ' · 🏅 Medal käes' : '') +
        '</p><h2>' + nimi + '</h2><p>' + kirjeldus + '</p><button class="primary" data-mission="' + index + '"' +
        (locked ? ' disabled' : '') + '>' + (locked ? '🔒 Lukus' : won ? 'Mängi uuesti' : 'Alusta missiooni') + '</button></article>';
    }).join("") + '</div>';
  view.querySelectorAll("[data-mission]").forEach(button => {
    button.onclick = () => {
      const index = Number(button.dataset.mission);
      const mission = moduleData().missioonid[index];
      start("seiklus", moduleData().kusimused.filter(item => mission.teemad.includes(item[1])), mission.nimi, index);
    };
  });
}

function test() {
  const best = state.tests[moduleData().id];
  const latest = state.latestTests[moduleData().id];
  const count = Math.min(10, moduleData().kusimused.length);
  view.innerHTML = header("Kontrolltöö", "Vasta " + count + " küsimusele. Tulemuse ja selgitused saad pärast viimast vastust.") +
    '<div class="card"><p>' + (best ? 'Parim tulemus ' + best.correct + ' / ' + best.total + '.' : 'Selles moodulis pole veel kontrolltööd tehtud.') +
    '</p>' + (latest ? '<p>Viimane tulemus ' + latest.correct + ' / ' + latest.total + '.</p>' : '') + '<button id="start-test" class="primary">Alusta kontrolltööd</button></div>';
  view.querySelector("#start-test").onclick = () => {
    const bank = shuffle(moduleData().kusimused);
    const topics = new Set();
    const selected = bank.filter(([, topic]) => {
      if (topics.has(topic)) return false;
      topics.add(topic);
      return true;
    });
    const items = shuffle(selected).concat(bank.filter(item => !selected.includes(item)));
    start("too", items.slice(0, count), "Kontrolltöö");
  };
}

function review() {
  const items = mistakes();
  view.innerHTML = header("Kordamine", items.length ?
    "Kui vastad siin õigesti, kaob see küsimus kordamisnimekirjast." : "Sul pole praegu ühtegi küsimust, mis vajaks kordamist.") +
    (items.length ? '<div class="card"><p>Küsimusi ootel ' + items.length + '.</p><button id="start-review" class="primary">Alusta kordamist</button></div>' :
      link("seiklus", "Mine seiklema", true));
  const button = view.querySelector("#start-review");
  if (button) button.onclick = () => start("korda", items, "Kordamine");
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function start(mode, items, title, mission) {
  session = {
    mode, title, mission, index: 0, responses: [],
    items: shuffle(items).map(([id, , question, answers, explanation]) => ({
      id, question, explanation, answers, order: shuffle(answers.map((_, i) => i))
    }))
  };
  question();
  view.focus();
}

function question() {
  const { items, index, title, mode } = session;
  const item = items[index];
  view.innerHTML = header(title, "Küsimus " + (index + 1) + " / " + items.length) +
    '<progress aria-label="Vastatud küsimused" value="' + index + '" max="' + items.length + '"></progress>' +
    '<section class="card"><h2>' + item.question + '</h2><div aria-label="Vastused">' +
    item.order.map(i => '<button class="answer" data-answer="' + i + '">' + item.answers[i] + '</button>').join("") +
    '</div><div id="feedback" aria-live="polite"></div><div class="actions"><button class="primary" id="continue" disabled>' +
    (index + 1 === items.length ? "Vaata tulemust" : "Järgmine küsimus →") + '</button></div></section>';
  const buttons = view.querySelectorAll("[data-answer]");
  const next = view.querySelector("#continue");
  buttons.forEach(button => {
    button.onclick = () => {
      const choice = Number(button.dataset.answer);
      const correct = choice === 0;
      session.responses.push(choice);
      const id = questionKey(item.id);
      if (!correct) state.mistakes[id] = true;
      if (correct && mode === "korda") delete state.mistakes[id];
      save();
      buttons.forEach(option => {
        option.disabled = true;
        if (mode !== "too" && option.dataset.answer === "0") option.classList.add("good");
      });
      if (mode !== "too") {
        if (!correct) button.classList.add("bad");
        view.querySelector("#feedback").innerHTML = '<div class="notice ' + (correct ? 'good' : 'bad') + '"><strong>' +
          (correct ? "Õige!" : "Seekord läks valesti.") + '</strong> ' + item.explanation + '</div>';
        play(correct);
      } else {
        view.querySelector("#feedback").textContent = "Vastus salvestatud.";
      }
      next.disabled = false;
      next.focus();
    };
  });
  next.onclick = () => {
    session.index++;
    if (session.index === session.items.length) finish();
    else question();
    view.focus();
  };
}

function finish() {
  const { mode, mission, items, responses } = session;
  const total = items.length;
  const correct = responses.filter(answer => answer === 0).length;
  let summary = "";
  if (mode === "seiklus") {
    const passed = correct / total >= .75;
    if (passed) state.done[missionKey(mission)] = true;
    summary = passed ? "🏅 Missioon täidetud! Sinu medal on salvestatud." :
      "Medali teenimiseks vasta õigesti vähemalt " + Math.ceil(total * .75) + " küsimusele.";
  } else if (mode === "too") {
    const best = state.tests[moduleData().id];
    state.latestTests[moduleData().id] = { correct, total };
    if (!best || correct / total >= best.correct / best.total) state.tests[moduleData().id] = { correct, total };
    summary = "Vaata allpool oma vastuseid ja selgitusi.";
  } else {
    summary = mistakes().length ? "Kordamist ootab veel " + mistakes().length + " küsimust." : "Kõik ootel küsimused on korratud!";
  }
  save();
  view.innerHTML = header("Tulemus", summary) + '<div class="card"><h2>' + correct + ' / ' + total +
    ' õiget vastust</h2><div class="actions"><button id="return-mode" class="primary">' +
    ({ seiklus: "Tagasi missioonide juurde", too: "Tagasi kontrolltöö juurde", korda: "Tagasi kordamise juurde" })[mode] + '</button>' +
    (mode !== "korda" && mistakes().length ? link("korda", "Korda valesid vastuseid") : '') + '</div></div>' +
    '<div class="grid">' + items.map((item, i) => '<article class="card"><h3>' + item.question + '</h3>' +
      '<p>Sinu vastus <strong>' + item.answers[responses[i]] + '</strong></p>' +
      (responses[i] === 0 ? '<p>✓ Õige</p>' : '<p>Õige vastus <strong>' + item.answers[0] + '</strong></p>') +
      '<p>' + item.explanation + '</p></article>').join("") + '</div>';
  view.querySelector("#return-mode").onclick = render;
  session = undefined;
}

function interactiveGlobe() {
  view.innerHTML = header("Gloobus", "Lohista gloobust või kasuta nooleklahve ja pööramisnuppe.") +
    '<div class="card globe-panel">' + globe(420, 'tabindex="0" aria-label="Pööratav gloobus" aria-describedby="globe-position"') +
    '<p id="globe-position" aria-live="polite"></p><div class="actions">' +
    '<button data-turn="-30" aria-label="Pööra läände">←</button><button data-tilt="20" aria-label="Pööra põhja">↑</button>' +
    '<button data-tilt="-20" aria-label="Pööra lõunasse">↓</button><button data-turn="30" aria-label="Pööra itta">→</button>' +
    '<button id="globe-home">Algvaade</button><label><input id="lines" type="checkbox" checked> Näita kujuteldavaid jooni</label></div>' +
    '<p class="section" id="line-key">🟡 Ekvaator · 🩷 Nullmeridiaan ja 180° meridiaan</p></div>';
  const canvas = view.querySelector("canvas");
  const lines = view.querySelector("#lines");
  const position = view.querySelector("#globe-position");
  let lon = 0;
  let lat = 18;
  let pointer;
  let pending = false;

  function draw() {
    pending = false;
    joonistaMaa(canvas, lon, lat, lines.checked);
    position.textContent = "Vaate keskpunkt " + Math.round(Math.abs(lat)) + "° " + (lat < 0 ? "lõunas" : "põhjas") +
      ", " + Math.round(Math.abs(lon)) + "° " + (lon < 0 ? "läänes" : "idas") + ".";
    view.querySelector("#line-key").hidden = !lines.checked;
  }
  function turn(dx, dy) {
    lon = ((lon + dx + 180) % 360 + 360) % 360 - 180;
    lat = Math.max(-90, Math.min(90, lat + dy));
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => { if (canvas.isConnected) draw(); });
    }
  }
  canvas.onpointerdown = event => {
    if (pointer) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  canvas.onpointermove = event => {
    if (pointer?.id !== event.pointerId) return;
    turn((pointer.x - event.clientX) * .5, (event.clientY - pointer.y) * .5);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  };
  canvas.onlostpointercapture = () => { pointer = undefined; };
  canvas.onkeydown = event => {
    const steps = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 15], ArrowDown: [0, -15] };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    turn(...steps[event.key]);
  };
  view.querySelectorAll("[data-turn], [data-tilt]").forEach(button => {
    button.onclick = () => turn(Number(button.dataset.turn || 0), Number(button.dataset.tilt || 0));
  });
  view.querySelector("#globe-home").onclick = () => { turn(-lon, 18 - lat); };
  lines.onchange = () => turn(0, 0);
  draw();
}

function lab() {
  const options = Object.entries(kohad).map(([id, { nimi }]) => '<option value="' + id + '">' + nimi + '</option>').join("");
  view.innerHTML = header("Kaardilabor", "Vali kaks kohta Rändurisaarel. Ühe kaardiruudu külg tähistab 1 km.") +
    '<div class="card"><h2>Rändurisaare harjutuskaart</h2>' +
    '<canvas class="map" width="570" height="395" role="img" aria-label="Kase külast neli ruutu idas on Saariku mets. Metsast kolm ruutu lõunas on Sinijärv.">Rändurisaare kaart.</canvas>' +
    '<div class="actions" aria-label="Kaardi legend"><strong>Legend</strong><span>● Küla</span><span>▲ Mets</span><span>≈ Järv</span></div>' +
    '<div class="actions"><label for="origin">Alguskoht</label><select id="origin">' + options +
    '</select><label for="destination">Sihtkoht</label><select id="destination">' + options + '</select></div>' +
    '<p id="distance" class="notice good" aria-live="polite"></p>' +
    '<form id="lab-task"><fieldset><legend>Proovi ise</legend><p id="task-prompt"></p>' +
    '<div class="actions"><label for="guess">Vahemaa kilomeetrites</label><input id="guess" type="number" min="0" required>' +
    '<button class="primary" type="submit">Kontrolli</button><button id="new-task" type="button">Uus ülesanne</button></div>' +
    '<p id="lab-feedback" aria-live="polite"></p></fieldset></form></div>';
  const origin = view.querySelector("#origin");
  const destination = view.querySelector("#destination");
  const canvas = view.querySelector("canvas");
  const distance = view.querySelector("#distance");
  const field = view.querySelector("#guess");
  const feedback = view.querySelector("#lab-feedback");
  const prompt = view.querySelector("#task-prompt");
  const tasks = [
    ["kask", "saar", 4, "Loe ruute piki üht rida."],
    ["saar", "vesi", 3, "Loe ruute piki üht veergu."],
    ["vesi", "saar", 3, "Loe ruute piki üht veergu."]
  ];
  let taskIndex = 0;
  destination.value = "saar";

  function measure() {
    const start = kohad[origin.value];
    const end = kohad[destination.value];
    joonistaKaart(canvas, origin.value, destination.value);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    if (!dx && !dy) {
      distance.textContent = "Vali kaks eri kohta.";
      return;
    }
    const northSouth = dy < 0 ? "põhja" : "lõuna";
    const eastWest = dx < 0 ? "lääne" : "ida";
    const direction = dy && dx ? { põhjaida: "kirdes", põhjalääne: "loodes", lõunaida: "kagus", lõunalääne: "edelas" }[northSouth + eastWest] :
      dy ? northSouth + "s" : eastWest + "s";
    const length = Math.hypot(dx, dy).toLocaleString("et");
    distance.textContent = "Sirgjooneline vahemaa " + length + " km. Sihtkoht asub alguskohast " + direction + ".";
  }
  function setTask() {
    const [from, to] = tasks[taskIndex];
    prompt.textContent = "Mitu kilomeetrit on kaardil nende kohtade vahel? " + kohad[from].nimi + " → " + kohad[to].nimi;
    field.value = "";
    feedback.textContent = "";
  }
  origin.onchange = destination.onchange = measure;
  view.querySelector("#new-task").onclick = () => {
    taskIndex = (taskIndex + 1) % tasks.length;
    setTask();
    field.focus();
  };
  view.querySelector("#lab-task").onsubmit = event => {
    event.preventDefault();
    const [, , answer, hint] = tasks[taskIndex];
    const correct = field.valueAsNumber === answer;
    feedback.textContent = correct ? "Õige! Vahemaa on " + answer + " km." : "Proovi uuesti. " + hint;
    play(correct);
  };
  measure();
  setTask();
}

const pages = { algus: home, opi: study, seiklus: adventure, gloobus: interactiveGlobe, labor: lab, too: test, korda: review };
function render() {
  const id = location.hash.slice(1);
  const page = Object.hasOwn(pages, id) ? id : "algus";
  session = undefined;
  document.querySelectorAll("#nav a").forEach(anchor => {
    if (anchor.hash === "#" + page) anchor.setAttribute("aria-current", "page");
    else anchor.removeAttribute("aria-current");
  });
  pages[page]();
  view.focus();
}
window.addEventListener("hashchange", render);
document.querySelector(".top").addEventListener("click", event => {
  const anchor = event.target.closest("a");
  if (anchor?.hash === location.hash) render();
});
document.querySelector("#nav").addEventListener("click", event => {
  const anchor = event.target.closest("a");
  if (anchor?.hash === location.hash) render();
});
render();
