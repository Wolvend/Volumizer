// UI Elements
const volumeSlider = document.getElementById('volumeSlider');
const volumeDisplay = document.getElementById('volumeDisplay');
const dbDisplay = document.getElementById('dbDisplay');
const muteBtn = document.getElementById('muteBtn');
const tabModeBtn = document.getElementById('tabModeBtn');
const globalModeBtn = document.getElementById('globalModeBtn');
const statusEl = document.getElementById('status');
const presetBtns = document.querySelectorAll('.preset-btn');
const profileSelector = document.getElementById('profileSelector');

// Advanced Features
const compressorToggle = document.getElementById('compressorToggle');
const compressorThreshold = document.getElementById('compressorThreshold');
const thresholdDisplay = document.getElementById('thresholdDisplay');
const limiterToggle = document.getElementById('limiterToggle');
const noiseGateToggle = document.getElementById('noiseGateToggle');
const noiseGatePanel = document.getElementById('noiseGatePanel');
const noiseGateThreshold = document.getElementById('noiseGateThreshold');
const gateDisplay = document.getElementById('gateDisplay');
const eqToggle = document.getElementById('eqToggle');
const eqPanel = document.getElementById('eqPanel');
const eqBass = document.getElementById('eqBass');
const eqMid = document.getElementById('eqMid');
const eqTreble = document.getElementById('eqTreble');
const voiceEnhancementToggle = document.getElementById('voiceEnhancementToggle');
const bassBoostToggle = document.getElementById('bassBoostToggle');
const saturationToggle = document.getElementById('saturationToggle');
const saturationPanel = document.getElementById('saturationPanel');
const saturationAmount = document.getElementById('saturationAmount');
const satDisplay = document.getElementById('satDisplay');
const autoNormalizeToggle = document.getElementById('autoNormalizeToggle');
const normalizePanel = document.getElementById('normalizePanel');
const normalizeThreshold = document.getElementById('normalizeThreshold');
const normalizeDisplay = document.getElementById('normalizeDisplay');
const loudnessMeterToggle = document.getElementById('loudnessMeterToggle');
const meterPanel = document.getElementById('meterPanel');
const lufsValue = document.getElementById('lufsValue');
const peakValue = document.getElementById('peakValue');
const spectrumToggle = document.getElementById('spectrogramToggle');
const spectrumPanel = document.getElementById('spectrumPanel');
const spectrumCanvas = document.getElementById('spectrumCanvas');
const domainMemoryToggle = document.getElementById('domainMemoryToggle');
const tabsInfo = document.getElementById('tabsInfo');

let currentMode = 'tab';
let isMuted = false;
let savedVolume = 100;
let currentDomain = '';
let analyserAnimationId = null;
let spectrumListenerRegistered = false;

// Initialize
browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0]) {
    const url = new URL(tabs[0].url);
    currentDomain = url.hostname;
    tabsInfo.textContent = `Domain: ${currentDomain}`;
    loadSettings();
  }
});

function loadSettings() {
  browser.storage.local.get(null, (result) => {
    currentMode = result.mode || 'tab';
    isMuted = result.isMuted || false;

    // Load volume (check domain memory first)
    let volume = result.volumeBoost || 100;
    if (result.domainMemoryEnabled && result.domainVolumes && result.domainVolumes[currentDomain]) {
      volume = result.domainVolumes[currentDomain];
    }

    volumeSlider.value = volume;
    compressorToggle.checked = result.compressorEnabled !== false;
    compressorThreshold.value = result.compressorThreshold || -24;
    limiterToggle.checked = result.limiterEnabled !== false;
    noiseGateToggle.checked = result.noiseGateEnabled || false;
    noiseGateThreshold.value = result.noiseGateThreshold || -40;
    eqToggle.checked = result.eqEnabled || false;
    eqBass.value = result.eqBass || 0;
    eqMid.value = result.eqMid || 0;
    eqTreble.value = result.eqTreble || 0;
    voiceEnhancementToggle.checked = result.voiceEnhancementEnabled || false;
    bassBoostToggle.checked = result.bassBoostEnabled || false;
    saturationToggle.checked = result.saturationEnabled || false;
    saturationAmount.value = result.saturationAmount || 0;
    autoNormalizeToggle.checked = result.autoNormalizeEnabled || false;
    normalizeThreshold.value = result.normalizeThreshold || -40;
    loudnessMeterToggle.checked = result.loudnessMode || false;
    spectrumToggle.checked = result.spectrumEnabled || false;
    domainMemoryToggle.checked = result.domainMemoryEnabled !== false;
    profileSelector.value = result.profile || 'custom';

    updateUI();
  });
}

// Volume Slider
volumeSlider.addEventListener('input', (e) => {
  const value = parseInt(e.target.value, 10);
  savedVolume = value;
  isMuted = false;
  muteBtn.classList.remove('muted');
  saveAndApply(value, currentMode);
  updateVolumeDisplay();
});

// Mute Button
muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  muteBtn.classList.toggle('muted');
  browser.storage.local.set({ isMuted });
  const volume = isMuted ? 0 : savedVolume;
  applyVolume(volume, currentMode);
  statusEl.textContent = isMuted ? 'Muted' : 'Active';
});

// Mode Buttons
tabModeBtn.addEventListener('click', () => {
  currentMode = 'tab';
  browser.storage.local.set({ mode: 'tab' });
  updateModeButtons();
  applyVolume(isMuted ? 0 : parseInt(volumeSlider.value), currentMode);
});

globalModeBtn.addEventListener('click', () => {
  currentMode = 'global';
  browser.storage.local.set({ mode: 'global' });
  updateModeButtons();
  applyVolume(isMuted ? 0 : parseInt(volumeSlider.value), currentMode);
});

// Preset Buttons
presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const value = parseInt(btn.dataset.value, 10);
    volumeSlider.value = value;
    isMuted = false;
    muteBtn.classList.remove('muted');
    saveAndApply(value, currentMode);
    updateVolumeDisplay();
    updatePresetButtons();
  });
});

// Profile Selector
profileSelector.addEventListener('change', (e) => {
  const profile = e.target.value;
  browser.storage.local.set({ profile });

  const profiles = {
    custom: { voice: false, bass: false },
    voice: { voice: true, bass: false },
    bass: { voice: false, bass: true },
    music: { voice: false, bass: false },
    podcast: { voice: true, bass: false }
  };

  const cfg = profiles[profile];
  voiceEnhancementToggle.checked = cfg.voice;
  bassBoostToggle.checked = cfg.bass;

  applySettings();
});

// Compressor Controls
compressorToggle.addEventListener('change', (e) => {
  browser.storage.local.set({ compressorEnabled: e.target.checked });
  applySettings();
});

compressorThreshold.addEventListener('input', (e) => {
  const value = parseInt(e.target.value, 10);
  thresholdDisplay.textContent = value + ' dB';
  browser.storage.local.set({ compressorThreshold: value });
  applySettings();
});

// Limiter
limiterToggle.addEventListener('change', (e) => {
  browser.storage.local.set({ limiterEnabled: e.target.checked });
  applySettings();
});

// Noise Gate
noiseGateToggle.addEventListener('change', (e) => {
  noiseGatePanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ noiseGateEnabled: e.target.checked });
  applySettings();
});

noiseGateThreshold.addEventListener('input', (e) => {
  const value = parseInt(e.target.value, 10);
  gateDisplay.textContent = value + ' dB';
  browser.storage.local.set({ noiseGateThreshold: value });
  applySettings();
});

// EQ Controls
eqToggle.addEventListener('change', (e) => {
  eqPanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ eqEnabled: e.target.checked });
  applySettings();
});

[eqBass, eqMid, eqTreble].forEach((slider, index) => {
  slider.addEventListener('input', (e) => {
    const labels = ['eqBass', 'eqMid', 'eqTreble'];
    const displays = ['bassValue', 'midValue', 'trebleValue'];
    const value = parseInt(e.target.value, 10);

    document.getElementById(displays[index]).textContent = (value > 0 ? '+' : '') + value + ' dB';
    browser.storage.local.set({ [labels[index]]: value });
    applySettings();
  });
});

// Voice Enhancement
voiceEnhancementToggle.addEventListener('change', (e) => {
  browser.storage.local.set({ voiceEnhancementEnabled: e.target.checked });
  if (e.target.checked) {
    profileSelector.value = 'voice';
  }
  applySettings();
});

// Bass Boost
bassBoostToggle.addEventListener('change', (e) => {
  browser.storage.local.set({ bassBoostEnabled: e.target.checked });
  if (e.target.checked) {
    profileSelector.value = 'bass';
  }
  applySettings();
});

// Saturation
saturationToggle.addEventListener('change', (e) => {
  saturationPanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ saturationEnabled: e.target.checked });
  applySettings();
});

saturationAmount.addEventListener('input', (e) => {
  const value = parseInt(e.target.value, 10);
  satDisplay.textContent = value;
  browser.storage.local.set({ saturationAmount: value });
  applySettings();
});

// Auto-Normalize
autoNormalizeToggle.addEventListener('change', (e) => {
  normalizePanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ autoNormalizeEnabled: e.target.checked });
  applySettings();
});

normalizeThreshold.addEventListener('input', (e) => {
  const value = parseInt(e.target.value, 10);
  normalizeDisplay.textContent = value + ' dB';
  browser.storage.local.set({ normalizeThreshold: value });
  applySettings();
});

// Loudness Meter
loudnessMeterToggle.addEventListener('change', (e) => {
  meterPanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ loudnessMode: e.target.checked });
  if (e.target.checked) {
    startLoudnessMeter();
  }
});

// Spectrum
spectrumToggle.addEventListener('change', (e) => {
  spectrumPanel.style.display = e.target.checked ? 'block' : 'none';
  browser.storage.local.set({ spectrumEnabled: e.target.checked });
  if (e.target.checked) {
    startSpectrumAnalyzer();
  }
});

// Domain Memory
domainMemoryToggle.addEventListener('change', (e) => {
  browser.storage.local.set({ domainMemoryEnabled: e.target.checked });
});

// UI Functions
function updateUI() {
  updateVolumeDisplay();
  updateModeButtons();
  updatePresetButtons();

  eqPanel.style.display = eqToggle.checked ? 'block' : 'none';
  noiseGatePanel.style.display = noiseGateToggle.checked ? 'block' : 'none';
  normalizePanel.style.display = autoNormalizeToggle.checked ? 'block' : 'none';
  saturationPanel.style.display = saturationToggle.checked ? 'block' : 'none';
  meterPanel.style.display = loudnessMeterToggle.checked ? 'block' : 'none';
  spectrumPanel.style.display = spectrumToggle.checked ? 'block' : 'none';

  document.getElementById('bassValue').textContent = (eqBass.value > 0 ? '+' : '') + eqBass.value + ' dB';
  document.getElementById('midValue').textContent = (eqMid.value > 0 ? '+' : '') + eqMid.value + ' dB';
  document.getElementById('trebleValue').textContent = (eqTreble.value > 0 ? '+' : '') + eqTreble.value + ' dB';

  muteBtn.classList.toggle('muted', isMuted);
  updateStatus();
}

function updateVolumeDisplay() {
  const value = volumeSlider.value;
  volumeDisplay.textContent = value + '%';
  const db = 20 * Math.log10(value / 100);
  dbDisplay.textContent = ` (${db.toFixed(1)} dB)`;
}

function updateModeButtons() {
  tabModeBtn.classList.toggle('active', currentMode === 'tab');
  globalModeBtn.classList.toggle('active', currentMode === 'global');
}

function updatePresetButtons() {
  const value = volumeSlider.value;
  presetBtns.forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.value, 10) === parseInt(value, 10));
  });
}

function updateStatus() {
  const volume = volumeSlider.value;
  if (isMuted) {
    statusEl.textContent = 'Muted - all audio silenced';
  } else if (volume === '100') {
    statusEl.textContent = 'Normal volume - no boost active';
  } else {
    statusEl.textContent = `${currentMode === 'tab' ? 'This tab' : 'All tabs'} boosted to ${volume}%`;
    statusEl.classList.add('enabled');
  }
}

function saveAndApply(value, mode) {
  if (domainMemoryToggle.checked) {
    browser.storage.local.get('domainVolumes', (result) => {
      const volumes = result.domainVolumes || {};
      volumes[currentDomain] = value;
      browser.storage.local.set({ domainVolumes: volumes });
    });
  }

  browser.storage.local.set({ volumeBoost: value, mode: mode });
  applyVolume(value, mode);
  updateStatus();
}

function applyVolume(value, mode) {
  if (mode === 'tab') {
    browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: value
        }).catch((error) => {
          console.warn('Failed to set volume on tab:', error);
        });
      }
    });
  } else {
    browser.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        browser.tabs.sendMessage(tab.id, {
          action: 'setVolume',
          volume: value
        }).catch((error) => {
          console.warn('Failed to set volume on global tabs:', error);
        });
      });
    });
  }
}

function applySettings() {
  browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      browser.tabs.sendMessage(tabs[0].id, {
        action: 'updateSettings',
        settings: {
          compressorEnabled: compressorToggle.checked,
          compressorThreshold: parseInt(compressorThreshold.value, 10),
          limiterEnabled: limiterToggle.checked,
          noiseGateEnabled: noiseGateToggle.checked,
          noiseGateThreshold: parseInt(noiseGateThreshold.value, 10),
          eqEnabled: eqToggle.checked,
          eqBass: parseInt(eqBass.value, 10),
          eqMid: parseInt(eqMid.value, 10),
          eqTreble: parseInt(eqTreble.value, 10),
          voiceEnhancementEnabled: voiceEnhancementToggle.checked,
          bassBoostEnabled: bassBoostToggle.checked,
          saturationEnabled: saturationToggle.checked,
          saturationAmount: parseInt(saturationAmount.value, 10),
          autoNormalize: autoNormalizeToggle.checked,
          normalizeThreshold: parseInt(normalizeThreshold.value, 10),
          spectrum: spectrumToggle.checked
        }
      }).catch((error) => {
        console.warn('Failed to update settings:', error);
      });
    }
  });
}

function startSpectrumAnalyzer() {
  browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      browser.tabs.sendMessage(tabs[0].id, {
        action: 'startSpectrum'
      }).catch((error) => {
        console.warn('Failed to start spectrum analyzer:', error);
      });
    }
  });

  // Listen for spectrum updates (only register once)
  if (!spectrumListenerRegistered) {
    browser.runtime.onMessage.addListener((request) => {
      if (request.action === 'spectrumUpdate' && spectrumToggle.checked) {
        drawSpectrum(request.data);
      }
    });
    spectrumListenerRegistered = true;
  }
}

function drawSpectrum(dataArray) {
  const canvas = spectrumCanvas;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  ctx.fillStyle = 'rgba(102, 126, 234, 0.1)';
  ctx.fillRect(0, 0, width, height);

  const barWidth = width / dataArray.length;
  ctx.fillStyle = '#00d4ff';

  dataArray.forEach((value, index) => {
    const barHeight = (value / 255) * height;
    ctx.fillRect(index * barWidth, height - barHeight, barWidth - 1, barHeight);
  });
}

function startLoudnessMeter() {
  const checkLoudness = setInterval(() => {
    if (!loudnessMeterToggle.checked) {
      clearInterval(checkLoudness);
      return;
    }

    browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'getLoudness'
        }).then((response) => {
          if (response && response.loudness) {
            lufsValue.textContent = response.loudness.toFixed(1);
          }
        }).catch((error) => {
          console.warn('Failed to get loudness:', error);
        });
      }
    });
  }, 200);
}
