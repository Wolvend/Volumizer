// 600% Volumizer Pro - Audio Analysis Web Worker
// Offloads frequency analysis to separate thread, reducing main thread CPU load

// Message handler for audio analysis requests
self.onmessage = (event) => {
  const { action, data } = event.data;

  if (action === 'analyzeFrequency') {
    const result = analyzeFrequency(data);
    self.postMessage({ action: 'frequencyResult', data: result });
  }

  if (action === 'calculateLoudness') {
    const loudness = calculateLoudness(data);
    self.postMessage({ action: 'loudnessResult', data: loudness });
  }

  if (action === 'analyzeClipping') {
    const isClipping = detectClipping(data);
    self.postMessage({ action: 'clippingResult', data: isClipping });
  }
};

/**
 * Analyze frequency data and return compressed representation
 * @param {Uint8Array} frequencyData - Raw frequency bin data
 * @returns {Object} Analyzed frequency data with peaks and distribution
 */
function analyzeFrequency(frequencyData) {
  if (!frequencyData || frequencyData.length === 0) {
    return { peaks: [], average: 0, max: 0 };
  }

  const length = frequencyData.length;
  let sum = 0;
  let max = 0;
  let peakIndices = [];

  // Single pass analysis
  for (let i = 0; i < length; i++) {
    const value = frequencyData[i];
    sum += value;
    if (value > max) max = value;

    // Find peaks (local maxima)
    if (i > 0 && i < length - 1) {
      if (value > frequencyData[i - 1] && value > frequencyData[i + 1] && value > 100) {
        peakIndices.push({ bin: i, value: value });
      }
    }
  }

  // Limit peaks to top 10 to reduce data transfer
  peakIndices.sort((a, b) => b.value - a.value);
  peakIndices = peakIndices.slice(0, 10);

  const average = sum / length;

  return {
    peaks: peakIndices,
    average: Math.round(average),
    max: max,
    distribution: getDistribution(frequencyData)
  };
}

/**
 * Frequency distribution summary (6 bands)
 */
function getDistribution(data) {
  const bands = new Array(6).fill(0);
  const binSize = Math.floor(data.length / 6);

  for (let i = 0; i < 6; i++) {
    const start = i * binSize;
    const end = (i + 1) * binSize;
    let sum = 0;
    for (let j = start; j < end && j < data.length; j++) {
      sum += data[j];
    }
    bands[i] = Math.round(sum / binSize);
  }

  return bands;
}

/**
 * Calculate loudness using simplified LUFS-like metric
 * @param {Uint8Array} frequencyData - Frequency bin data
 * @returns {number} Loudness in LUFS-like units
 */
function calculateLoudness(frequencyData) {
  if (!frequencyData || frequencyData.length === 0) return -100;

  let sum = 0;
  for (let i = 0; i < frequencyData.length; i++) {
    sum += frequencyData[i] * frequencyData[i];
  }

  const rms = Math.sqrt(sum / frequencyData.length) / 255;
  const db = 20 * Math.log10(Math.max(rms, 0.001));
  return parseFloat((db - 23).toFixed(1)); // ITU-R BS.1770 standard
}

/**
 * Detect if audio is clipping (distorted)
 * @param {Uint8Array} frequencyData - Frequency bin data
 * @returns {boolean} True if clipping detected
 */
function detectClipping(frequencyData) {
  if (!frequencyData || frequencyData.length < 100) return false;

  // Check if high frequencies are at maximum (sign of clipping)
  const highFreqStart = Math.floor(frequencyData.length * 0.8);
  let clippingBins = 0;

  for (let i = highFreqStart; i < frequencyData.length; i++) {
    if (frequencyData[i] > 240) {
      clippingBins++;
    }
  }

  const clippingRatio = clippingBins / (frequencyData.length - highFreqStart);
  return clippingRatio > 0.3; // More than 30% of high freq at max = clipping
}

/**
 * Compress frequency data for efficient transfer
 * Takes 256 bins and compresses to 64 bins
 */
function compressFrequencyData(data, ratio = 4) {
  if (data.length <= ratio * 4) return data;

  const compressed = new Uint8Array(Math.ceil(data.length / ratio));
  for (let i = 0; i < compressed.length; i++) {
    const start = i * ratio;
    const end = Math.min(start + ratio, data.length);
    let sum = 0;
    for (let j = start; j < end; j++) {
      sum += data[j];
    }
    compressed[i] = Math.round(sum / (end - start));
  }
  return compressed;
}
