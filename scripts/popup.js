function switchTab(tabName, e) {
  document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
  if (e?.target) e.target.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
  document.getElementById(tabName + 'Tab')?.classList.add('active');
}
window.switchTab = switchTab;

function clearData() {
  if (!confirm('Are you sure you want to clear all saved data?')) return;

  chrome.storage.local.remove('craData', () => {
    if (chrome.runtime.lastError) {
      console.error('Storage error:', chrome.runtime.lastError);
      return;
    }

    // Reset UI
    document.getElementById('setupForm').reset();
    
    const status = document.getElementById('statusDisplay');
    status.className = 'status not-ready';
    status.innerHTML = `<span class="status-icon">⚙️</span><span>Setup required - fill out your information below</span>`;
    
    document.getElementById('successMessage').style.display = 'none';

    // Notify all content scripts that data was cleared
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        if (tab.url?.includes('canada.ca') || tab.url?.includes('cra-arc.gc.ca')) {
          chrome.tabs.sendMessage(tab.id, { action: 'dataCleared' }).catch(() => {});
        }
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('setupForm');
  const status = document.getElementById('statusDisplay');
  const successMsg = document.getElementById('successMessage');

  document.getElementById('clearBtn').addEventListener('click', clearData);

  // Load saved data
  chrome.storage.local.get('craData', ({ craData }) => {
    if (!craData) return;

    document.getElementById('province').value = craData.province || '';
    document.getElementById('payPeriod').value = craData.payPeriod || '';
    document.getElementById('grossIncome').value = craData.grossIncome || '';
    document.getElementById('federalClaimCode').value = craData.federalClaimCode || '1';
    document.getElementById('federalClaimAmount').value = craData.federalClaimAmount || '';

    status.className = 'status ready';
    status.innerHTML = `<span class="status-icon">✓</span><span>Ready to assist! Go to CRA site to use.</span>`;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = {
      province: document.getElementById('province').value,
      payPeriod: document.getElementById('payPeriod').value,
      grossIncome: document.getElementById('grossIncome').value,
      federalClaimCode: document.getElementById('federalClaimCode').value,
      federalClaimAmount: document.getElementById('federalClaimAmount').value,
      timestamp: new Date().toISOString()
    };

    chrome.storage.local.set({ craData: formData }, () => {
      status.className = 'status ready';
      status.innerHTML = `<span class="status-icon">✓</span><span>Ready to assist! Go to CRA site to use.</span>`;
      successMsg.style.display = 'block';
      setTimeout(() => successMsg.style.display = 'none', 3000);
    });
  });
});