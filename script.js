const boot=document.getElementById('boot'),enter=document.getElementById('enterBtn'),nav=document.getElementById('nav');
enter.onclick=()=>{boot.classList.add('hide');sessionStorage.setItem('vexryn-entered','1')};
if(sessionStorage.getItem('vexryn-entered'))boot.classList.add('hide');
document.getElementById('menuBtn').onclick=()=>nav.classList.toggle('open');
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>nav.classList.remove('open'));
const glow=document.getElementById('cursorGlow');
addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});
const obs=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('visible')),{threshold:.1});
document.querySelectorAll('.reveal').forEach(e=>obs.observe(e));
const modal=document.getElementById('modal'),title=document.getElementById('modalTitle');
document.querySelectorAll('.tile').forEach(t=>t.onclick=()=>{title.textContent=t.dataset.title;modal.classList.add('open')});
document.getElementById('close').onclick=()=>modal.classList.remove('open');
modal.onclick=e=>{if(e.target===modal)modal.classList.remove('open')};
document.getElementById('year').textContent=new Date().getFullYear();

// ===== VEXRYN V3 CONFIG =====
// Only set this when a fixture is confirmed. Example shape:
// { startsAt: "YYYY-MM-DDTHH:MM:SS+02:00", opponent: "...", tournament: "...", format: "CS2 // BO3" }
const NEXT_FIXTURE = null;

const playerSetups = {
  xyloo: {
    name: "XYLOO",
    gear: [
      ["MOUSE", "Logitech G Pro X2 Superstrike"],
      ["KEYBOARD", "Keychron H2 HE"],
      ["MONITOR", "AOC 310HZ"],
      ["HEADSET", "Logitech G522"],
      ["IEM", "Shure SE215"],
      ["MIC", "Fifine"],
      ["RESOLUTION", "1280 × 960"],
      ["DPI / SENS", "400 / 1.0"]
    ]
  },
  piesang: { 
    name:"PIESANG", 
    gear:[
      ["MOUSE","Corsair Harpoon RGB Wireless"],
      ["KEYBOARD","Reddragon 80%"],
      ["MONITOR","Dell S2721"],
      ["HEADSET","Logitech G733"],
      ["RESOLUTION","1280 × 960"],
      ["DPI / SENS","400 / 0.75"]
    ] 
  },
  vortexxxx: { 
    name:"VORTEXXXX", 
    gear:[
      ["MOUSE","Glorius Model O Pro"],
      ["KEYBOARD","Gamdias Hermes P3 RGB"],
      ["MONITOR","Dell SE2416H"],
      ["HEADSET","Skullcandy Evo"],
      ["RESOLUTION","1280 × 960"],
      ["DPI / SENS","800 / 0.7"]
    ] 
  },
  madkmc: { 
    name:"MADKMC-", 
    gear:[
      ["MOUSE","Logitech G502 HERO"],
      ["KEYBOARD","Steelseries Apex 100"],
      ["MONITOR","Viewsonic VX2458 144HZ"],
      ["HEADSET","Steelseries Arctis 7P+"],
      ["RESOLUTION","1920x1080"],
      ["DPI / SENS","1600/1.00"]
    ] 
  },
  an4vr1n: { 
    name:"AN4VR1N", 
    gear:[
      ["MOUSE","Steelseries Rival 3"],
      ["KEYBOARD","Logitech G213"],
      ["MONITOR","DELL SE2426HG 240HZ"],
      ["HEADSET","Logitech G733"],
      ["RESOLUTION","1920x1080"],
      ["DPI / SENS","700/1.0"]
    ] 
  }
};

const playerProfiles = {
  xyloo: {
    name: "XYLOO",
    number: "18",
    role: "RIFLER // SOUTH AFRICA",
    image: "assets/Edwin.png"
  },

  piesang: {
    name: "PIESANG",
    number: "02",
    role: "PLAYER // SOUTH AFRICA",
    image: "assets/Gavin.png"
  },

  vortexxxx: {
    name: "VORTEXXXX",
    number: "03",
    role: "PLAYER // SOUTH AFRICA",
    image: "assets/Xavier.png"
  },

  madkmc: {
    name: "MADKMC-",
    number: "04",
    role: "PLAYER // SOUTH AFRICA",
    image: "assets/Kaylen.png"
  },

  an4vr1n: {
    name: "AN4VR1N",
    number: "05",
    role: "PLAYER // SOUTH AFRICA",
    image: "assets/Tiaan.png"
  }
};

function initMatchCenter(fixture){
  if (!fixture?.opponent || !fixture.tournament || !fixture.format || !fixture.startsAt) return;
  const starts = Date.parse(fixture.startsAt);
  if (!Number.isFinite(starts) || starts <= Date.now()) return;

  const notice = document.getElementById("fixtureNotice");
  const confirmed = document.getElementById("confirmedFixture");
  const date = document.getElementById("fixtureDate");
  let timer;
  date.dateTime = fixture.startsAt;
  date.textContent = new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Johannesburg"
  }).format(starts) + " SAST";
  document.getElementById("fixtureOpponent").textContent = fixture.opponent;
  document.getElementById("fixtureTournament").textContent = fixture.tournament;
  document.getElementById("fixtureFormat").textContent = fixture.format;

  function update(){
    const diff = starts - Date.now();
    if (diff <= 0){
      confirmed.hidden = true;
      notice.hidden = false;
      clearInterval(timer);
      return;
    }
    const secondsLeft = Math.ceil(diff / 1000);
    const units = {
      days: Math.floor(secondsLeft / 86400),
      hours: Math.floor(secondsLeft / 3600) % 24,
      minutes: Math.floor(secondsLeft / 60) % 60,
      seconds: secondsLeft % 60
    };
    for (const [id, value] of Object.entries(units)){
      document.getElementById(id).textContent = String(value).padStart(2, "0");
    }
  }

  notice.hidden = true;
  confirmed.hidden = false;
  timer = setInterval(update, 1000);
  update();
}
initMatchCenter(NEXT_FIXTURE);

function renderSetup(key){
  const p=playerSetups[key], grid=document.getElementById("gearGrid");
  document.getElementById("setupPlayer").textContent=p.name+" // LOADOUT";
  grid.innerHTML=p.gear.map(([label,value])=>`<div class="gear"><small>${label}</small><strong>${value}</strong></div>`).join("");
}
renderSetup("xyloo");
document.querySelectorAll("#setupTabs button").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll("#setupTabs button").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active"); renderSetup(btn.dataset.player);
}));

const vexCursor=document.getElementById("vexCursor");
addEventListener("mousemove",e=>{vexCursor.style.left=e.clientX+"px";vexCursor.style.top=e.clientY+"px"});
document.querySelectorAll("a,button,.player,.highlight").forEach(el=>{
  el.addEventListener("mouseenter",()=>vexCursor.classList.add("hover"));
  el.addEventListener("mouseleave",()=>vexCursor.classList.remove("hover"));
});

// Subtle random electrical pulse. Purely visual.
const lightning=document.getElementById("lightning");
function scheduleLightning(){
  const wait=7000+Math.random()*13000;
  setTimeout(()=>{lightning.classList.remove("flash"); void lightning.offsetWidth; lightning.classList.add("flash"); scheduleLightning()},wait);
}
scheduleLightning();

// ===== LEETIFY API =====
let leetifyPlayerData = {};
let activeProfileKey = null;
const STATS_ENDPOINT = ""; // Set to the deployed Worker URL ending in /stats.
const playerKeys = ["xyloo","piesang","vortexxxx","madkmc","an4vr1n"];
let statsLoading = false;
let refreshTimer;
let expiresAt = 0;
try { localStorage.removeItem("vexryn-leetify-stats"); } catch {}
const metric = (n, fn) => typeof n === "number" && Number.isFinite(n) ? fn(n) : "—";
function displayLeetifyPlayer(key, data) {
  const fields = {
    leetify: metric(data?.ranks?.leetify,n=>n.toFixed(2)),
    winrate: metric(data?.winrate,n=>(n*100).toFixed(1)+"%"),
    aim: metric(data?.rating?.aim,n=>n.toFixed(1)),
    premier: metric(data?.ranks?.premier,n=>n.toLocaleString())
  };
  for (const [field,value] of Object.entries(fields)) {
    const target=document.getElementById(key+"-"+field);
    if(target) target.textContent=value;
  }
}
function renderStats(players) {
  leetifyPlayerData=players;
  for(const key of playerKeys) displayLeetifyPlayer(key,players[key]);
  if(activeProfileKey) openPlayerProfile(activeProfileKey);
}
function setStatsStatus(message) {
  const el=document.getElementById("playerStatsStatus");
  if(el) el.textContent=message;
}
async function loadVexrynStats(){
  if(statsLoading) return;
  statsLoading=true;
  clearTimeout(refreshTimer);
  if(Date.now()>=expiresAt) renderStats({});
  setStatsStatus("Loading player stats…");
  try {
    if(!STATS_ENDPOINT) throw new Error("Not configured");
    const r=await fetch(STATS_ENDPOINT,{cache:"no-store",signal:AbortSignal.timeout(15000)});
    if(!r.ok) throw new Error("Stats temporarily unavailable");
    const data=await r.json();
    const deadline=Date.parse(data.expiresAt), now=Date.now();
    if(!Number.isFinite(deadline)||deadline<=now||deadline-now>1800000) throw new Error("Invalid or expired stats");
    expiresAt=deadline;
    const players=Object.fromEntries(playerKeys.filter(k=>data.players?.[k] && typeof data.players[k]==="object").map(k=>[k,data.players[k]]));
    renderStats(players);
    const count=Object.keys(players).length;
    const time=new Date(data.fetchedAt).toLocaleString("en-ZA",{timeZone:"Africa/Johannesburg",hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"});
    setStatsStatus(count ? count+"/5 profiles available · updated "+time+" SAST" : "Player stats temporarily unavailable");
    refreshTimer=setTimeout(loadVexrynStats,Math.max(1000,expiresAt-Date.now()));
  } catch {
    if(Date.now()>=expiresAt) renderStats({});
    setStatsStatus("Player stats temporarily unavailable. Retrying shortly.");
    refreshTimer=setTimeout(loadVexrynStats,Math.max(1000,Math.min(60000,expiresAt-Date.now()>0?expiresAt-Date.now():60000)));
  } finally { statsLoading=false; }
}
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden && Date.now()>=expiresAt) loadVexrynStats();
});
// ===== PLAYER DOSSIER =====

const playerModal = document.getElementById("playerModal");
const playerModalClose = document.getElementById("playerModalClose");

function openPlayerProfile(key) {

  const player = playerProfiles[key];
  const setup = playerSetups[key];

  if (!player) return;
  activeProfileKey = key;

  document.getElementById("profileName").textContent = player.name;
  document.getElementById("profileNumber").textContent = `#${player.number}`;
  document.getElementById("profileRole").textContent = player.role;

  const image = document.getElementById("profileImage");
  image.src = player.image;
  image.alt = player.name;

  // Reuse the Leetify stats already displayed in the leaderboard
  document.getElementById("profileLeetify").textContent =
    document.getElementById(`${key}-leetify`)?.textContent || "—";

  document.getElementById("profileWinrate").textContent =
    document.getElementById(`${key}-winrate`)?.textContent || "—";

  document.getElementById("profileAim").textContent =
    document.getElementById(`${key}-aim`)?.textContent || "—";

  document.getElementById("profilePremier").textContent =
    document.getElementById(`${key}-premier`)?.textContent || "—";

    // ===== ANIMATED PERFORMANCE =====

// ===== ANIMATED LEETIFY PERFORMANCE =====

const leetifyData = leetifyPlayerData[key];

const faceitLevel = leetifyData?.ranks?.faceit;

document.getElementById("profileFaceit").textContent =
    faceitLevel != null
        ? `LVL ${faceitLevel}`
        : "—";

function animatePerformanceBar(barId, valueId, value) {

    const bar = document.getElementById(barId);
    const valueElement = document.getElementById(valueId);

    bar.style.width = "0%";

    if (value == null || Number.isNaN(Number(value))) {
        valueElement.textContent = "—";
        return;
    }

    const score = Number(value);

    valueElement.textContent = score.toFixed(1);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {

            bar.style.width =
                `${Math.min(Math.max(score, 0), 100)}%`;

        });
    });
}

animatePerformanceBar(
    "profileAimBar",
    "profileAimBarValue",
    leetifyData?.rating?.aim
);

animatePerformanceBar(
    "profilePositioningBar",
    "profilePositioningBarValue",
    leetifyData?.rating?.positioning
);

animatePerformanceBar(
    "profileUtilityBar",
    "profileUtilityBarValue",
    leetifyData?.rating?.utility
);


  // Load player hardware
  const gearContainer = document.getElementById("profileGear");

  gearContainer.innerHTML = setup
    ? setup.gear.map(([label, value]) => `
        <div class="profile-gear-item">
          <small>${label}</small>
          <strong>${value}</strong>
        </div>
      `).join("")
    : "";

  playerModal.classList.add("open");

  document.body.style.overflow = "hidden";
}

function closePlayerProfile() {
  activeProfileKey = null;
  playerModal.classList.remove("open");
  document.body.style.overflow = "";
}

document.querySelectorAll(".player[data-player]").forEach(card => {

  card.addEventListener("click", () => {
    openPlayerProfile(card.dataset.player);
  });

});

playerModalClose.addEventListener("click", closePlayerProfile);

playerModal.addEventListener("click", event => {
  if (event.target === playerModal) {
    closePlayerProfile();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closePlayerProfile();
  }
});

loadVexrynStats();
