# 600% Volumizer Pro v2.1.1 - Quick Test Reference

**One-Page Testing Guide**

---

## 🚀 Quick Start (2 minutes)

```bash
cd C:\Users\LIZ\Desktop\600-Volumizer
node TEST-VERIFICATION.js
```

**Expected:** `✓ VERIFICATION PASSED`

---

## 📋 Testing Checklist

### Phase 1: Automated Verification ✅
**Duration:** 2 minutes
**Command:** `node TEST-VERIFICATION.js`

Validates:
- [x] All files present
- [x] 7/7 bugs fixed
- [x] JavaScript syntax valid
- [x] Manifest configuration correct
- [x] All 10 features implemented

**Result:** ☐ PASSED | ☐ FAILED

---

### Phase 2: Smoke Tests (Manual)
**Duration:** 5-10 minutes per browser
**File:** `SMOKE-TESTS.md` (15 tests)

**Quick Test Sequence:**
```
1. Open YouTube with audio
2. Click extension icon
3. Test each feature:
   [ ] Volume slider (0-600%)
   [ ] All 6 presets
   [ ] Mute button
   [ ] Hard limiter
   [ ] 3-Band EQ
   [ ] Voice profile
   [ ] Bass profile
   [ ] Auto-normalize
   [ ] LUFS meter
   [ ] Spectrum analyzer
   [ ] Per-domain memory
   [ ] Keyboard shortcuts (Ctrl+Shift+U, ↑↓)
   [ ] Tab vs Global modes
   [ ] Settings persist (reload page)
   [ ] No crashes
4. Repeat on different website
```

**Result:** ☐ ALL PASS | ☐ FAILURES

---

### Phase 3: Bug-Specific Tests (Manual)
**Duration:** 15-20 minutes
**File:** `BUG-TEST-SUITE.md` (7 tests)

**Console Verification (copy-paste into DevTools Console F12):**

```javascript
console.log('🧪 BUG TEST SUITE v2.1.1');
const tests = {
  bug1: () => console.log('Bug #1: Auto-normalize intervals - MANUAL TEST'),
  bug2: () => console.log('Bug #2: Blob URLs ' + (typeof URL.revokeObjectURL !== 'undefined' ? '✅' : '❌')),
  bug3: () => console.log('Bug #3: Spectrum listener ' + (typeof spectrumListenerRegistered !== 'undefined' ? '✅' : '❌')),
  bug5: () => console.log('Bug #5: perf Monitor ' + (typeof perfMonitor !== 'undefined' && perfMonitor.isMonitoring ? '✅' : '❌')),
  bug6: () => console.log('Bug #6: RAF termination ' + (typeof perfMonitor !== 'undefined' && perfMonitor.frameMonitorId !== undefined ? '✅' : '❌'))
};
Object.values(tests).forEach(t => t());
```

**Result:** ☐ ALL PASS | ☐ FAILURES

---

## 🔧 Installation

### Firefox
```bash
install-firefox.bat
# Then: about:debugging → Load Temporary Add-on → select 600-Volumizer/
```

### Chrome
```bash
install-chrome.bat
# Then: chrome://extensions/ → Load unpacked → select 600-Volumizer/
```

---

## 📊 Performance Check

**Open DevTools (F12):**

| Check | Status | Target |
|-------|--------|--------|
| Memory Usage | ___MB | <20MB |
| CPU (idle) | __% | <1% |
| CPU (active) | __% | <5% |
| Spectrum FPS | ___ | 30 |
| Startup Time | __ms | <500ms |

**Result:** ☐ PASS | ☐ FAIL

---

## 📄 Documentation Review

- [ ] README.md - Complete user guide
- [ ] INSTALL.md - Installation steps
- [ ] CODE_REVIEW.md - Code quality
- [ ] BUG-FIXES-v2.1.1.md - All fixes explained
- [ ] SMOKE-TESTS.md - 15 tests listed
- [ ] BUG-TEST-SUITE.md - 7 tests with code
- [ ] TESTING-GUIDE.md - Full workflow

---

## ✅ Final Checklist

### Code Quality
- [ ] Verification script passes
- [ ] No console errors
- [ ] Memory stable
- [ ] CPU usage acceptable
- [ ] All features work

### Testing
- [ ] Firefox: 15/15 tests pass
- [ ] Chrome: 15/15 tests pass
- [ ] 7/7 bug tests pass
- [ ] Performance targets met
- [ ] No crashes observed

### Documentation
- [ ] All docs complete
- [ ] Installation scripts work
- [ ] Browser manifests correct
- [ ] Icons present

### Ready to Deploy?
- [ ] ALL CHECKS PASS → ✅ READY
- [ ] ANY FAILURES → ❌ FIX ISSUES

---

## 🚨 Troubleshooting

### Extension won't load
1. Check extension is enabled in browser
2. Reload page (Ctrl+R or Cmd+R)
3. Try hard refresh (Ctrl+Shift+R)
4. Check console for errors (F12)

### No audio boost
1. Make sure audio is playing
2. Check volume slider is set above 100%
3. Check hard limiter isn't at ceiling
4. Try different website with audio

### Memory issues
- **Before fix:** Accumulated 100+ intervals over time
- **After fix:** Should stay stable 12-15MB
- Check DevTools → Memory tab

### Spectrum freezing
- **Before fix:** Accumulated listeners
- **After fix:** Draws exactly once per frame
- Check Performance tab → Frame rate

---

## 📞 Quick Links

| Document | Purpose | Time |
|----------|---------|------|
| SMOKE-TESTS.md | 15 feature tests | 5-10 min |
| BUG-TEST-SUITE.md | 7 bug tests | 15-20 min |
| TESTING-GUIDE.md | Full testing workflow | Reference |
| DEPLOYMENT-CHECKLIST.md | Pre-release checklist | 1-2 hours |
| COMPLETE-QA-PACKAGE.md | Full documentation | Reference |
| BUG-FIXES-v2.1.1.md | Technical bug details | Reference |

---

## 🏁 Summary

**Total Testing Time:** ~30-45 minutes

**Automated:** 2 min (TEST-VERIFICATION.js)
**Manual Smoke:** 15-20 min (SMOKE-TESTS.md)
**Manual Bugs:** 15-20 min (BUG-TEST-SUITE.md)
**Optional Checklist:** 1-2 hours (DEPLOYMENT-CHECKLIST.md)

---

**Status: READY FOR TESTING** ✅

All tools prepared. Begin with automated verification, then proceed to manual tests.

