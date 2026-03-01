# 🍁 CRA Payroll Calculator Assistant

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green.svg)

A Chrome extension that helps you fill out the Canada Revenue Agency's Payroll Deductions Online Calculator quickly and accurately.

> **⚠️ Disclaimer:** This extension is not affiliated with the Government of Canada or CRA. Always review autofilled information before submitting to CRA.

## 🎬 Demo

[Add a GIF or screenshot here showing the extension in action]

## Features

- ✅ One-time setup form for your tax information
- ✅ Floating "Fill This Page" button on CRA calculator pages
- ✅ Smart field detection and autofill
- ✅ Step-by-step page filling
- ✅ Data stored locally (never sent anywhere)
- ✅ Beautiful, modern UI

## Installation

### Step 1: Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `cra-autofiller` folder

### Step 2: Setup Your Information

1. Click the extension icon in your toolbar (🍁)
2. Fill out the setup form with your tax information:
   - Calculation type (Salary, Commission, or Pension)
   - Province of employment
   - Pay period frequency
   - Gross income per pay period
   - Federal and provincial claim codes
3. Click **Save Information**

### Step 3: Use the Assistant

1. Navigate to the [CRA Payroll Calculator](https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-businesses/payroll-deductions-online-calculator.html)
2. Look for the floating **🍁 Fill This Page** button (bottom-right)
3. Click it to autofill the current page
4. Review the filled information
5. Click the Next/Continue button on the CRA site
6. Repeat for each page until complete!

## Supported Calculation Types

- ✅ Salary calculations
- ✅ Commission calculations
- ✅ Pension calculations

## Privacy & Security

- 🔒 All data is stored locally in your browser
- 🔒 No data is ever sent to any external server
- 🔒 Open source - you can review all the code
- 🔒 Only works on official CRA websites

## Troubleshooting

**Extension not showing up?**
- Make sure you've loaded it in `chrome://extensions/`
- Check that "Developer mode" is enabled

**Button not appearing on CRA site?**
- Make sure you've saved your information in the setup form
- Try refreshing the page
- Check that you're on the correct CRA calculator page

**Fields not filling correctly?**
- The CRA website may have changed - please report issues
- Try clicking the button again
- Some fields may need manual review/adjustment

**Need to update your information?**
- Click the extension icon
- Edit your information
- Click Save Information again

## Files Structure

```
cra-autofiller/
├── icons/
│   ├── icon16.png        # Extension icon (16x16)
│   ├── icon48.png        # Extension icon (48x48)
│   └── icon128.png       # Extension icon (128x128)
├── pages/
│   └── popup.html        # Setup form interface
├── scripts/
│   ├── background.js     # Background tasks
│   ├── content.js        # Main autofill logic
│   └── popup.js          # Setup form logic
├── styles/
│   └── content.css       # Floating button styles
├── manifest.json         # Extension configuration
└── README.md             # This file
```


## Technical Details

**Built with:**
- Manifest V3 (latest Chrome extension format)
- Vanilla JavaScript (no frameworks)
- Chrome Storage API
- Content Scripts for page interaction

## Notes

This extension is not affiliated with the Government of Canada or CRA. It's a productivity tool to help you fill out tax forms more quickly. Always review the filled information before submitting to CRA.

## Support

If you encounter any issues or have suggestions:
1. Check the Troubleshooting section above
2. Ensure the CRA website hasn't changed their form structure
3. Try clearing and re-entering your information

---

Made with 🍁 for Canadian taxpayers


## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⭐ Support

If this extension helped you, consider:
- Starring the repo ⭐
- Sharing it with others
- Contributing improvements
- Reporting bugs

## 🔗 Links

- [CRA Payroll Calculator](https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-businesses/payroll-deductions-online-calculator.html)

