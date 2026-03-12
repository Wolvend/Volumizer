# 600% Volumizer - Installation Guide

## Quick Install (1 minute)

### Step 1: Open Firefox Debug Mode
```
Type in address bar: about:debugging#/runtime/this-firefox
Press Enter
```

### Step 2: Load the Extension
1. Click the **"Load Temporary Add-on"** button
2. Navigate to: `C:\Users\LIZ\Desktop\600-Volumizer\`
3. Select **`manifest.json`** file
4. Click Open

### Step 3: Verify Installation
- Look for **"600% Volumizer"** in the Firefox toolbar (top right)
- You should see the extension icon
- Click it to open the popup

## Done! ✓

Your extension is now installed and ready to use.

---

## How to Use

1. **Visit any website with audio/video**
   - YouTube, Netflix, Spotify, podcasts, etc.

2. **Click the extension icon** in your toolbar

3. **Adjust the volume:**
   - Use the slider (0-600%)
   - Or click a preset button
   - Changes apply immediately

4. **Choose scope:**
   - **This Tab** - Boost only current tab
   - **All Tabs** - Boost all tabs at once

---

## Setting as Persistent Extension

If you want the extension to stay installed permanently:

1. Go to `about:addons`
2. Look for "600% Volumizer" in the list
3. The extension may offer an install option
4. Or follow the **Packaged Installation** steps below

## Packaged Installation (Permanent)

To make it permanent without reloading each Firefox restart:

1. Right-click in the `600-Volumizer` folder → Open in Terminal
2. Run this command:
   ```
   zip -r 600-volumizer.xpi *
   ```
3. Open Firefox → `about:addons`
4. Drag the `.xpi` file into the page
5. Click "Add" when prompted

---

## Testing

**Quick test:**
1. Go to https://www.youtube.com
2. Play any video
3. Click the extension icon
4. Move slider to 200%
5. You should hear the video louder immediately

---

## Troubleshooting

**Icon not showing?**
- The extension may use a default Firefox icon
- Try restarting Firefox
- Icons are optional - the extension works without them

**Audio not boosting?**
- Refresh the page you're on
- Make sure audio is playing
- Some sites may block audio modification for security

**Extension disappeared after closing Firefox?**
- Temporary add-ons need to be reloaded
- Repeat the Load Temporary Add-on steps above
- Or use Packaged Installation for persistence

**Settings not saving?**
- Check Firefox privacy settings
- Allow storage permissions for the extension

---

## What's Installed

- ✓ `manifest.json` - Extension configuration
- ✓ `popup.html` - User interface
- ✓ `popup.js` - Settings & controls
- ✓ `content.js` - Audio processing (injected into web pages)
- ✓ `icons/` - Extension icon folder (optional)
- ✓ `README.md` - Full documentation

---

## Questions?

The extension is designed to be super simple:
- No complex settings
- No tracking or permissions beyond audio
- All data stored locally on your computer
- Works completely offline

Enjoy boosted audio! 🔊

