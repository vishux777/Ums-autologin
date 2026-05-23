// Background Service Worker
// Made by DarkExploiter

chrome.commands.onCommand.addListener((command) => {
  if (command === 'trigger-ums-login') {
    // Check if UMS tab already open
    chrome.tabs.query({ url: 'https://ums.lpu.in/*' }, (tabs) => {
      if (tabs.length > 0) {
        // Focus existing tab and reload to trigger auto-login
        chrome.tabs.update(tabs[0].id, { active: true });
        chrome.windows.update(tabs[0].windowId, { focused: true });
        chrome.tabs.reload(tabs[0].id);
      } else {
        // Open new UMS tab
        chrome.tabs.create({ url: 'https://ums.lpu.in/lpuums/' });
      }
    });
  }
});
