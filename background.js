// 600% Volumizer Pro - Background Service Worker

// Handle keyboard shortcuts
browser.commands.onCommand.addListener((command) => {
  browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;

    browser.storage.local.get(['volumeBoost', 'isMuted'], (result) => {
      let volume = result.volumeBoost || 100;
      let isMuted = result.isMuted || false;

      if (command === 'toggle-boost') {
        isMuted = !isMuted;
        browser.storage.local.set({ isMuted });
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: isMuted ? 0 : volume
        }).catch((error) => {
          console.warn('Failed to set volume:', error);
        });
        updateBadge(isMuted ? 'X' : volume.toString());
      }

      if (command === 'increase-volume') {
        volume = Math.min(600, volume + 10);
        isMuted = false;
        browser.storage.local.set({ volumeBoost: volume, isMuted: false });
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: volume
        }).catch((error) => {
          console.warn('Failed to set volume:', error);
        });
        updateBadge(volume.toString());
      }

      if (command === 'decrease-volume') {
        volume = Math.max(0, volume - 10);
        isMuted = volume === 0;
        browser.storage.local.set({ volumeBoost: volume, isMuted: isMuted });
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: volume
        }).catch((error) => {
          console.warn('Failed to set volume:', error);
        });
        updateBadge(isMuted ? 'X' : volume.toString());
      }
    });
  });
});

// Update badge with current volume
function updateBadge(text) {
  browser.action.setBadgeText({ text: text });
  browser.action.setBadgeBackgroundColor({ color: '#667eea' });
}

// Initialize badge on startup
browser.storage.local.get(['volumeBoost', 'isMuted'], (result) => {
  const volume = result.volumeBoost || 100;
  const isMuted = result.isMuted || false;
  updateBadge(isMuted ? 'X' : volume.toString());
});

// Update badge when active tab changes
browser.tabs.onActivated.addListener(() => {
  browser.storage.local.get(['volumeBoost', 'isMuted'], (result) => {
    const volume = result.volumeBoost || 100;
    const isMuted = result.isMuted || false;
    updateBadge(isMuted ? 'X' : volume.toString());
  });
});

// Create context menu for audio elements
browser.contextMenus.create({
  id: 'boost-audio',
  title: 'Boost This Audio',
  contexts: ['audio', 'video']
});

browser.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'boost-audio') {
    browser.storage.local.set({ volumeBoost: 200 });
    browser.tabs.sendMessage(tab.id, {
      action: 'setVolume',
      volume: 200
    }).catch((error) => {
          console.warn('Failed to set volume:', error);
        });
    updateBadge('200');
  }
});

// Handle spectrum updates from content script
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'spectrumUpdate') {
    // Update spectrum in popup if it's open
    const data = request.data;
    // This would be sent to the popup for real-time visualization
  }
});

// Listen to storage changes and update badge
browser.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local') {
    if (changes.volumeBoost || changes.isMuted) {
      browser.storage.local.get(['volumeBoost', 'isMuted'], (result) => {
        const volume = result.volumeBoost || 100;
        const isMuted = result.isMuted || false;
        updateBadge(isMuted ? 'X' : volume.toString());
      });
    }
  }
});
