// Background service worker for the extension
// Handles installation and any background tasks

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('CRA Assistant installed!');
    // Open welcome page or setup on first install
    chrome.tabs.create({
      url: chrome.runtime.getURL('pages/popup.html')
    });
  } else if (details.reason === 'update') {
    console.log('CRA Assistant updated!');
  }
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getData') {
    // Fetch user data from storage
    chrome.storage.local.get('craData', (data) => {
      sendResponse({ data: data.craData });
    });
    return true; // Keep channel open for async response
  }
  
  if (request.action === 'saveData') {
    // Save data to storage
    chrome.storage.local.set({ craData: request.data }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Optional: Monitor tab updates to provide contextual help
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Check if user is on CRA calculator
    if (tab.url.includes('canada.ca') || tab.url.includes('cra-arc.gc.ca')) {
      console.log('User is on CRA site');
      // Could send a message to content script here if needed
    }
  }
});
