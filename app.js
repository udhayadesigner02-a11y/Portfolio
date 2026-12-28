(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // DOM References
  const scrollSpace = document.getElementById("journey-scroll-space");
  const courseTrack = document.getElementById("course-track");
  const trackUpper = document.getElementById("track-upper");
  const holeCupWrap = document.getElementById("hole-cup-wrap");
  const cupRipple = document.getElementById("cup-ripple");
  const contactFinale = document.getElementById("contact-finale");

  const skillsContainer = document.getElementById("skills-cards");
  const projectsContainer = document.getElementById("projects-cards");
  const expContainer = document.getElementById("experience-cards");
  const flagsLayer = document.getElementById("course-flags-layer");

  const golfBallBtn = document.getElementById("golf-ball-btn");
  const mobilePrevBtn = document.getElementById("mobile-card-prev");
  const mobileNextBtn = document.getElementById("mobile-card-next");
  const golfCanvas = document.getElementById("golf-3d-canvas");
  const confettiCanvas = document.getElementById("confetti-canvas");

  const modalBackdrop = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");

  // Layout & Scroll State
  const STRIKE_SCROLL_PX = 340; // Dedicated scroll distance so stick hits ball BEFORE ball launches
  const ORTHO_HALF_H = 2.45;
  let lastCanvasW = 0;
  let lastCanvasH = 0;
  let maxPan = 1;
  let teeWorldCenterX = 330;
  let cupWorldCenterX = 4800;
  let projectsStartX = 2000;
  let contactStartX = 4400;
  let cardEntries = [];
  let stationTargets = {};
  const mobileLayout = window.matchMedia("(max-width: 820px)");
  let mobileStops = [];
  let mobileSnapLayer = null;
  let mobileStepTarget = null;
  let mobileStepUntil = 0;

  let targetScroll = 0;
  let currentScroll = 0;
  let activeTheme = "light";
  let hasDroppedInCup = false;
  let hasFiredConfetti = false;
  let rafId = null;

  /* =========================================================
     1. HYDRATE PORTFOLIO DATA (UDHAYA KUMAR)
     ========================================================= */
  function hydrateProfile() {
    const { profile, contact } = data;
    document.title = `${profile.name} — Interactive 3D Golf Portfolio`;
    document.getElementById("nav-brand").textContent = profile.name;

    const navResume = document.getElementById("nav-resume");
    navResume.href = profile.resumeUrl;
    navResume.setAttribute("download", profile.resumeFilename);

    document.getElementById("hero-headline").textContent = profile.headline;
    document.getElementById("hero-role-text").textContent = profile.currentRole;
    document.getElementById("hero-intro-copy").textContent = profile.introSummary;

    document.getElementById("contact-kicker").textContent = contact.kicker;
    document.getElementById("contact-preheading").textContent = contact.preheading;
    document.getElementById("contact-heading").textContent = contact.heading;

    const emailEl = document.getElementById("contact-email");
    emailEl.textContent = contact.email;
    emailEl.href = `mailto:${contact.email}`;

    const socialContainer = document.getElementById("contact-social-links");
    socialContainer.innerHTML = "";
    contact.links.forEach((link) => {
      const a = document.createElement("a");
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = link.label;
      socialContainer.appendChild(a);
    });
  }

  function renderCards() {
    // 1. 4 Core-Skills Cards (Light Theme, Pastel Gradients, 20px Padding)
    skillsContainer.innerHTML = "";
    data.skills.forEach((group, idx) => {
      const card = document.createElement("article");
      card.className = `card-surface skills-card skills-card--${group.theme || "green"} journey-card`;
      card.dataset.stagger = String(idx);
      card.innerHTML = `
        <div class="card-kicker-stack">
          <span class="card-kicker-top">${group.yardage}</span>
          <span class="card-kicker-sub">${group.status}</span>
        </div>
        <h3 class="card-heading">${group.category}</h3>
        <p class="card-desc">${group.summary}</p>
        <div class="chip-row">
          ${group.items.map((skill) => `<span class="skill-chip">${skill}</span>`).join("")}
        </div>
      `;
      skillsContainer.appendChild(card);
    });

    // 2. 4 Project Cards (Dark Theme) — First Image as Thumbnail
    projectsContainer.innerHTML = "";
    data.projects.forEach((project, idx) => {
      const card = document.createElement("article");
      card.className = "card-surface project-card journey-card";
      card.dataset.stagger = String(idx);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open details for ${project.title}`);
      const thumb = project.images && project.images[0];
      card.innerHTML = `
        <div class="project-thumbnail">
          ${thumb ? `<img src="${thumb.src}" alt="${thumb.alt}" />` : ""}
        </div>
        <div class="project-body">
          <p class="project-kicker">${project.kicker || ""}</p>
          <h3 class="card-heading">${project.cardTitle || project.title}</h3>
          <p class="card-desc">${project.summary}</p>
          <div class="card-footer-row">
            <span class="status-wrap">
              <span class="status-dot"></span>
              <span>${project.status}</span>
            </span>
            <button type="button" class="card-cta-pill" data-project-id="${project.id}">
              <span>View Project</span>
              <span class="card-cta-icon" aria-hidden="true">
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4.5 2.5L8 6l-3.5 3.5" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      `;
      card.addEventListener("click", () => openProjectModal(project.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(project.id);
        }
      });
      projectsContainer.appendChild(card);
    });

    // 3. 4 Experience Cards (Dark Theme with Subtle Emerald Glow, 20px Padding)
    expContainer.innerHTML = "";
    data.experience.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "card-surface exp-card journey-card";
      card.dataset.stagger = String(idx);
      card.innerHTML = `
        <div class="card-kicker-stack">
          <span class="card-kicker-top">${item.period}</span>
          <span class="card-kicker-sub">${item.company}</span>
        </div>
        <h3 class="card-heading">${item.role}</h3>
        <p class="card-desc">${item.summary}</p>
        <div class="chip-row">
          ${item.highlights.map((h) => `<span class="skill-chip">${h}</span>`).join("")}
        </div>
      `;
      expContainer.appendChild(card);
    });
  }

  function createCourseFlagHtml(label, numberText) {
    return `
      <svg viewBox="0 0 80 140" width="80" height="140" fill="none">
        <ellipse cx="18" cy="133" rx="13" ry="4" fill="rgba(0,0,0,0.28)" />
        <rect x="16" y="8" width="4" height="125" rx="2" fill="#F2EFE8" />
        <circle cx="18" cy="7" r="4" fill="#D8AD72" />
        <path class="flag-cloth" d="M20 11 L74 25 L20 40 Z" fill="#C8323A" />
        <text x="27" y="29" fill="#FFFFFF" font-size="9.5" font-weight="700" font-family="sans-serif">${numberText}</text>
      </svg>
      <span class="course-flag-label">${label}</span>
    `;
  }

  /* =========================================================
     2. THREE.JS CLOSE-UP 3D SCENE (REDUCED BALL + HIT-ONLY STICK)
     ========================================================= */
  let scene, camera, renderer;
  let ballGroup, ballMesh, ballShadowMesh, teeMesh, clubPivot;
  let keyLight, fillLight, rimLight;
  let threeReady = false;

  function createGolfBallTextures() {
    const size = 512;
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext("2d");
    bCtx.fillStyle = "#ffffff";
    bCtx.fillRect(0, 0, size, size);

    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext("2d");
    cCtx.fillStyle = "#f7f5ee";
    cCtx.fillRect(0, 0, size, size);

    const rows = 18;
    const cols = 36;
    for (let r = 1; r < rows; r++) {
      const y = (r / rows) * size;
      const offset = r % 2 === 0 ? 0 : size / cols / 2;
      for (let c = 0; c < cols; c++) {
        const x = (c / cols) * size + offset;
        const rad = 5.4;
        const grad = bCtx.createRadialGradient(x, y, 0.5, x, y, rad);
        grad.addColorStop(0, "#707070");
        grad.addColorStop(0.75, "#c9c9c9");
        grad.addColorStop(1, "#ffffff");
        bCtx.fillStyle = grad;
        bCtx.beginPath();
        bCtx.arc(x, y, rad, 0, Math.PI * 2);
        bCtx.fill();

        cCtx.fillStyle = "rgba(210, 204, 192, 0.24)";
        cCtx.beginPath();
        cCtx.arc(x, y, rad * 0.72, 0, Math.PI * 2);
        cCtx.fill();
      }
    }

    cCtx.fillStyle = "#C8323A";
    cCtx.beginPath();
    cCtx.arc(size * 0.28, size * 0.42, 20, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.beginPath();
    cCtx.arc(size * 0.78, size * 0.55, 18, 0, Math.PI * 2);
    cCtx.fill();

    cCtx.fillStyle = "#1a1f1c";
    cCtx.fillRect(0, size * 0.49, size, 5);

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    const map = new THREE.CanvasTexture(colorCanvas);
    map.anisotropy = 4;
    return { map, bumpMap };
  }

  function initThreeScene() {
    if (!window.THREE || !golfCanvas) return;

    scene = new THREE.Scene();

    const w = golfCanvas.clientWidth || window.innerWidth;
    const h = golfCanvas.clientHeight || 360;
    const halfW = ORTHO_HALF_H * (w / h);
    camera = new THREE.OrthographicCamera(-halfW, halfW, ORTHO_HALF_H, -ORTHO_HALF_H, 0.1, 100);
    camera.position.set(0, 1.0, 12);
    camera.lookAt(0, 0.55, 0);
    lastCanvasW = w;
    lastCanvasH = h;

    renderer = new THREE.WebGLRenderer({
      canvas: golfCanvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.outputEncoding = THREE.sRGBEncoding;

    const ambient = new THREE.AmbientLight(0xffffff, 0.68);
    scene.add(ambient);

    keyLight = new THREE.DirectionalLight(0xfff9ee, 1.15);
    keyLight.position.set(4, 9, 7);
    scene.add(keyLight);

    fillLight = new THREE.DirectionalLight(0xd9efe2, 0.55);
    fillLight.position.set(-6, 3, 5);
    scene.add(fillLight);

    rimLight = new THREE.DirectionalLight(0xffffff, 0.45);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // 1. Minimally Reduced 3D Golf Ball (radius 0.50 instead of 0.66)
    const { map, bumpMap } = createGolfBallTextures();
    ballGroup = new THREE.Group();
    const ballGeo = new THREE.SphereGeometry(0.50, 48, 48);
    const ballMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.042,
      roughness: 0.24,
      metalness: 0.05,
      transparent: true,
      opacity: 1
    });
    ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballGroup.add(ballMesh);
    scene.add(ballGroup);

    // Ground Shadow beneath 3D ball
    const shadowGeo = new THREE.CircleGeometry(0.56, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x05140b,
      transparent: true,
      opacity: 0.36
    });
    ballShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    ballShadowMesh.rotation.x = -Math.PI / 2;
    ballShadowMesh.scale.set(1.05, 0.46, 1);
    ballShadowMesh.position.y = -0.50;
    scene.add(ballShadowMesh);

    // 2. 3D Wooden Tee
    const teeGeo = new THREE.CylinderGeometry(0.09, 0.04, 0.36, 18);
    const teeMat = new THREE.MeshStandardMaterial({
      color: 0xd8ad72,
      roughness: 0.65
    });
    teeMesh = new THREE.Mesh(teeGeo, teeMat);
    teeMesh.position.y = -0.34;
    scene.add(teeMesh);

    // 3. 3D Close-Up Golf Stick (Hits stationary ball on tee, never thrown with it)
    clubPivot = new THREE.Group();
    clubPivot.position.set(-1.35, 3.25, 0);

    const shaftLength = 3.35;
    const shaftGeo = new THREE.CylinderGeometry(0.046, 0.06, shaftLength, 20);
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xd9dfe4,
      metalness: 0.88,
      roughness: 0.18
    });
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
    shaftMesh.position.set(0.18, -shaftLength / 2, 0);
    shaftMesh.rotation.z = 0.22;
    clubPivot.add(shaftMesh);

    const ferruleGeo = new THREE.CylinderGeometry(0.078, 0.085, 0.3, 20);
    const ferruleMat = new THREE.MeshStandardMaterial({
      color: 0x15181a,
      roughness: 0.35,
      metalness: 0.25
    });
    const ferruleMesh = new THREE.Mesh(ferruleGeo, ferruleMat);
    ferruleMesh.position.set(0.53, -shaftLength + 0.12, 0);
    ferruleMesh.rotation.z = 0.22;
    clubPivot.add(ferruleMesh);

    const ringGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.055, 20);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xc8323a, roughness: 0.3 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0.5, -shaftLength + 0.23, 0);
    ringMesh.rotation.z = 0.22;
    clubPivot.add(ringMesh);

    const headGroup = new THREE.Group();
    headGroup.position.set(0.5, -shaftLength - 0.08, 0);

    const crownGeo = new THREE.BoxGeometry(0.82, 0.48, 1.04);
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0x1a1f24,
      metalness: 0.62,
      roughness: 0.25
    });
    const crownMesh = new THREE.Mesh(crownGeo, crownMat);
    crownMesh.position.set(-0.2, 0, 0.12);
    crownMesh.rotation.y = 0.08;
    headGroup.add(crownMesh);

    const faceGeo = new THREE.BoxGeometry(0.075, 0.45, 0.94);
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xcfd6dc,
      metalness: 0.9,
      roughness: 0.22
    });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.position.set(0.21, 0.01, 0.1);
    faceMesh.rotation.z = -0.14;
    headGroup.add(faceMesh);

    const weightGeo = new THREE.BoxGeometry(0.46, 0.09, 0.34);
    const weightMat = new THREE.MeshStandardMaterial({
      color: 0xc8323a,
      metalness: 0.4,
      roughness: 0.35
    });
    const weightMesh = new THREE.Mesh(weightGeo, weightMat);
    weightMesh.position.set(-0.3, -0.22, 0.16);
    headGroup.add(weightMesh);

    clubPivot.add(headGroup);
    scene.add(clubPivot);

    threeReady = true;
  }

  function resizeThreeScene() {
    if (!threeReady) return;
    const w = golfCanvas.clientWidth || window.innerWidth;
    const h = golfCanvas.clientHeight || 360;
    if (w === lastCanvasW && h === lastCanvasH) return;
    lastCanvasW = w;
    lastCanvasH = h;
    const halfW = ORTHO_HALF_H * (w / h);
    camera.left = -halfW;
    camera.right = halfW;
    camera.top = ORTHO_HALF_H;
    camera.bottom = -ORTHO_HALF_H;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function pxToWorld3DX(screenPx) {
    const w = golfCanvas.clientWidth || window.innerWidth;
    const h = golfCanvas.clientHeight || 360;
    const visW = ORTHO_HALF_H * 2 * (w / h);
    return (screenPx / w - 0.5) * visW;
  }

  /* =========================================================
     3. MEASURE LAYOUT, 4 RED FLAGS (NO HERO FLAG) & TARGETS
     ========================================================= */
  function measureLayout() {
    const prevTransform = courseTrack.style.transform;
    courseTrack.style.transform = "translate3d(0, 0, 0)";
    courseTrack.style.width = "max-content";

    const totalTrackWidth = Math.max(trackUpper.scrollWidth, window.innerWidth * 3.5);
    courseTrack.style.width = `${totalTrackWidth}px`;

    maxPan = Math.max(1, totalTrackWidth - window.innerWidth);
    scrollSpace.style.height = `${STRIKE_SCROLL_PX + maxPan + window.innerHeight}px`;

    const trackRect = courseTrack.getBoundingClientRect();

    const skillsEl = document.getElementById("station-skills");
    const projectsEl = document.getElementById("station-projects");
    const expEl = document.getElementById("station-experience");
    const contactEl = document.getElementById("station-contact");

    const teePatch = document.querySelector(".tee-box-patch");
    const teePatchRect = teePatch.getBoundingClientRect();
    teeWorldCenterX = teePatchRect.left - trackRect.left + 195;

    const cupRect = holeCupWrap.getBoundingClientRect();
    cupWorldCenterX = cupRect.left - trackRect.left + cupRect.width / 2;

    projectsStartX = projectsEl.offsetLeft;
    contactStartX = contactEl.offsetLeft;

    stationTargets = {
      hero: 0,
      skills: STRIKE_SCROLL_PX + clampPan(skillsEl.offsetLeft - window.innerWidth * 0.14),
      projects: STRIKE_SCROLL_PX + clampPan(projectsEl.offsetLeft - window.innerWidth * 0.14),
      experience: STRIKE_SCROLL_PX + clampPan(expEl.offsetLeft - window.innerWidth * 0.14),
      contact: STRIKE_SCROLL_PX + maxPan
    };

    // Plant Red Flags on Skills, Projects, Experience, and Contact (Hole 02 -> Hole 05)
    flagsLayer.innerHTML = "";
    [
      { label: "02 · SKILLS", num: "2", x: skillsEl.offsetLeft + 125 },
      { label: "03 · PROJECTS", num: "3", x: projectsEl.offsetLeft + 125 },
      { label: "04 · EXPERIENCE", num: "4", x: expEl.offsetLeft + 125 },
      { label: "05 · CONTACT", num: "5", x: cupWorldCenterX - 6 }
    ].forEach((f) => {
      const wrap = document.createElement("div");
      wrap.className = "course-flag-item";
      wrap.style.left = `${f.x}px`;
      wrap.innerHTML = createCourseFlagHtml(f.label, f.num);
      flagsLayer.appendChild(wrap);
    });

    cardEntries = Array.from(document.querySelectorAll(".journey-card")).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        left: r.left - trackRect.left,
        center: r.left - trackRect.left + r.width / 2,
        width: r.width,
        stagger: Number(el.dataset.stagger || 0)
      };
    });

    updateMobileSnapStops();
    courseTrack.style.transform = prevTransform;
    resizeThreeScene();
    resizeConfettiCanvas();
    updateScrollTarget();
  }

  // Mobile only: native vertical scroll snap maps each card center to a scroll position.
  // Keep the markers outside the transformed sticky track so the document can snap to them.
  function updateMobileSnapStops() {
    if (!mobileLayout.matches) {
      document.documentElement.classList.remove("mobile-card-snap");
      if (mobileSnapLayer) mobileSnapLayer.remove();
      mobileSnapLayer = null;
      mobileStops = [];
      mobileStepTarget = null;
      golfBallBtn.classList.remove("mobile-ball-unavailable");
      golfBallBtn.setAttribute("aria-label", "Strike 3D golf ball to advance to next section");
      golfBallBtn.title = "Click to advance along the course";
      return;
    }

    const centerStop = (entry) => STRIKE_SCROLL_PX + clampPan(entry.center - window.innerWidth / 2);
    mobileStops = [0, ...cardEntries.map(centerStop), STRIKE_SCROLL_PX + maxPan]
      .sort((a, b) => a - b)
      .filter((value, index, list) => index === 0 || value - list[index - 1] > 2);

    if (!mobileSnapLayer) {
      mobileSnapLayer = document.createElement("div");
      mobileSnapLayer.className = "mobile-snap-layer";
      mobileSnapLayer.setAttribute("aria-hidden", "true");
      scrollSpace.appendChild(mobileSnapLayer);
    }
    while (mobileSnapLayer.children.length > mobileStops.length) {
      mobileSnapLayer.lastElementChild.remove();
    }
    mobileStops.forEach((stop, index) => {
      let marker = mobileSnapLayer.children[index];
      if (!marker) {
        marker = document.createElement("div");
        marker.className = "mobile-snap-stop";
        mobileSnapLayer.appendChild(marker);
      }
      marker.style.top = `${stop}px`;
    });
    document.documentElement.classList.add("mobile-card-snap");
    golfBallBtn.setAttribute("aria-label", "Tap golf ball to go to the next card");
    golfBallBtn.title = "Tap for next card";
    mobileStepTarget = null;

    // Also use the centered heading stops for the existing section navigation.
    cardEntries.forEach((entry) => {
      if (entry.el.classList.contains("station-intro")) {
        const section = entry.el.closest("[data-station]");
        if (section) stationTargets[section.dataset.station] = centerStop(entry);
      }
    });
  }

  function stepMobileCard(direction) {
    if (!mobileLayout.matches || !mobileStops.length) return false;
    const position = window.scrollY || window.pageYOffset;
    // Prevent repeated taps during a single transition from skipping a card.
    if (mobileStepTarget !== null && performance.now() < mobileStepUntil &&
        (Math.abs(position - mobileStepTarget) > 8 || Math.abs(currentScroll - mobileStepTarget) > 8)) {
      return true;
    }
    const nearestIndex = mobileStops.reduce((best, stop, index) =>
      Math.abs(stop - position) < Math.abs(mobileStops[best] - position) ? index : best, 0);
    const next = mobileStops[nearestIndex + direction];
    if (next !== undefined) {
      mobileStepTarget = next;
      mobileStepUntil = performance.now() + 1800;
      jumpTo(next);
    }
    return true;
  }

  function clampPan(val) {
    return Math.max(0, Math.min(maxPan, val));
  }

  /* =========================================================
     4. LEFT & RIGHT SIDE CONFETTI ENGINE
     ========================================================= */
  let confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  let confettiParticles = [];

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function launchSideConfetti() {
    if (!confettiCanvas || !confettiCtx) return;
    const w = confettiCanvas.width;
    const h = confettiCanvas.height;
    const colors = ["#C8323A", "#1B5938", "#D8AD72", "#22A06B", "#111111", "#F5F3EC"];

    const spawnSide = (fromLeft) => {
      for (let i = 0; i < 65; i++) {
        const baseAngle = fromLeft ? -Math.PI / 4 : (-3 * Math.PI) / 4;
        const spread = (Math.random() - 0.5) * 0.65;
        const angle = baseAngle + spread;
        const speed = 10 + Math.random() * 14;
        confettiParticles.push({
          x: fromLeft ? -8 : w + 8,
          y: h * (0.45 + Math.random() * 0.35),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          sizeW: 7 + Math.random() * 6,
          sizeH: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          alpha: 1
        });
      }
    };

    spawnSide(true);
    spawnSide(false);
  }

  function tickConfetti() {
    if (!confettiCtx || confettiParticles.length === 0) return;
    const w = confettiCanvas.width;
    const h = confettiCanvas.height;
    confettiCtx.clearRect(0, 0, w, h);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const pt = confettiParticles[i];
      pt.vx *= 0.985;
      pt.vy += 0.36;
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.rot += pt.vRot;
      if (pt.y > h * 0.85) {
        pt.alpha -= 0.025;
      }

      if (pt.alpha <= 0 || pt.y > h + 40) {
        confettiParticles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, pt.alpha);
      confettiCtx.translate(pt.x, pt.y);
      confettiCtx.rotate(pt.rot);
      confettiCtx.fillStyle = pt.color;
      confettiCtx.fillRect(-pt.sizeW / 2, -pt.sizeH / 2, pt.sizeW, pt.sizeH);
      confettiCtx.restore();
    }

    if (confettiParticles.length === 0) {
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  /* =========================================================
     5. MAIN 60FPS ANIMATION LOOP (HIT FIRST, THEN BALL FLIES)
     ========================================================= */
  function updateScrollTarget() {
    const sy = window.scrollY || window.pageYOffset;
    targetScroll = Math.max(0, Math.min(STRIKE_SCROLL_PX + maxPan, sy));
  }

  function animateFrame() {
    currentScroll += (targetScroll - currentScroll) * 0.14;
    if (Math.abs(targetScroll - currentScroll) < 0.2) {
      currentScroll = targetScroll;
    }

    // Phase 1 (0 -> STRIKE_SCROLL_PX): Stick draws back & hits stationary ball on tee!
    const hitProgress = Math.max(0, Math.min(1, currentScroll / STRIKE_SCROLL_PX));
    // Phase 2 (after hit): Course pans horizontally and ball launches alone!
    const currentPan = Math.max(0, currentScroll - STRIKE_SCROLL_PX);
    const p = maxPan > 0 ? currentPan / maxPan : 0;

    courseTrack.style.transform = `translate3d(${-currentPan}px, 0, 0)`;

    const teeScreenX = teeWorldCenterX - currentPan;
    // Keep ball centered on desktop/1920x1080 so ball and card reveals happen in the center
    const laneX = window.innerWidth * 0.5;
    const cupScreenX = cupWorldCenterX - currentPan;

    let ballScreenX = teeScreenX;
    let ballLift3D = 0.20;
    let ballScale3D = 1;
    let ballOpacity3D = 1;
    let shadowScale3D = 1;
    let shadowOpacity3D = 0.36;

    if (hitProgress < 1) {
      // Ball stays completely stationary on the tee until stick completes the hit!
      ballScreenX = teeScreenX;
      ballLift3D = 0.20;
    } else if (p < 0.11) {
      // Ball alone launches off tee in parabolic arc + landing bounce
      const flightT = p / 0.11;
      const eased = 1 - Math.pow(1 - flightT, 2.2);
      ballScreenX = teeScreenX + (laneX - teeScreenX) * eased;

      if (flightT < 0.72) {
        const arcP = flightT / 0.72;
        const arcH = Math.sin(arcP * Math.PI) * 1.45;
        ballLift3D = 0.20 * (1 - arcP) + arcH;
        shadowScale3D = 1 - Math.sin(arcP * Math.PI) * 0.45;
        shadowOpacity3D = 0.36 - Math.sin(arcP * Math.PI) * 0.22;
      } else {
        const bounceP = (flightT - 0.72) / 0.28;
        ballLift3D = Math.sin(bounceP * Math.PI) * 0.26;
        shadowScale3D = 1 - Math.sin(bounceP * Math.PI) * 0.14;
      }
    } else if (p < 0.85) {
      ballScreenX = laneX;
      ballLift3D = 0;
    } else if (p < 0.945) {
      const approachT = (p - 0.85) / 0.095;
      const smooth = approachT * approachT * (3 - 2 * approachT);
      ballScreenX = laneX + (cupScreenX - laneX) * smooth;
      ballLift3D = 0;
      hasDroppedInCup = false;
      hasFiredConfetti = false;
    } else {
      // Ball pockets into 18th-hole goal FIRST, then Contact Us rises up with confetti!
      const dropT = Math.min(1, (p - 0.945) / 0.03);
      ballScreenX = cupScreenX;
      ballLift3D = -dropT * 0.38;
      ballScale3D = 1 - dropT * 0.55;
      ballOpacity3D = Math.max(0, 1 - dropT * 1.15);
      shadowOpacity3D = 0.36 * (1 - dropT);

      if (!hasDroppedInCup && dropT > 0.4) {
        hasDroppedInCup = true;
        cupRipple.classList.remove("is-popping");
        void cupRipple.offsetWidth;
        cupRipple.classList.add("is-popping");
      }
      if (!hasFiredConfetti && p >= 0.968) {
        hasFiredConfetti = true;
        launchSideConfetti();
      }
    }

    // Contact Us rises up into top-center AFTER ball pockets in goal
    if (contactFinale) {
      contactFinale.classList.toggle("is-revealed", p >= 0.965);
    }

    golfBallBtn.style.transform = `translate3d(${ballScreenX - 32}px, 0, 0)`;

    const ballWorldCenterX = currentPan + ballScreenX;

    // Sudden Theme Switch: Hero & Skills (Light) -> Projects & Experience (Dark) -> Contact (Light)
    const nextTheme =
      ballWorldCenterX >= contactStartX - 240
        ? "light"
        : ballWorldCenterX >= projectsStartX - 180
        ? "dark"
        : "light";

    if (nextTheme !== activeTheme) {
      activeTheme = nextTheme;
      document.documentElement.dataset.theme = activeTheme;
    }

    // Update 3D Ball, Tee & Hit-Only Golf Stick
    if (threeReady) {
      resizeThreeScene();
      const ballX3D = pxToWorld3DX(ballScreenX);
      const teeX3D = pxToWorld3DX(teeScreenX);

      ballGroup.position.set(ballX3D, ballLift3D, 0);
      ballGroup.scale.setScalar(ballScale3D);
      ballMesh.material.opacity = ballOpacity3D;

      const rollAngle = Math.max(0, (ballWorldCenterX - teeWorldCenterX) * 0.017);
      ballMesh.rotation.z = -rollAngle;
      ballMesh.rotation.x = rollAngle * 0.28;

      ballShadowMesh.position.x = ballX3D;
      ballShadowMesh.scale.set(1.05 * shadowScale3D, 0.46 * shadowScale3D, 1);
      ballShadowMesh.material.opacity = shadowOpacity3D;

      teeMesh.position.x = teeX3D;
      teeMesh.visible = teeScreenX > -120;

      // Golf stick stays anchored at the tee box (never thrown forward with ball!)
      const clubWorldScreenX = teeScreenX - 34;
      clubPivot.position.x = pxToWorld3DX(clubWorldScreenX) - 0.54;
      clubPivot.visible = teeScreenX > -260;

      let swingZ = 0.04;
      if (hitProgress < 0.05) {
        swingZ = 0.04;
      } else if (hitProgress < 0.48) {
        // Backswing left while ball waits on tee
        const t = (hitProgress - 0.05) / 0.43;
        swingZ = 0.04 - 0.68 * Math.sin(t * Math.PI * 0.5);
      } else if (hitProgress < 1) {
        // Downswing forward to strike the ball right at hitProgress = 1
        const t = (hitProgress - 0.48) / 0.52;
        swingZ = -0.64 + 0.92 * t;
      } else {
        // Club completes follow-through right at tee box and stays behind
        const followT = Math.min(1, p / 0.04);
        swingZ = 0.28 + 0.56 * followT;
      }
      clubPivot.rotation.z = swingZ;

      if (activeTheme === "dark") {
        keyLight.intensity = 0.95;
        keyLight.color.setHex(0xdceeff);
        fillLight.intensity = 0.72;
        rimLight.intensity = 0.95;
      } else {
        keyLight.intensity = 1.15;
        keyLight.color.setHex(0xfff9ee);
        fillLight.intensity = 0.55;
        rimLight.intensity = 0.45;
      }

      renderer.render(scene, camera);
    }

    // Track the actual projected ball center on mobile, not the desktop hitbox height.
    if (mobileLayout.matches) {
      const first = mobileStops[0] ?? 0;
      const last = mobileStops[mobileStops.length - 1] ?? 0;
      if (mobilePrevBtn) mobilePrevBtn.disabled = !mobileStops.length || targetScroll <= first + 8;
      if (mobileNextBtn) mobileNextBtn.disabled = !mobileStops.length || targetScroll >= last - 8;
      const canTapBall = threeReady && ballOpacity3D > 0.2 && targetScroll < last - 8;
      golfBallBtn.classList.toggle("mobile-ball-unavailable", !canTapBall);
      if (canTapBall) {
        const projected = ballGroup.position.clone().project(camera);
        const x = golfCanvas.offsetLeft + (projected.x + 1) * golfCanvas.clientWidth / 2;
        const y = golfCanvas.offsetTop + (1 - projected.y) * golfCanvas.clientHeight / 2;
        golfBallBtn.style.transform = `translate3d(${x - 32}px, ${y - 32}px, 0)`;
      }
    }

    // Sequential Rise Card Animation One by One (After ball centers in, NOT at starting point)
    const revealOffset = Math.min(window.innerWidth * 0.2, 260);
    cardEntries.forEach((entry) => {
      const revealCenter = mobileLayout.matches ? currentPan + laneX : ballWorldCenterX;
      const revealed = revealCenter >= entry.left - revealOffset;
      const active = Math.abs(revealCenter - entry.center) < entry.width * 0.62;

      if (revealed && !entry.el.classList.contains("is-revealed")) {
        entry.el.style.transitionDelay = `${entry.stagger * 85}ms`;
      } else if (!revealed) {
        entry.el.style.transitionDelay = "0ms";
      }

      entry.el.classList.toggle("is-revealed", revealed);
      entry.el.classList.toggle("is-active", active);
    });

    tickConfetti();
    rafId = requestAnimationFrame(animateFrame);
  }

  /* =========================================================
     6. INTERACTIONS: BALL CLICK, TEE-OFF, COPY EMAIL, PROJECT POPUP
     ========================================================= */
  function jumpTo(y) {
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  if (mobilePrevBtn) mobilePrevBtn.addEventListener("click", () => stepMobileCard(-1));
  if (mobileNextBtn) mobileNextBtn.addEventListener("click", () => stepMobileCard(1));

  golfBallBtn.addEventListener("click", () => {
    if (stepMobileCard(1)) return;
    const sy = window.scrollY || window.pageYOffset;
    if (sy < stationTargets.skills - 60) {
      jumpTo(stationTargets.skills);
    } else if (sy < stationTargets.projects - 60) {
      jumpTo(stationTargets.projects);
    } else if (sy < stationTargets.experience - 60) {
      jumpTo(stationTargets.experience);
    } else {
      jumpTo(stationTargets.contact);
    }
  });

  const teeOffBtn = document.getElementById("tee-off-btn");
  if (teeOffBtn) {
    teeOffBtn.addEventListener("click", () => {
      jumpTo(stationTargets.skills);
    });
  }

  window.addEventListener("keydown", (e) => {
    if (!modalBackdrop.hidden) {
      if (e.key === "Escape") closeProjectModal();
      return;
    }
    if (e.key === "ArrowRight") {
      if (stepMobileCard(1)) { e.preventDefault(); return; }
      window.scrollBy({ top: 420, behavior: "smooth" });
    } else if (e.key === "ArrowLeft") {
      if (stepMobileCard(-1)) { e.preventDefault(); return; }
      window.scrollBy({ top: -420, behavior: "smooth" });
    }
  });

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(data.contact.email);
      if (copyFeedback) copyFeedback.textContent = "Email copied!";
      setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = "";
      }, 1800);
    } catch {
      if (copyFeedback) copyFeedback.textContent = data.contact.email;
    }
  });

  // Project Popup: Heading, Subtext, 2 Vertical Images, Last Link Button
  function openProjectModal(projectId) {
    const project = data.projects.find((p) => p.id === projectId);
    if (!project) return;

    document.getElementById("modal-status").textContent = project.status;
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-subtext").textContent = project.subtext;

    const imagesContainer = document.getElementById("modal-images");
    imagesContainer.innerHTML = project.images
      .map(
        (img) => `
        <div class="modal-image-frame">
          <img src="${img.src}" alt="${img.alt}" />
        </div>
      `
      )
      .join("");

    const linkBtn = document.getElementById("modal-project-link");
    linkBtn.textContent = project.linkLabel;
    if (project.isDisabledLink || !project.projectUrl) {
      linkBtn.href = "#";
      linkBtn.classList.add("is-disabled");
      linkBtn.setAttribute("aria-disabled", "true");
    } else {
      linkBtn.href = project.projectUrl;
      linkBtn.classList.remove("is-disabled");
      linkBtn.removeAttribute("aria-disabled");
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeProjectModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  modalCloseBtn.addEventListener("click", closeProjectModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeProjectModal();
  });

  /* =========================================================
     7. INITIALIZE
     ========================================================= */
  hydrateProfile();
  renderCards();
  initThreeScene();

  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  window.addEventListener("resize", measureLayout);

  requestAnimationFrame(() => {
    measureLayout();
    currentScroll = targetScroll;
    if (!rafId) rafId = requestAnimationFrame(animateFrame);
  });
})();
