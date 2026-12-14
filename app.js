let model, webcam, ctx;
let isRunning = false;
let voiceEnabled = true;
let autoSyncEnabled = true;
let lastSpokenTip = "";
let lastSpeakTime = 0;

let holdSeconds = 0;
let lastTick = null;
let flowIndex = 0;
let selectedGuideIndex = 0;

// Live side-by-side sync debounce state
let syncedAnimatorKey = "";
let candidateSyncKey = "";
let candidateSince = 0;
const SYNC_DEBOUNCE_MS = 500;

const FLOW_POSES = PostureEngine.POSE_CATALOG.map((p) => p.sanskrit);

const startBtn = document.getElementById("startBtn");
const voiceToggle = document.getElementById("voiceToggle");
const autoSyncToggle = document.getElementById("autoSyncToggle");
const syncBadgeEl = document.getElementById("syncBadge");
const statusOverlay = document.getElementById("statusOverlay");

const poseNameEl = document.getElementById("poseName");
const poseSubNameEl = document.getElementById("poseSubName");
const accuracyBadgeEl = document.getElementById("accuracyBadge");
const confidenceFillEl = document.getElementById("confidenceFill");
const confidenceTextEl = document.getElementById("confidenceText");
const tipsListEl = document.getElementById("tipsList");
const predictionsListEl = document.getElementById("predictionsList");
const holdTimerEl = document.getElementById("holdTimer");
const holdTargetEl = document.getElementById("holdTarget");
const timerStateEl = document.getElementById("timerState");
const holdGoalSelect = document.getElementById("holdGoalSelect");
const modeSelect = document.getElementById("modeSelect");
const flowStartSelect = document.getElementById("flowStartSelect");

const poseSearchInput = document.getElementById("poseSearchInput");
const allPosesListEl = document.getElementById("allPosesList");
const guideTitleEl = document.getElementById("guideTitle");
const guideSanskritEl = document.getElementById("guideSanskrit");
const guideHowToEl = document.getElementById("guideHowTo");
const useAsFlowStartBtn = document.getElementById("useAsFlowStartBtn");

const animPlayBtn = document.getElementById("animPlayBtn");
const animReplayBtn = document.getElementById("animReplayBtn");
const animSpeedSelect = document.getElementById("animSpeedSelect");

if (typeof YogaAnimator !== "undefined") {
  YogaAnimator.init({
    canvasId: "poseAnimCanvas",
    phaseId: "animPhaseLabel",
    progressId: "animProgressFill",
  });
}

function updateSyncBadge(text, isManual = false) {
  if (!syncBadgeEl) return;
  syncBadgeEl.textContent = text;
  syncBadgeEl.classList.toggle("manual", isManual);
}

function setAutoSync(enabled) {
  autoSyncEnabled = enabled;
  if (autoSyncToggle) {
    autoSyncToggle.textContent = autoSyncEnabled ? "Auto-Sync: ON" : "Auto-Sync: OFF";
  }
  if (autoSyncEnabled) {
    updateSyncBadge(isRunning ? "Live Sync: Active" : "Live Sync: Ready", false);
    if (modeSelect && modeSelect.value === "flow") {
      renderPoseGuide(flowIndex, { fromAutoSync: true });
    }
  } else {
    updateSyncBadge("Manual Preview", true);
  }
}

if (autoSyncToggle) {
  autoSyncToggle.addEventListener("click", () => {
    setAutoSync(!autoSyncEnabled);
  });
}

if (animPlayBtn) {
  animPlayBtn.addEventListener("click", () => {
    const playing = YogaAnimator.togglePlay();
    animPlayBtn.textContent = playing ? "Pause" : "Play";
  });
}

if (animReplayBtn) {
  animReplayBtn.addEventListener("click", () => {
    YogaAnimator.replay();
    if (animPlayBtn) animPlayBtn.textContent = "Pause";
  });
}

if (animSpeedSelect) {
  animSpeedSelect.addEventListener("change", () => {
    YogaAnimator.setSpeed(animSpeedSelect.value);
  });
}

function renderPoseGuide(index, options = {}) {
  const safeIdx = Math.max(0, Math.min(index, PostureEngine.POSE_CATALOG.length - 1));
  selectedGuideIndex = safeIdx;
  const pose = PostureEngine.POSE_CATALOG[safeIdx];

  if (guideTitleEl) guideTitleEl.textContent = `${pose.hindi} — ${pose.english}`;
  if (guideSanskritEl) guideSanskritEl.textContent = `Step ${safeIdx + 1} of ${FLOW_POSES.length} • ${pose.sanskrit}`;
  if (guideHowToEl) guideHowToEl.textContent = pose.howTo;

  syncedAnimatorKey = pose.key;
  if (typeof YogaAnimator !== "undefined") {
    YogaAnimator.setPose(pose.key);
    if (animPlayBtn) animPlayBtn.textContent = "Pause";
  }

  document.querySelectorAll(".pose-item-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.index) === safeIdx);
  });

  if (options.fromManualClick && isRunning) {
    setAutoSync(false);
  }
}

function syncAnimatorToDetectedKey(poseKey, timestamp) {
  if (!autoSyncEnabled) return;
  if (!poseKey || poseKey === "neutral") return;

  if (poseKey === syncedAnimatorKey) {
    candidateSyncKey = poseKey;
    return;
  }

  if (candidateSyncKey !== poseKey) {
    candidateSyncKey = poseKey;
    candidateSince = timestamp;
    return;
  }

  if (timestamp - candidateSince >= SYNC_DEBOUNCE_MS) {
    const idx = PostureEngine.getCatalogIndexByKey(poseKey);
    if (idx !== -1) {
      renderPoseGuide(idx, { fromAutoSync: true });
      updateSyncBadge("Live Sync: Mirroring", false);
    }
  }
}

function renderAllPosesDirectory(filterText = "") {
  if (!allPosesListEl) return;
  const q = filterText.trim().toLowerCase();

  const items = PostureEngine.POSE_CATALOG
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => {
      if (!q) return true;
      return (
        p.sanskrit.toLowerCase().includes(q) ||
        p.hindi.toLowerCase().includes(q) ||
        p.english.toLowerCase().includes(q)
      );
    });

  allPosesListEl.innerHTML = items
    .map(
      ({ p, idx }) => `
      <button type="button" class="pose-item-btn ${idx === selectedGuideIndex ? "active" : ""}" data-index="${idx}">
        <span class="pose-item-en">${idx + 1}. ${p.english}</span>
        <span class="pose-item-hi">${p.hindi} • ${p.sanskrit}</span>
      </button>
    `
    )
    .join("");

  allPosesListEl.querySelectorAll(".pose-item-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderPoseGuide(Number(btn.dataset.index), { fromManualClick: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

if (poseSearchInput) {
  poseSearchInput.addEventListener("input", () => {
    renderAllPosesDirectory(poseSearchInput.value);
  });
}

if (useAsFlowStartBtn) {
  useAsFlowStartBtn.addEventListener("click", () => {
    flowIndex = selectedGuideIndex;
    if (flowStartSelect) flowStartSelect.value = String(flowIndex);
    if (modeSelect) {
      modeSelect.value = "flow";
      if (flowStartSelect) flowStartSelect.disabled = false;
    }
    setAutoSync(true);
    holdSeconds = 0;
    holdTimerEl.textContent = "0";
    useAsFlowStartBtn.textContent = `Flow: Step ${flowIndex + 1}`;
    setTimeout(() => {
      useAsFlowStartBtn.textContent = "Set as Flow Start";
    }, 1500);
  });
}

if (flowStartSelect) {
  flowStartSelect.innerHTML = PostureEngine.POSE_CATALOG.map(
    (p, idx) => `<option value="${idx}">Start: ${idx + 1}. ${p.english} (${p.hindi})</option>`
  ).join("");

  flowStartSelect.addEventListener("change", () => {
    flowIndex = Number(flowStartSelect.value) || 0;
    renderPoseGuide(flowIndex, { fromAutoSync: true });
    holdSeconds = 0;
    holdTimerEl.textContent = "0";
  });
}

holdGoalSelect.addEventListener("change", () => {
  holdTargetEl.textContent = holdGoalSelect.value;
  holdSeconds = 0;
  holdTimerEl.textContent = "0";
});

if (modeSelect) {
  modeSelect.addEventListener("change", () => {
    const isFlow = modeSelect.value === "flow";
    if (flowStartSelect) {
      flowStartSelect.disabled = !isFlow;
      flowIndex = isFlow ? Number(flowStartSelect.value) || 0 : 0;
    } else {
      flowIndex = 0;
    }
    if (isFlow && autoSyncEnabled) {
      renderPoseGuide(flowIndex, { fromAutoSync: true });
      updateSyncBadge("Flow Target Sync", false);
    } else if (autoSyncEnabled) {
      updateSyncBadge(isRunning ? "Live Sync: Active" : "Live Sync: Ready", false);
    }
    holdSeconds = 0;
    holdTimerEl.textContent = "0";
  });
}

voiceToggle.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;
  voiceToggle.textContent = voiceEnabled ? "Voice: ON" : "Voice: OFF";
  if (!voiceEnabled) window.speechSynthesis.cancel();
});

function speakTip(text) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;
  const now = Date.now();
  if (text === lastSpokenTip && now - lastSpeakTime < 12000) return;
  if (now - lastSpeakTime < 6000) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0;
  window.speechSynthesis.speak(utterance);
  lastSpokenTip = text;
  lastSpeakTime = now;
}

function matchesFlowTarget(detectedLabel, targetPose) {
  return PostureEngine.normalizeKey(detectedLabel) === PostureEngine.normalizeKey(targetPose);
}

function formatError(err) {
  if (!err) return "Unknown error";
  const name = err.name ? `${err.name}: ` : "";
  const msg = err.message || String(err);
  return `${name}${msg}`;
}

startBtn.addEventListener("click", async () => {
  if (isRunning) return;
  startBtn.disabled = true;
  statusOverlay.style.display = "block";

  if (location.protocol === "file:") {
    statusOverlay.innerHTML =
      "<strong>Camera blocked on <code>file://</code></strong><br><small>Start a local server (such as VS Code Live Server or <code>python -m http.server 8000</code>) and open via <code>http://localhost</code>.</small>";
    startBtn.disabled = false;
    return;
  }

  let loadedModel = null;
  try {
    statusOverlay.textContent = "Loading Teachable Machine model...";
    let baseURL = document.getElementById("modelUrlInput").value.trim();
    if (!baseURL) {
      baseURL = "./model/";
    } else if (!baseURL.endsWith("/")) {
      baseURL += "/";
    }
    loadedModel = await tmPose.load(baseURL + "model.json", baseURL + "metadata.json");
  } catch (modelErr) {
    console.error("Model load error:", modelErr);
    statusOverlay.innerHTML =
      `<strong>Model load failed:</strong> ${formatError(modelErr)}<br><small>Place <code>model.json</code>, <code>metadata.json</code>, and <code>weights.bin</code> in <code>./model/</code> or paste a valid Teachable Machine model URL.</small>`;
    startBtn.disabled = false;
    return;
  }

  try {
    statusOverlay.textContent = "Requesting webcam access...";
    const size = 480;
    const cam = new tmPose.Webcam(size, size, true);
    await cam.setup();
    await cam.play();

    const canvas = document.getElementById("canvas");
    canvas.width = size;
    canvas.height = size;
    ctx = canvas.getContext("2d");

    model = loadedModel;
    webcam = cam;
    statusOverlay.style.display = "none";
    isRunning = true;
    startBtn.textContent = "Camera Active";
    if (autoSyncEnabled) {
      const inFlow = modeSelect && modeSelect.value === "flow";
      updateSyncBadge(inFlow ? "Flow Target Sync" : "Live Sync: Active", false);
    }
    lastTick = performance.now();
    window.requestAnimationFrame(loop);
  } catch (camErr) {
    console.error("Camera error:", camErr);
    statusOverlay.innerHTML =
      `<strong>Camera error:</strong> ${formatError(camErr)}<br><small>Check browser camera permissions, close other apps using the camera, and ensure you are on <code>localhost</code> or <code>https://</code>.</small>`;
    startBtn.disabled = false;
  }
});

async function loop(timestamp) {
  if (!isRunning) return;
  webcam.update();
  await predict(timestamp);
  window.requestAnimationFrame(loop);
}

async function predict(timestamp) {
  const { pose, posenetOutput } = await model.estimatePose(webcam.canvas);
  const prediction = await model.predict(posenetOutput);

  const sorted = [...prediction].sort((a, b) => b.probability - a.probability);
  const top = sorted[0];
  const confPct = Math.round(top.probability * 100);
  const detectedInfo = PostureEngine.getPoseInfo(top.className);

  const inFlow = modeSelect && modeSelect.value === "flow";
  const currentTargetPose = PostureEngine.POSE_CATALOG[flowIndex];

  poseNameEl.textContent = `${detectedInfo.hindi} • ${detectedInfo.english}`;
  if (poseSubNameEl) {
    poseSubNameEl.textContent = inFlow
      ? `Hindi: ${detectedInfo.hindi} | English: ${detectedInfo.english} (Flow ${flowIndex + 1}/${FLOW_POSES.length}: ${currentTargetPose.english})`
      : `Hindi: ${detectedInfo.hindi} | English: ${detectedInfo.english} (${top.className})`;
  }

  if (accuracyBadgeEl) accuracyBadgeEl.textContent = `${confPct}%`;
  confidenceFillEl.style.width = `${confPct}%`;
  confidenceTextEl.textContent = `Accuracy: ${confPct}%`;

  predictionsListEl.innerHTML = sorted
    .slice(0, 6)
    .map((p) => {
      const info = PostureEngine.getPoseInfo(p.className);
      return `<div class="pred-row"><span>${info.english} (${info.hindi})</span><span>${Math.round(
        p.probability * 100
      )}%</span></div>`;
    })
    .join("");

  const deltaSec = (timestamp - lastTick) / 1000;
  lastTick = timestamp;

  let skeletonColor = "#10b981";
  const matchesTarget = !inFlow || matchesFlowTarget(top.className, currentTargetPose.sanskrit);

  if (pose && confPct >= 75) {
    // Live side-by-side animator sync in Free Detection mode
    if (!inFlow) {
      syncAnimatorToDetectedKey(detectedInfo.key, timestamp);
    } else if (autoSyncEnabled && syncedAnimatorKey !== currentTargetPose.key) {
      renderPoseGuide(flowIndex, { fromAutoSync: true });
      updateSyncBadge("Flow Target Sync", false);
    }

    if (!matchesTarget) {
      renderTips([`Next up in flow: move into ${currentTargetPose.hindi} (${currentTargetPose.english}).`], false);
      skeletonColor = "#f59e0b";
      timerStateEl.textContent = `Waiting for ${currentTargetPose.english}`;
    } else {
      const evaluation = PostureEngine.evaluatePose(top.className, pose.keypoints);
      renderTips(evaluation.tips, evaluation.isAligned);
      speakTip(evaluation.tips[0]);

      if (evaluation.isAligned && evaluation.key !== "neutral") {
        holdSeconds += deltaSec;
        const goal = Number(holdGoalSelect.value);
        if (holdSeconds >= goal) {
          holdSeconds = 0;
          if (inFlow) {
            flowIndex = (flowIndex + 1) % FLOW_POSES.length;
            if (flowStartSelect) flowStartSelect.value = String(flowIndex);
            if (autoSyncEnabled) {
              renderPoseGuide(flowIndex, { fromAutoSync: true });
              updateSyncBadge("Flow Target Sync", false);
            }
            const nextPose = PostureEngine.POSE_CATALOG[flowIndex];
            timerStateEl.textContent = `Completed! Next: ${nextPose.english}`;
            speakTip(`Great job! Next pose: ${nextPose.english}`);
          } else {
            timerStateEl.textContent = "Goal reached! Great job.";
            speakTip("Hold goal completed. Great job!");
          }
        } else {
          timerStateEl.textContent = "Holding aligned posture...";
        }
      } else {
        skeletonColor = "#ef4444";
        timerStateEl.textContent =
          evaluation.key === "neutral" ? "Waiting for active pose" : "Paused — adjust posture";
      }
    }
  } else {
    renderTips(["Hold a steady pose with full body visible in the camera."], false);
    timerStateEl.textContent = "Waiting for confident pose detection";
  }

  holdTimerEl.textContent = Math.floor(holdSeconds);

  ctx.drawImage(webcam.canvas, 0, 0);
  if (pose) {
    tmPose.drawKeypoints(pose.keypoints, 0.45, ctx, 5, skeletonColor, skeletonColor);
    tmPose.drawSkeleton(pose.keypoints, 0.45, ctx, 3, skeletonColor);
  }
}

function renderTips(tips, isAligned) {
  tipsListEl.innerHTML = tips
    .map((tip) => `<li class="${isAligned ? "good" : "warn"}">${tip}</li>`)
    .join("");
}

// Initialize directory & default animation (Tree Pose / Vrksasana) on page load
renderAllPosesDirectory();
renderPoseGuide(PostureEngine.getCatalogIndexByKey("vrksasana"));