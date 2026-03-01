console.log('🍁 CRA Assistant loaded');

let userData = null;
let assistantButton = null;

// Province mapping: user-friendly to CRA codes
const PROVINCE_MAP = {
  'AB': 'ALBERTA',
  'BC': 'BRITISH_COLUMBIA',
  'MB': 'MANITOBA',
  'NB': 'NEW_BRUNSWICK',
  'NL': 'NEWFOUNDLAND_AND_LABRADOR',
  'NS': 'NOVA_SCOTIA',
  'ON': 'ONTARIO',
  'PE': 'PRINCE_EDWARD_ISLAND',
  'QC': 'QUEBEC',
  'SK': 'SASKATCHEWAN',
  'NT': 'NORTHWEST_TERRITORIES',
  'NU': 'NUNAVUT',
  'YT': 'YUKON'
};

// Pay period mapping
const PAY_PERIOD_MAP = {
  'weekly': 'WEEKLY_52PP',
  'biweekly': 'BI_WEEKLY',
  'semimonthly': 'SEMI_MONTHLY',
  'monthly': 'MONTHLY_12PP',
  'daily': 'DAILY'
};

// Load user data from storage
async function loadUserData() {
  const data = await chrome.storage.local.get('craData');
  userData = data.craData;
  return userData;
}

// Create floating assistant button
function createAssistantButton() {
  if (assistantButton) return;
  
  assistantButton = document.createElement('div');
  assistantButton.id = 'cra-assistant-button';
  assistantButton.innerHTML = `
    <div class="cra-btn-content">
      <span class="cra-icon">🍁</span>
      <span class="cra-text">Fill This Page</span>
    </div>
  `;
  
  assistantButton.addEventListener('click', handleFillPage);
  document.body.appendChild(assistantButton);
}

// Remove assistant button
function removeAssistantButton() {
  if (assistantButton) {
    assistantButton.remove();
    assistantButton = null;
  }
}

// Main fill handler
async function handleFillPage() {
  if (!userData) {
    await loadUserData();
  }
  
  if (!userData) {
    showNotification('Please set up your information first!', 'error');
    return;
  }
  
  showNotification('Filling page...', 'info');
  
  // Detect which page we're on by looking at visible fields
  const pageType = detectPageType();
  
  let filledCount = 0;
  
  switch(pageType) {
    case 'page1':
      filledCount = fillPage1();
      break;
    case 'page2':
      filledCount = fillPage2();
      break;
    case 'page3':
      filledCount = fillPage3();
      break;
    default:
      filledCount = fillGenericPage();
  }
  
  if (filledCount > 0) {
    showNotification(`Filled ${filledCount} field(s)! Review and click Next.`, 'success');
  } else {
    showNotification('No recognized fields on this page.', 'warning');
  }
}

// Detect which page we're on
function detectPageType() {
  // Look for distinctive text/fields on each page
  const pageText = document.body.textContent;
  
  if (pageText.includes('Province or territory of employment') && 
      pageText.includes('Pay period frequency')) {
    return 'page1';
  }
  
  if (pageText.includes('Salary or wages income per pay period') ||
      pageText.includes('Vacation pay')) {
    return 'page2';
  }
  
  if (pageText.includes('Total claim amount from employee\'s federal Form TD1') ||
      pageText.includes('CPP and second additional CPP')) {
    return 'page3';
  }
  
  return 'unknown';
}

// Fill Page 1: Basic info (province, pay period, date)
function fillPage1() {
  console.log('Filling Page 1: Basic info');
  let filled = 0;
  
  // Find province dropdown by label
  const provinceSelect = findFieldByLabel('Province or territory of employment');
  if (provinceSelect && provinceSelect.tagName === 'SELECT') {
    const provinceCode = PROVINCE_MAP[userData.province];
    if (setSelectValue(provinceSelect, provinceCode)) {
      highlightField(provinceSelect);
      filled++;
    }
  }
  
  // Find pay period dropdown by label
  const payPeriodSelect = findFieldByLabel('Pay period frequency');
  if (payPeriodSelect && payPeriodSelect.tagName === 'SELECT') {
    const payPeriodCode = PAY_PERIOD_MAP[userData.payPeriod];
    if (setSelectValue(payPeriodSelect, payPeriodCode)) {
      highlightField(payPeriodSelect);
      filled++;
    }
  }
  
  // Set date to today (optional, user might want to change)
  const today = new Date();
  const yearSelect = document.querySelector('#datePaidYear');
  if (yearSelect) {
    setSelectValue(yearSelect, today.getFullYear().toString());
    filled++;
  }
  
  // Find month and day dropdowns (they don't have good IDs, find by nearby text)
  const allSelects = document.querySelectorAll('select');
  allSelects.forEach(select => {
    const options = Array.from(select.options).map(o => o.text);
    if (options.includes('January') || options.includes('February')) {
      // This is the month dropdown
      const month = (today.getMonth() + 1).toString().padStart(2, '0');
      setSelectValue(select, month);
      filled++;
    } else if (options.length > 20 && options[1] === '01') {
      // This is probably the day dropdown
      const day = today.getDate().toString().padStart(2, '0');
      setSelectValue(select, day);
      filled++;
    }
  });
  
  return filled;
}

// Fill Page 2: Income and deductions
function fillPage2() {
  console.log('Filling Page 2: Income');
  let filled = 0;
  
  // Find salary field by label
  const salaryField = findFieldByLabel('Salary or wages income per pay period');
  if (salaryField && (salaryField.type === 'text' || salaryField.type === 'number')) {
    salaryField.value = userData.grossIncome;
    salaryField.dispatchEvent(new Event('input', { bubbles: true }));
    salaryField.dispatchEvent(new Event('change', { bubbles: true }));
    highlightField(salaryField);
    filled++;
  }
  
  // Select "No bonus or retroactive payment" radio button
  const radioButtons = document.querySelectorAll('input[name="salaryType"]');
  radioButtons.forEach(radio => {
    const label = getFieldLabel(radio);
    if (label.includes('No bonus or retroactive payment')) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      filled++;
    }
  });
  
  // Leave all checkboxes unchecked (user can manually check if needed)
  // Unless you want to add more fields to the setup form
  
  return filled;
}

// Fill Page 3: TD1 and CPP/EI
function fillPage3() {
  console.log('Filling Page 3: TD1 and CPP/EI');
  let filled = 0;
  
  // Select "Claim codes" radio button
  const td1Radios = document.querySelectorAll('input[name="td1ClaimCodeType"]');
  td1Radios.forEach(radio => {
    const label = getFieldLabel(radio);
    if (label.includes('Claim codes')) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      filled++;
    }
  });
  
  // Wait a moment for conditional fields to appear
  setTimeout(() => {
    // Find federal claim amount field
    const federalClaimField = findFieldByLabel('Total claim amount from employee\'s federal Form TD1');
    if (federalClaimField && (federalClaimField.type === 'text' || federalClaimField.type === 'number')) {
      // Use basic personal amount (15,705 for 2024) if user didn't specify
      const claimAmount = userData.federalClaimCode === '1' ? '15705' : userData.federalClaimAmount || '15705';
      federalClaimField.value = claimAmount;
      federalClaimField.dispatchEvent(new Event('input', { bubbles: true }));
      federalClaimField.dispatchEvent(new Event('change', { bubbles: true }));
      highlightField(federalClaimField);
    }
  }, 500);
  
  // For CPP/EI, select the default options (not maxed out, not exempt)
  // Most users will want the calculator to compute these
  
  return filled;
}

// Generic page filler (tries to match any fields)
function fillGenericPage() {
  console.log('Attempting generic fill...');
  
  // Try to find and fill any matching fields
  const allInputs = document.querySelectorAll('input, select');
  let filledCount = 0;
  
  allInputs.forEach(input => {
    const label = getFieldLabel(input).toLowerCase();
    
    if (label.includes('province') || label.includes('prov')) {
      if (input.tagName === 'SELECT') {
        const provinceCode = PROVINCE_MAP[userData.province];
        if (setSelectValue(input, provinceCode)) {
          filledCount++;
        }
      }
    }
    
    if (label.includes('pay') && label.includes('period')) {
      if (input.tagName === 'SELECT') {
        const payPeriodCode = PAY_PERIOD_MAP[userData.payPeriod];
        if (setSelectValue(input, payPeriodCode)) {
          filledCount++;
        }
      }
    }
    
    if (label.includes('salary') || label.includes('gross') || label.includes('income')) {
      if (input.type === 'text' || input.type === 'number') {
        input.value = userData.grossIncome;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        filledCount++;
      }
    }
  });
  
  if (filledCount === 0) {
    showNotification('No recognized fields on this page.', 'warning');
  }
  
  return filledCount;
}

// Helper: Find field by label text
function findFieldByLabel(labelText) {
  const allLabels = document.querySelectorAll('label');
  for (let label of allLabels) {
    if (label.textContent.trim().includes(labelText)) {
      // Found the label, now find its associated field
      if (label.htmlFor) {
        return document.getElementById(label.htmlFor);
      }
      // If no htmlFor, look for input inside label
      const input = label.querySelector('input, select, textarea');
      if (input) return input;
      // Look for next sibling
      const next = label.nextElementSibling;
      if (next && (next.tagName === 'INPUT' || next.tagName === 'SELECT' || next.tagName === 'TEXTAREA')) {
        return next;
      }
    }
  }
  return null;
}

// Helper: Get label text for a field
function getFieldLabel(field) {
  // Try to find associated label
  if (field.id) {
    const label = document.querySelector(`label[for="${field.id}"]`);
    if (label) return label.textContent;
  }
  
  // Try parent label
  const parentLabel = field.closest('label');
  if (parentLabel) return parentLabel.textContent;
  
  // Try previous sibling
  const prevLabel = field.previousElementSibling;
  if (prevLabel && prevLabel.tagName === 'LABEL') {
    return prevLabel.textContent;
  }
  
  // Try name or placeholder
  return field.name || field.placeholder || '';
}

// Helper: Set select dropdown value
function setSelectValue(select, value) {
  // Try exact match first
  for (let option of select.options) {
    if (option.value === value) {
      select.value = option.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
  }
  
  // Try partial match (case insensitive)
  const valueLower = value.toLowerCase();
  for (let option of select.options) {
    if (option.value.toLowerCase().includes(valueLower) ||
        option.textContent.toLowerCase().includes(valueLower)) {
      select.value = option.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
  }
  
  return false;
}

// Helper: Highlight filled field
function highlightField(field) {
  field.classList.add('cra-filled-field');
  setTimeout(() => {
    field.classList.remove('cra-filled-field');
  }, 2000);
}

// Show notification
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `cra-notification cra-notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Initialize
(async function init() {
  await loadUserData();
  
  if (userData) {
    createAssistantButton();
    console.log('🍁 CRA Assistant ready!');
  } else {
    console.log('🍁 CRA Assistant: No data found. Please set up first.');
  }
})();

// Listen for storage changes (if user updates data while on page)
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.craData) {
    userData = changes.craData.newValue;
    if (userData && !assistantButton) {
      createAssistantButton();
    } else if (!userData && assistantButton) {
      removeAssistantButton();
    }
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'dataCleared') {
    userData = null;
    removeAssistantButton();
    console.log('🍁 Data cleared from popup, removed assistant button');
  }
});