const INCIDENT_TYPES = {
  accident: {
    label: "حادث تصادم",
    icon: "💥",
    color: "#EF4444",
    response: "تم إخطار الإسعاف والشرطة — ETA 8 دقائق"
  },
  breakdown: {
    label: "عطل مركبة",
    icon: "🚗",
    color: "#F97316",
    response: "تم إرسال فريق السحب — ETA 12 دقيقة"
  },
  fire: {
    label: "حريق",
    icon: "🔥",
    color: "#DC2626",
    response: "تم إخطار المطافئ والإسعاف — ETA 6 دقائق"
  },
  flood: {
    label: "تجمع مياه",
    icon: "💧",
    color: "#3B82F6",
    response: "تم إخطار الدفاع المدني وإدارة الطرق"
  },
  obstruction: {
    label: "عائق في الطريق",
    icon: "🚧",
    color: "#EAB308",
    response: "تم إرسال فريق الصيانة — ETA 15 دقيقة"
  },
  injury: {
    label: "إصابات بشرية",
    icon: "🏥",
    color: "#7C3AED",
    response: "تم إرسال سيارات إسعاف متعددة — ETA 5 دقائق"
  }
};

const RING_ROAD_LOCATIONS = [
  { id: "L1", name: "مفرق الجيزة الجنوبي", km: "كم 0", x: 50, y: 88 },
  { id: "L2", name: "مفرق أكتوبر", km: "كم 8", x: 22, y: 72 },
  { id: "L3", name: "مفرق الهرم", km: "كم 15", x: 12, y: 50 },
  { id: "L4", name: "مفرق الوراق", km: "كم 23", x: 20, y: 28 },
  { id: "L5", name: "مفرق إمبابة", km: "كم 31", x: 38, y: 14 },
  { id: "L6", name: "مفرق مصر الجديدة", km: "كم 40", x: 62, y: 12 },
  { id: "L7", name: "مفرق المطار", km: "كم 50", x: 80, y: 26 },
  { id: "L8", name: "مفرق النزهة", km: "كم 58", x: 88, y: 50 },
  { id: "L9", name: "مفرق المعادي", km: "كم 66", x: 80, y: 72 },
  { id: "L10", name: "مفرق حلوان", km: "كم 74", x: 62, y: 88 }
];

const activeIncidents = [
  { id: 1, type: "accident", location: "L3", time: "منذ 5 دقائق", status: "نشط" },
  { id: 2, type: "breakdown", location: "L7", time: "منذ 12 دقيقة", status: "تحت المعالجة" },
  { id: 3, type: "obstruction", location: "L5", time: "منذ 28 دقيقة", status: "تم الحل" }
];

const severityColors = {
  critical: "#DC2626",
  high: "#EF4444",
  medium: "#F97316",
  low: "#EAB308"
};

const severityLabels = {
  critical: "حرج جداً",
  high: "خطير",
  medium: "متوسط",
  low: "خفيف"
};

let state = {
  screen: "home",
  uploadedImage: null,
  imageFile: null,
  analyzing: false,
  analysisResult: null,
  selectedLocation: null,
  reportSubmitted: false
};

const app = document.getElementById("app");
const navButtons = document.querySelectorAll(".nav-btn");

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setScreen(button.dataset.screen);
  });
});

function setScreen(screen) {
  state.screen = screen;
  state.reportSubmitted = false;

  if (screen !== "analyze") {
    state.analysisResult = null;
    state.uploadedImage = null;
    state.imageFile = null;
    state.selectedLocation = null;
    state.analyzing = false;
  }

  updateNav();
  render();
}

function updateNav() {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.screen === state.screen);
  });
}

function getLocationById(id) {
  return RING_ROAD_LOCATIONS.find((location) => location.id === id);
}

function getIncidentAtLocation(locationId) {
  return activeIncidents.find((incident) => incident.location === locationId);
}

function getStatusStyle(status) {
  if (status === "نشط") {
    return "background:#DC262620;color:#EF4444;";
  }

  if (status === "تحت المعالجة") {
    return "background:#F9731620;color:#F97316;";
  }

  return "background:#10B98120;color:#10B981;";
}

function render() {
  if (state.reportSubmitted && state.analysisResult && state.selectedLocation) {
    renderSuccess();
    return;
  }

  if (state.screen === "home") renderHome();
  if (state.screen === "map") renderMap();
  if (state.screen === "report") renderReport();
  if (state.screen === "analyze") renderAnalyze();
}

function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div class="hero-content">
        <div class="badge">🔴 نظام رصد الحوادث الحي</div>
        <h1><span>أمان </span><span>الطريق الدائري</span></h1>
        <p>ارفع صورة لأي حادث أو مشكلة على الطريق الدائري الأوسطي، وسيحدد الذكاء الاصطناعي الموقع ويرسل المساعدة فوراً</p>
        <div class="hero-actions">
          <button class="primary-btn" id="goReport">📸 أبلغ عن حادث الآن</button>
          <button class="secondary-btn" id="goMap">🗺️ عرض خريطة الطريق</button>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="stats-grid">
        ${renderStats()}
      </div>

      <h2 class="section-title">⚠️ الحوادث الحالية</h2>
      <div class="incidents-list">
        ${renderActiveIncidents()}
      </div>
    </section>
  `;

  document.getElementById("goReport").addEventListener("click", () => setScreen("report"));
  document.getElementById("goMap").addEventListener("click", () => setScreen("map"));
}

function renderStats() {
  const stats = [
    { val: "3", label: "حوادث نشطة الآن", icon: "🚨", color: "#EF4444" },
    { val: "74 كم", label: "طول الطريق المراقَب", icon: "🛣️", color: "#3B82F6" },
    { val: "8 دق", label: "متوسط وقت الاستجابة", icon: "⚡", color: "#10B981" },
    { val: "247", label: "بلاغ هذا الشهر", icon: "📊", color: "#8B5CF6" }
  ];

  return stats.map((stat) => `
    <div class="stat-card" style="border-color:${stat.color}30">
      <div class="stat-icon">${stat.icon}</div>
      <div class="stat-value" style="color:${stat.color}">${stat.val}</div>
      <div class="stat-label">${stat.label}</div>
    </div>
  `).join("");
}

function renderActiveIncidents() {
  return activeIncidents.map((incident) => {
    const type = INCIDENT_TYPES[incident.type];
    const location = getLocationById(incident.location);

    return `
      <div class="incident-card" style="border-color:${type.color}30">
        <span class="incident-icon">${type.icon}</span>
        <div class="incident-body">
          <div class="incident-title">${type.label}</div>
          <div class="incident-meta">${location?.name || "موقع غير محدد"} · ${incident.time}</div>
        </div>
        <div class="status-pill" style="${getStatusStyle(incident.status)}">${incident.status}</div>
      </div>
    `;
  }).join("");
}

function renderMap() {
  app.innerHTML = `
    <section class="container">
      <h2 class="page-title">🗺️ خريطة الطريق الدائري الأوسطي</h2>
      <p class="page-subtitle">مراقبة حية لجميع المفارق والمواقع على طول 74 كيلومتر</p>

      <div class="map-box">
        ${renderMapSvg()}
      </div>

      <div class="location-grid">
        ${renderLocationCards()}
      </div>
    </section>
  `;
}

function renderMapSvg() {
  return `
    <svg viewBox="0 0 100 100">
      <ellipse cx="50" cy="50" rx="40" ry="40" fill="none" stroke="#334155" stroke-width="8"></ellipse>
      <ellipse cx="50" cy="50" rx="40" ry="40" fill="none" stroke="#F97316" stroke-width="2.5" stroke-dasharray="4 2" opacity="0.6"></ellipse>
      <text x="50" y="52" text-anchor="middle" fill="#475569" font-size="5" font-weight="bold">الطريق الدائري الأوسطي</text>
      ${RING_ROAD_LOCATIONS.map((location) => {
        const incident = getIncidentAtLocation(location.id);
        const incidentType = incident ? INCIDENT_TYPES[incident.type] : null;
        const color = incidentType ? incidentType.color : "#F97316";
        const fill = incidentType ? incidentType.color : "#1E293B";
        const shortName = location.name.replace("مفرق ", "");

        return `
          <g>
            <circle cx="${location.x}" cy="${location.y}" r="3.5" fill="${fill}" stroke="${color}" stroke-width="1.5"></circle>
            ${incidentType ? `
              <circle cx="${location.x}" cy="${location.y}" r="5.5" fill="none" stroke="${color}" stroke-width="1" opacity="0.5">
                <animate attributeName="r" values="3.5;7;3.5" dur="2s" repeatCount="indefinite"></animate>
                <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite"></animate>
              </circle>
            ` : ""}
            <text x="${location.x}" y="${location.y - 5}" text-anchor="middle" fill="#94A3B8" font-size="3.2" font-weight="bold">${shortName}</text>
          </g>
        `;
      }).join("")}
    </svg>
  `;
}

function renderLocationCards() {
  return RING_ROAD_LOCATIONS.map((location) => {
    const incident = getIncidentAtLocation(location.id);
    const type = incident ? INCIDENT_TYPES[incident.type] : null;
    const dotColor = type ? type.color : "#334155";
    const metaColor = type ? type.color : "#475569";
    const borderColor = type ? `${type.color}50` : "#334155";

    return `
      <div class="location-card" style="border-color:${borderColor}">
        <div class="location-dot" style="background:${dotColor}"></div>
        <div>
          <div class="location-name">${location.name}</div>
          <div class="location-meta" style="color:${metaColor}">${type ? type.label : "لا توجد حوادث"} · ${location.km}</div>
        </div>
      </div>
    `;
  }).join("");
}

function renderReport() {
  app.innerHTML = `
    <section class="container narrow">
      <h2 class="page-title">📸 رفع صورة الحادث</h2>
      <p class="page-subtitle">ارفع صورة وسيقوم الذكاء الاصطناعي بتحليلها وتحديد الموقع والمساعدة المطلوبة</p>

      <div class="upload-box" id="uploadBox">
        <div class="upload-icon">📷</div>
        <div class="upload-title">اسحب الصورة هنا أو اضغط للرفع</div>
        <div class="upload-hint">JPG, PNG, WEBP — حتى 10MB</div>
        <input id="fileInput" type="file" accept="image/*" hidden />
      </div>

      <div class="note-box">
        💡 <strong>نصيحة:</strong> التقط صورة واضحة تُظهر المركبات المتضررة والطريق والأفق لمساعدة الذكاء الاصطناعي على تحديد الموقع بدقة
      </div>
    </section>
  `;

  const uploadBox = document.getElementById("uploadBox");
  const fileInput = document.getElementById("fileInput");

  uploadBox.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", (event) => {
    handleFile(event.target.files[0]);
  });

  uploadBox.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadBox.classList.add("drag-over");
  });

  uploadBox.addEventListener("dragleave", () => {
    uploadBox.classList.remove("drag-over");
  });

  uploadBox.addEventListener("drop", (event) => {
    event.preventDefault();
    uploadBox.classList.remove("drag-over");
    handleFile(event.dataTransfer.files[0]);
  });
}

function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    alert("من فضلك ارفع صورة فقط");
    return;
  }

  const reader = new FileReader();

  reader.onload = (event) => {
    state.uploadedImage = event.target.result;
    state.imageFile = file;
    state.screen = "analyze";
    state.analysisResult = null;
    state.selectedLocation = null;
    updateNav();
    render();
  };

  reader.readAsDataURL(file);
}

function renderAnalyze() {
  if (!state.uploadedImage) {
    setScreen("report");
    return;
  }

  app.innerHTML = `
    <section class="container medium">
      <h2 class="page-title">🔍 تحليل الصورة</h2>
      <div class="analyze-grid">
        <div>
          <div class="image-preview">
            <img src="${state.uploadedImage}" alt="Incident" />
          </div>
          ${!state.analysisResult ? `
            <button class="full-btn" id="analyzeBtn" ${state.analyzing ? "disabled" : ""}>
              ${state.analyzing ? "⏳ جاري التحليل بالذكاء الاصطناعي..." : "🤖 تحليل الصورة"}
            </button>
          ` : ""}
        </div>

        <div id="analysisPanel">
          ${renderAnalysisPanel()}
        </div>
      </div>
    </section>
  `;

  const analyzeBtn = document.getElementById("analyzeBtn");
  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", runAnalysis);
  }

  const locationSelect = document.getElementById("locationSelect");
  if (locationSelect) {
    locationSelect.addEventListener("change", (event) => {
      state.selectedLocation = getLocationById(event.target.value);
      renderAnalyze();
    });
  }

  const submitBtn = document.getElementById("submitReport");
  if (submitBtn) {
    submitBtn.addEventListener("click", submitReport);
  }
}

function renderAnalysisPanel() {
  if (state.analyzing) {
    const steps = ["تحليل محتوى الصورة", "تحديد نوع الحادث", "تحديد الموقع على الطريق", "تقييم الخطورة"];

    return `
      <div class="loading-analysis">
        <div class="big-icon">🔄</div>
        <div class="loading-title">جاري التحليل...</div>
        ${steps.map((step, index) => `
          <div class="loading-step">
            <span class="pulse-dot" style="animation-delay:${index * 0.15}s"></span>
            ${step}
          </div>
        `).join("")}
      </div>
    `;
  }

  if (!state.analysisResult) {
    return `
      <div class="empty-analysis">
        <div class="big-icon">🤖</div>
        <div style="color:#64748B">اضغط "تحليل الصورة" لبدء التشخيص الذكي</div>
      </div>
    `;
  }

  const result = state.analysisResult;
  const type = INCIDENT_TYPES[result.incidentType];
  const severityColor = severityColors[result.severity];

  return `
    <div class="result-list">
      <div class="result-card" style="border-color:${type.color}50">
        <div class="result-label">نوع الحادث</div>
        <div class="type-row">
          <span class="type-icon">${type.icon}</span>
          <div>
            <div class="type-title">${type.label}</div>
            <div class="type-severity" style="color:${severityColor}">درجة الخطورة: ${severityLabels[result.severity]}</div>
          </div>
        </div>
      </div>

      <div class="result-card">
        <div class="result-label">تفاصيل الحادث</div>
        <div class="result-description">${result.description}</div>
        <div class="result-meta-row">
          <span>المسارات المتأثرة: <strong>${result.estimatedLanes}/3</strong></span>
          <span>المركبات: <strong>${result.vehiclesInvolved}</strong></span>
        </div>
      </div>

      ${renderSuggestedLocation()}
      ${renderActions(result.immediateActions)}

      <button class="danger-btn" id="submitReport">🚨 إرسال البلاغ وطلب المساعدة</button>
    </div>
  `;
}

function renderSuggestedLocation() {
  if (!state.selectedLocation) return "";

  return `
    <div class="result-card" style="border-color:#3B82F650">
      <div class="result-label">📍 الموقع المقترح</div>
      <div class="location-title" style="color:#60A5FA">${state.selectedLocation.name}</div>
      <div class="location-km" style="color:#475569">${state.selectedLocation.km} على الطريق الدائري الأوسطي</div>
      <div class="select-row">
        أو حدد موقعاً مختلفاً:
        <select id="locationSelect">
          ${RING_ROAD_LOCATIONS.map((location) => `
            <option value="${location.id}" ${location.id === state.selectedLocation.id ? "selected" : ""}>${location.name}</option>
          `).join("")}
        </select>
      </div>
    </div>
  `;
}

function renderActions(actions = []) {
  return `
    <div class="result-card">
      <div class="result-label">الإجراءات الفورية المقترحة</div>
      ${actions.map((action, index) => `
        <div class="action-item">
          <span class="action-num">${index + 1}.</span>
          <span style="color:#CBD5E1">${action}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function runAnalysis() {
  state.analyzing = true;
  renderAnalyze();

  setTimeout(() => {
    const result = getDemoAnalysisResult();
    state.analysisResult = result;
    state.selectedLocation = getLocationById("L3");
    state.analyzing = false;
    renderAnalyze();
  }, 1500);
}

function getDemoAnalysisResult() {
  return {
    incidentType: "accident",
    severity: "high",
    description: "تم اكتشاف حادث على الطريق. يرجى تحديد الموقع يدوياً إذا كان الموقع المقترح غير دقيق.",
    suggestedLocation: "مفرق الهرم",
    immediateActions: ["إخطار الشرطة", "تأمين المنطقة", "طلب الإسعاف"],
    estimatedLanes: "2",
    vehiclesInvolved: 2
  };
}

function submitReport() {
  state.reportSubmitted = true;
  renderSuccess();
}

function renderSuccess() {
  const result = state.analysisResult;
  const type = INCIDENT_TYPES[result.incidentType];
  const reportNumber = `#SR-${Math.random().toString().slice(2, 8).toUpperCase()}`;

  app.innerHTML = `
    <section class="container narrow">
      <div class="success-card">
        <div class="success-icon">✅</div>
        <h2 class="success-title">تم إرسال البلاغ</h2>
        <p class="success-text">تم إخطار الجهات المختصة وإرسال المساعدة إلى موقعك</p>

        <div class="report-details">
          <div class="details-heading">تفاصيل البلاغ</div>
          <div class="detail-row"><span>رقم البلاغ</span><span>${reportNumber}</span></div>
          <div class="detail-row"><span>نوع الحادث</span><span>${type.label}</span></div>
          <div class="detail-row"><span>الموقع</span><span>${state.selectedLocation.name}</span></div>
          <div class="detail-row"><span>الحالة</span><span>تم الإرسال</span></div>
        </div>

        <div class="response-box" style="background:${type.color}15;border:1px solid ${type.color}40;color:${type.color}">
          ${type.response}
        </div>

        <button class="primary-btn" id="backHome">العودة للرئيسية</button>
      </div>
    </section>
  `;

  document.getElementById("backHome").addEventListener("click", () => setScreen("home"));
}

render();