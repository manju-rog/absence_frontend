# 🚀 Quick Start Guide - Frontend Only

## One-Click Setup and Launch

### For Windows Users:
1. **Double-click** `setup-and-run.bat`
2. That's it! The script will:
   - Check if Node.js is installed
   - Install all dependencies automatically
   - Launch the frontend at http://localhost:3000

### For Mac/Linux Users:
1. **Double-click** `setup-and-run.sh` or run in terminal:
   ```bash
   ./setup-and-run.sh
   ```
2. That's it! The script will:
   - Check if Node.js is installed
   - Install all dependencies automatically
   - Launch the frontend at http://localhost:3000

## What You'll Get

✅ **Complete Frontend Application** with:
- **Dashboard** with KPIs and charts
- **Employee Management** (5 demo employees: Manju, Shreyas, Ganesh, Suhas, Anushri)
- **Absence Grid** with Excel export functionality
- **Beautiful glassmorphism buttons** (iOS 16+ style)
- **Reports section** with custom report builder
- **Email functionality** (UI only, no actual emails sent)

## Demo Features

### 👥 **Pre-loaded Employees:**
- **Manju** - Engineering Manager
- **Shreyas** - Senior Developer  
- **Ganesh** - Full Stack Developer
- **Suhas** - Tech Lead
- **Anushri** - QA Lead

### 📊 **Excel Export:**
- Click "Export Excel" in Absence Grid
- Generates comprehensive attendance report
- Includes summary statistics and department breakdown

### 🎨 **UI Features:**
- Modern glassmorphism design
- Responsive layout
- Dark/light theme support
- Interactive charts and KPIs

## Prerequisites

**Only Node.js is required:**
- Download from: https://nodejs.org/
- Install the LTS version
- The setup script will check and guide you if needed

## Troubleshooting

### If Node.js is not installed:
1. Go to https://nodejs.org/
2. Download and install LTS version
3. Restart the setup script

### If dependencies fail to install:
The script automatically tries alternative methods:
- Standard: `npm install`
- Fallback: `npm install --legacy-peer-deps`
- Cache clear and retry

### If port 3000 is busy:
- The script will ask if you want to use a different port
- Choose 'Y' to use an alternative port

## Manual Setup (if scripts don't work)

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm start
```

## What's Included

```
absence-management-system/
├── src/
│   ├── components/     # React components
│   ├── data/          # Demo data (5 employees)
│   ├── styles/        # CSS with glassmorphism
│   └── services/      # API services (demo mode)
├── public/            # Static files
├── package.json       # Dependencies
└── setup-and-run.*   # Auto-setup scripts
```

## Support

If you encounter any issues:
1. Make sure Node.js is installed
2. Check your internet connection
3. Try running the setup script again
4. For manual setup, use the commands above

**Enjoy your beautiful absence management system! 🎉**