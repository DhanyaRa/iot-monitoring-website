// ========== DARK MODE ==========
const dmBtn = document.getElementById("darkModeToggle");
if (dmBtn) {
  // Persist preference
  const saved = localStorage.getItem("mirhae-theme");
  if (saved === "dark") document.body.classList.add("dark-mode");

  dmBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem(
      "mirhae-theme",
      document.body.classList.contains("dark-mode") ? "dark" : "light"
    );
  });
}

// ========== REVEAL ON SCROLL ==========
function doReveal() {
  document.querySelectorAll(".reveal").forEach(el=>{
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight - 80) el.classList.add("visible");
  });
}
window.addEventListener("scroll", doReveal);
window.addEventListener("load", doReveal);

// ========== LIGHTBOX ==========
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lightboxImg");
if (lb && lbImg) {
  // Open on any element with class 'lb'
  document.addEventListener("click", (e)=>{
    const t = e.target;
    if (t && t.classList && t.classList.contains("lb")) {
      lbImg.src = t.src;
      lb.style.display = "flex";
      lb.setAttribute("aria-hidden", "false");
    }
  });
  // Close when clicking backdrop
  lb.addEventListener("click", ()=> {
    lb.style.display = "none";
    lb.setAttribute("aria-hidden", "true");
    lbImg.src = "";
  });
}

// ========== DASHBOARD: KPI COUNTERS ==========
function animateCounters() {
  document.querySelectorAll(".kpi__value").forEach(el=>{
    const target = Number(el.getAttribute("data-count") || 0);
    let current = 0;
    const step = Math.max(1, Math.ceil(target/40));
    const tick = () => {
      current += step;
      if (current >= target) {
        el.textContent = String(target);
      } else {
        el.textContent = String(current);
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  });
}
if (document.querySelector(".kpis")) {
  window.addEventListener("load", animateCounters);
}

// ========== DASHBOARD: CHART ==========
const tCtx = document.getElementById("temperatureChart");
if (tCtx && window.Chart) {
  const stroke = getComputedStyle(document.body).getPropertyValue("--brand").trim() || "#0c6cf2";
  new Chart(tCtx, {
    type: "line",
    data: {
      labels: ["09:00","09:10","09:20","09:30","09:40","09:50","10:00"],
      datasets: [{
        label: "Boiler °C",
        data: [86, 88, 89, 92, 95, 93, 90],
        borderColor: stroke,
        backgroundColor: "transparent",
        fill: false,
        tension: 0.28,
        pointRadius: 2
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: getCss("--muted") } },
        y: { min: 70, max: 110, ticks: { color: getCss("--muted") } }
      }
    }
  });
}
function getCss(v){return getComputedStyle(document.body).getPropertyValue(v).trim();}

// ========== DASHBOARD: ALERT SIMULATION ==========
const addAlertBtn = document.getElementById("addAlertBtn");
const alertsList = document.getElementById("alertsList");
if (addAlertBtn && alertsList) {
  addAlertBtn.addEventListener("click", ()=>{
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,"0");
    const mm = String(now.getMinutes()).padStart(2,"0");
    const li = document.createElement("li");
    li.className = "alerts__item err";
    li.innerHTML = `<span>${hh}:${mm}</span> Boiler temperature spike detected.`;
    alertsList.prepend(li);
  });
}

// ========== DASHBOARD: PLANT PIN POP ==========
document.querySelectorAll(".plant__pin").forEach(pin=>{
  pin.addEventListener("click", ()=>{
    const name = pin.getAttribute("data-machine") || "Machine";
    pin.textContent = "●";
    pin.style.background = "var(--ok)";
    pin.style.transform = "scale(1.05)";
    pin.style.transition = "transform .18s";
    setTimeout(()=>{ pin.style.transform = "scale(1)"; }, 180);
    // Optional toast (simple)
    toast(`${name} OK`, 1500);
  });
});
function toast(msg, ms=1400){
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.position="fixed"; t.style.bottom="70px"; t.style.left="50%"; t.style.transform="translateX(-50%)";
  t.style.background="rgba(0,0,0,.8)"; t.style.color="#fff"; t.style.padding="8px 12px"; t.style.borderRadius="10px";
  t.style.zIndex="2000"; t.style.fontWeight="700"; t.style.boxShadow="0 6px 18px rgba(0,0,0,.25)";
  document.body.appendChild(t); setTimeout(()=>t.remove(), ms);
}

// ========== CONTROLS: LEFT LIST -> RIGHT PANEL SWITCH ==========
const machineList = document.getElementById("machineList");
if (machineList) {
  machineList.addEventListener("click", (e)=>{
    const li = e.target.closest("li");
    if (!li) return;
    // set active in list
    machineList.querySelectorAll("li").forEach(n => n.classList.remove("active"));
    li.classList.add("active");
    // show panel
    const key = li.getAttribute("data-machine");
    document.querySelectorAll(".panel").forEach(p=>{
      p.classList.toggle("active", p.getAttribute("data-panel") === key);
    });
  });
  // live slider values
  bindLive("convSpeed", "convSpeedVal", v => `${v}%`);
  bindLive("armPressure", "armPressureVal", v => `${v}%`);
  bindLive("boilerTemp", "boilerTempVal", v => `${v}°C`);
  bindLive("packSeal", "packSealVal", v => `${v}°C`);
}
function bindLive(inputId, labelId, fmt){
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);
  if (!input || !label) return;
  input.addEventListener("input", ()=>{
    label.textContent = fmt(input.value);
    // sync the visual meter inside the same panel
    const panel = input.closest(".panel");
    const bar = panel ? panel.querySelector(".meter__bar") : null;
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, (input.value - input.min) / (input.max - input.min) * 100))}%`;
  });
}

// ========== CONTROLS: APPLY ALL (Modal) ==========
const applyAllBtn = document.getElementById("applyAllBtn");
const confirmModal = document.getElementById("confirmModal");
const confirmApply = document.getElementById("confirmApply");
if (applyAllBtn && confirmModal && confirmApply) {
  applyAllBtn.addEventListener("click", ()=> openModal(confirmModal));
  confirmApply.addEventListener("click", ()=>{
    closeModal(confirmModal);
    toast("Settings applied ✔️", 1600);
  });
  confirmModal.addEventListener("click", (e)=>{
    if (e.target.matches("[data-close]") || e.target === confirmModal) closeModal(confirmModal);
  });
}
function openModal(m){ m.style.display="grid"; m.setAttribute("aria-hidden","false"); }
function closeModal(m){ m.style.display="none"; m.setAttribute("aria-hidden","true"); }


