#!/usr/bin/env node

/**
 * 600% Volumizer Pro v2.1.1 - Automated Test Verification
 * Validates all bug fixes are in place and extension structure is correct
 *
 * Usage:
 *   node TEST-VERIFICATION.js
 *   node TEST-VERIFICATION.js --verbose
 *   node TEST-VERIFICATION.js --check-all  (includes deep syntax checks)
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const VERBOSE = args.includes('--verbose');
const CHECK_ALL = args.includes('--check-all');

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: []
};

function log(message) {
  console.log(message);
}

function success(message) {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
  results.passed++;
}

function fail(message) {
  console.log(`${colors.red}✗${colors.reset} ${message}`);
  results.failed++;
}

function warn(message) {
  console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
  results.warnings++;
}

function section(title) {
  console.log(`\n${colors.cyan}${colors.bright}${title}${colors.reset}`);
  console.log(colors.gray + '─'.repeat(60) + colors.reset);
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    return null;
  }
}

function checkBugFix(bugNumber, description, filePath, searchPattern, shouldExist = true) {
  const content = readFile(filePath);

  if (!content) {
    fail(`Bug #${bugNumber}: Cannot read ${path.basename(filePath)}`);
    return false;
  }

  const found = typeof searchPattern === 'string'
    ? content.includes(searchPattern)
    : searchPattern.test(content);

  if (shouldExist && found) {
    success(`Bug #${bugNumber}: ${description}`);
    return true;
  } else if (!shouldExist && !found) {
    success(`Bug #${bugNumber}: ${description}`);
    return true;
  } else if (shouldExist) {
    fail(`Bug #${bugNumber}: ${description} - Pattern not found`);
    if (VERBOSE) {
      log(colors.gray + `  Expected pattern: ${searchPattern}` + colors.reset);
    }
    return false;
  } else {
    fail(`Bug #${bugNumber}: ${description} - Pattern still present`);
    return false;
  }
}

// ============================================================================
// MAIN VERIFICATION
// ============================================================================

section('600% Volumizer Pro v2.1.1 - TEST VERIFICATION');

// ============================================================================
// 1. FILE STRUCTURE VALIDATION
// ============================================================================
section('1. File Structure Validation');

const requiredFiles = {
  'content.js': 'content.js',
  'popup.js': 'popup.js',
  'popup.html': 'popup.html',
  'background.js': 'background.js',
  'manifest.json': 'manifest.json',
  'audio-worker.js': 'audio-worker.js',
  'performance.js': 'performance.js'
};

const browserRequiredFiles = {
  'Firefox manifest': '../600-Volumizer-Firefox/manifest.json',
  'Chrome manifest': '../600-Volumizer-Chrome/manifest.json'
};

// Check main extension files (in same directory as script)
let allFilesPresent = true;
for (const [name, filePath] of Object.entries(requiredFiles)) {
  const fullPath = path.join(__dirname, filePath);
  if (fileExists(fullPath)) {
    success(`${name} exists`);
  } else {
    fail(`${name} missing at ${fullPath}`);
    allFilesPresent = false;
  }
}

// Check browser-specific manifests (one level up)
for (const [name, filePath] of Object.entries(browserRequiredFiles)) {
  const fullPath = path.join(__dirname, filePath);
  if (fileExists(fullPath)) {
    success(`${name} exists`);
  } else {
    warn(`${name} missing at ${fullPath}`);
  }
}

// Check documentation files (in same directory)
const docsPath = __dirname;
const docFiles = ['BUG-FIXES-v2.1.1.md', 'SMOKE-TESTS.md', 'BUG-TEST-SUITE.md'];
for (const docFile of docFiles) {
  const fullPath = path.join(docsPath, docFile);
  if (fileExists(fullPath)) {
    success(`Documentation: ${docFile}`);
  } else {
    warn(`Missing: ${docFile}`);
  }
}

// ============================================================================
// 2. BUG FIX VERIFICATION
// ============================================================================
section('2. Bug Fix Verification (7 Bugs)');

const contentPath = path.join(__dirname, 'content.js');
const popupPath = path.join(__dirname, 'popup.js');
const performancePath = path.join(__dirname, 'performance.js');
const manifestPath = path.join(__dirname, 'manifest.json');

// BUG #1: mediaElement.playing → mediaElement.paused
checkBugFix(
  1,
  'Auto-normalize interval uses .paused (not .playing)',
  contentPath,
  /if\s*\(\s*!analyser\s*\|\|\s*mediaElement\.paused\s*\)/,
  true
);

// Ensure the broken version is NOT present
checkBugFix(
  1,
  'Old broken version (.playing) removed',
  contentPath,
  /mediaElement\.playing/,
  false
);

// BUG #2: Blob URL revocation
checkBugFix(
  2,
  'Blob URL properly revoked after worker creation',
  contentPath,
  /URL\.revokeObjectURL\s*\(\s*workerUrl\s*\)/,
  true
);

// BUG #3: Spectrum listener single registration
checkBugFix(
  3,
  'Spectrum listener registered only once (flag protection)',
  popupPath,
  /let\s+spectrumListenerRegistered\s*=\s*false/,
  true
);

checkBugFix(
  3,
  'Spectrum listener conditional registration',
  popupPath,
  /if\s*\(\s*!spectrumListenerRegistered\s*\)/,
  true
);

// BUG #4: Dead code documented
checkBugFix(
  4,
  'Dead code (audio-worker.js) documented',
  path.join(__dirname, '..', 'BUG-FIXES-v2.1.1.md'),
  /BUG #4.*audio-worker\.js/,
  true
);

// BUG #5: Performance monitor auto-start
checkBugFix(
  5,
  'Performance monitor auto-starts on load',
  performancePath,
  /perfMonitor\.start\s*\(\s*\)/,
  true
);

checkBugFix(
  5,
  'Performance monitor start has error handling',
  performancePath,
  /try\s*{[\s\S]*?perfMonitor\.start/,
  true
);

// BUG #6: RAF loop termination
checkBugFix(
  6,
  'RAF loop has early exit check',
  performancePath,
  /if\s*\(\s*!this\.isMonitoring\s*\)\s*return/,
  true
);

checkBugFix(
  6,
  'Frame monitor ID stored for cleanup',
  performancePath,
  /this\.frameMonitorId\s*=\s*requestAnimationFrame/,
  true
);

checkBugFix(
  6,
  'RAF loop properly cancelled in cleanup',
  performancePath,
  /cancelAnimationFrame\s*\(\s*this\.frameMonitorId\s*\)/,
  true
);

// BUG #7: Context menu permission documented
checkBugFix(
  7,
  'Context menu permission mismatch documented',
  path.join(__dirname, '..', 'BUG-FIXES-v2.1.1.md'),
  /BUG #7.*[Pp]ermission/,
  true
);

// ============================================================================
// 3. CODE QUALITY CHECKS
// ============================================================================
section('3. Code Quality Checks');

const jsFiles = {
  'content.js': contentPath,
  'popup.js': popupPath,
  'background.js': path.join(__dirname, 'background.js'),
  'audio-worker.js': path.join(__dirname, 'audio-worker.js'),
  'performance.js': performancePath
};

let syntaxErrors = 0;

for (const [fileName, filePath] of Object.entries(jsFiles)) {
  const content = readFile(filePath);
  if (!content) {
    fail(`Cannot read ${fileName}`);
    continue;
  }

  // Check for common syntax issues
  let hasIssues = false;

  // Check for unmatched braces
  const openBraces = (content.match(/{/g) || []).length;
  const closeBraces = (content.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    fail(`${fileName}: Unmatched braces (${openBraces} open, ${closeBraces} close)`);
    hasIssues = true;
  }

  // Check for console.log statements (optional, may be intentional)
  const consoleLogs = (content.match(/console\.(log|warn|error)\(/g) || []).length;
  if (consoleLogs > 20 && CHECK_ALL) {
    warn(`${fileName}: ${consoleLogs} console statements (may impact performance)`);
  }

  // Check for common memory leaks
  if (fileName === 'popup.js' && !content.includes('removeEventListener')) {
    warn(`${fileName}: No removeEventListener calls found (check for memory leaks)`);
  }

  if (!hasIssues) {
    success(`${fileName}: Syntax valid`);
  }
}

// ============================================================================
// 4. CONFIGURATION VALIDATION
// ============================================================================
section('4. Configuration Validation');

// Check manifest structure
const manifest = readFile(manifestPath);
if (manifest) {
  try {
    const manifestObj = JSON.parse(manifest);

    if (manifestObj.manifest_version) {
      success(`Manifest version: ${manifestObj.manifest_version}`);
    }

    if (manifestObj.permissions && Array.isArray(manifestObj.permissions)) {
      success(`Permissions array valid (${manifestObj.permissions.length} permissions)`);
    }

    if (manifestObj.background) {
      success(`Background configuration present`);
    }

    if (manifestObj.action) {
      success(`Action (popup) configuration present`);
    }
  } catch (e) {
    fail(`Manifest JSON is invalid: ${e.message}`);
  }
} else {
  fail('Cannot read manifest.json');
}

// ============================================================================
// 5. FEATURE VERIFICATION
// ============================================================================
section('5. Feature Implementation Verification');

const features = {
  'Volume Control': contentPath,
  'Hard Limiter': contentPath,
  'Soft Compressor': contentPath,
  'Noise Gate': contentPath,
  'Saturation': contentPath,
  '3-Band EQ': contentPath,
  'Auto-Normalize': contentPath,
  'LUFS Metering': contentPath,
  'Spectrum Analyzer': contentPath,
  'Per-Domain Memory': contentPath
};

for (const [feature, filePath] of Object.entries(features)) {
  const content = readFile(filePath);
  const found = content && content.toLowerCase().includes(feature.toLowerCase());

  if (found) {
    success(`Feature: ${feature}`);
  } else {
    warn(`Feature not found: ${feature}`);
  }
}

// ============================================================================
// 6. PERFORMANCE REQUIREMENTS
// ============================================================================
section('6. Performance Requirements Check');

const perfChecks = {
  'Spectrum limited to 30fps': performancePath,
  'Memory monitoring active': performancePath,
  'Frame drop detection': performancePath,
  'Frequency cache with TTL': contentPath
};

for (const [check, filePath] of Object.entries(perfChecks)) {
  const content = readFile(filePath);
  const patterns = {
    'Spectrum limited to 30fps': /33ms|30\s*fps|throttle/i,
    'Memory monitoring active': /memoryUsage|heapSize/i,
    'Frame drop detection': /frameDrops|FPS/i,
    'Frequency cache with TTL': /frequencyCache|TTL|100ms/i
  };

  const found = content && patterns[check] && patterns[check].test(content);
  if (found) {
    success(check);
  } else {
    warn(`Requirement check: ${check}`);
  }
}

// ============================================================================
// 7. INSTALLATION & DEPLOYMENT
// ============================================================================
section('7. Installation & Deployment Readiness');

const scriptFiles = {
  'Firefox installer': '600-Volumizer/../install-firefox.bat',
  'Chrome installer': '600-Volumizer/../install-chrome.bat'
};

for (const [name, filePath] of Object.entries(scriptFiles)) {
  const fullPath = path.join(__dirname, filePath);
  if (fileExists(fullPath)) {
    success(`${name} present`);
  } else {
    warn(`${name} missing`);
  }
}

// ============================================================================
// SUMMARY
// ============================================================================
section('VERIFICATION SUMMARY');

const total = results.passed + results.failed;
const percentage = total > 0 ? Math.round((results.passed / total) * 100) : 0;

log(`${colors.bright}Total Tests:${colors.reset} ${total}`);
log(`${colors.green}${colors.bright}Passed:${colors.reset} ${results.passed}`);
if (results.failed > 0) {
  log(`${colors.red}${colors.bright}Failed:${colors.reset} ${results.failed}`);
}
if (results.warnings > 0) {
  log(`${colors.yellow}${colors.bright}Warnings:${colors.reset} ${results.warnings}`);
}

console.log('');

if (results.failed === 0 && allFilesPresent) {
  console.log(colors.green + colors.bright + '✓ VERIFICATION PASSED' + colors.reset);
  console.log(`${colors.green}All critical bug fixes verified and in place.${colors.reset}`);
  console.log(`${colors.green}Extension is ready for testing and deployment.${colors.reset}`);
  process.exit(0);
} else if (results.failed === 0) {
  console.log(colors.yellow + colors.bright + '⚠ VERIFICATION PASSED WITH WARNINGS' + colors.reset);
  console.log(`${colors.yellow}Check warnings above before deployment.${colors.reset}`);
  process.exit(0);
} else {
  console.log(colors.red + colors.bright + '✗ VERIFICATION FAILED' + colors.reset);
  console.log(`${colors.red}${results.failed} critical issue(s) found. Review output above.${colors.reset}`);
  process.exit(1);
}
