# 🔰 Beginner's Guide to Absence Management System

## 👋 Welcome! This guide is for non-technical people

This document explains how to modify your absence management system without being a programmer. Think of this as your "instruction manual" for making changes.

---

## 📋 Table of Contents
1. [Understanding the Files](#understanding-the-files)
2. [Adding New Employees](#adding-new-employees)
3. [Changing Absence Types](#changing-absence-types)
4. [Updating Dashboard Numbers](#updating-dashboard-numbers)
5. [Modifying the Calendar Grid](#modifying-the-calendar-grid)
6. [Changing Colors and Appearance](#changing-colors-and-appearance)
7. [Common Mistakes to Avoid](#common-mistakes-to-avoid)

---

## 🗂️ Understanding the Files

### 📁 Most Important Files (the ones you'll change):

**`src/data/appData.js`** - Your "database"
- Contains all employee information
- Defines absence types (P, A, H, etc.)
- Stores dashboard statistics
- **This is where you'll make most changes**

**`src/components/Views/AbsenceGrid.js`** - The calendar grid
- Shows the monthly attendance table
- Contains the sample absence data
- **Change this to mark who's absent when**

**`src/components/Views/Dashboard.js`** - The dashboard page
- Shows the overview with cards and charts
- **Change this to modify what statistics show**

### 📁 Files You Probably Won't Need to Change:
- `src/App.js` - Main app setup
- `src/context/AppContext.js` - Data management system
- `src/components/Layout/` - Header, sidebar, layout
- `src/components/UI/` - Buttons, cards, etc.

---

## 👥 Adding New Employees

### Step 1: Open `src/data/appData.js`
### Step 2: Find the `employees:` section
### Step 3: Copy an existing employee and modify:

```javascript
// Add this AFTER the last employee (before the closing bracket)
{
  id: 9,                                    // ⚠️ IMPORTANT: Use next number in sequence
  name: "Your New Employee Name",           // Change this
  email: "newemp@company.com",             // Change this
  phone: "+91-9876543218",                 // Change this
  systemName: "LDNR-DEV-09",              // Change this
  systemIP: "192.168.1.109",              // Change this
  department: "Development",                // Choose from existing departments
  role: "Junior Developer",                // Choose from existing roles
  location: "Bengaluru",                   // Choose from existing locations
  manager: "Suhas Reddy",                  // Choose existing manager
  joinDate: "2024-01-15",                  // Change to actual join date
  employeeId: "EMP009"                     // Change to next employee ID
},
```

### ⚠️ Important Rules:
- **Never use the same `id` twice** - each employee needs a unique number
- **Use exact department names** from the departments list
- **Don't forget the comma** after the closing bracket
- **Keep the same format** (quotes, colons, etc.)

---

## 📊 Changing Absence Types

### What are Absence Types?
These are the codes used in the calendar grid:
- **P** = Present (green)
- **A** = Absent (red)
- **H** = Half Day (orange)
- **V** = Vacation (blue)
- **S** = Sick (purple)
- **WFH** = Work From Home (brown)

### To Add a New Absence Type:

1. **Open `src/data/appData.js`**
2. **Find the `absenceTypes:` section**
3. **Add your new type:**

```javascript
// Add this inside absenceTypes (before the closing bracket)
"PTO": { 
  label: "Paid Time Off",     // Full name that shows in legend
  color: "#FF5722",          // Color code (use a color picker website)
  icon: "event_available"    // Material icon name
},
```

### 🎨 Choosing Colors:
- Use websites like https://htmlcolorcodes.com/
- Format: `"#RRGGBB"` (always start with #, use 6 characters)
- Examples: `"#FF0000"` (red), `"#00FF00"` (green), `"#0000FF"` (blue)

### 🔍 Choosing Icons:
- Use Material Icons: https://fonts.google.com/icons
- Copy the icon name exactly (like `"event_available"`)

---

## 📈 Updating Dashboard Numbers

### The Dashboard Cards Show:
1. **Total Employees** - How many people work here
2. **Present Today** - How many are at work today
3. **On Leave Today** - How many are absent today
4. **Attendance Rate** - Percentage of good attendance

### To Change These Numbers:

1. **Open `src/data/appData.js`**
2. **Find the `kpiData:` section**
3. **Change the numbers:**

```javascript
kpiData: {
  totalEmployees: 12,        // Change to actual number of employees
  presentToday: 10,          // Change based on today's attendance
  onLeaveToday: 2,           // Change based on today's absences
  attendanceRate: 88.5,      // Change to actual percentage
  pendingRequests: 5,        // Change to actual pending requests
  thisMonthAbsences: 18      // Change to actual monthly absences
},
```

### 🧮 Calculating Attendance Rate:
**Formula:** `(Days Present ÷ Total Possible Days) × 100`

**Example:** 
- Employee worked 22 days out of 25 possible days
- Calculation: `(22 ÷ 25) × 100 = 88%`

---

## 📅 Modifying the Calendar Grid

### Understanding the Grid Data:
The calendar shows who's absent on which days. This data is stored in `AbsenceGrid.js`.

### To Mark Someone Absent:

1. **Open `src/components/Views/AbsenceGrid.js`**
2. **Find the `absenceData` section**
3. **Add or change entries:**

```javascript
// Example: Mark employee ID 1 as sick on day 15
1: { 
  7: 'WFH',    // June 7th: Work From Home
  11: 'WFH',   // June 11th: Work From Home
  15: 'S',     // June 15th: Sick (NEW ENTRY)
  21: 'WFH'    // June 21st: Work From Home
},
```

### 📝 How to Read Employee IDs:
Look in `appData.js` in the employees section:
- Shreyas = ID 1
- Anushri = ID 2
- Suhas = ID 3
- etc.

### 📅 Day Numbers:
- Use 1-30 for June (30 days)
- Use 1-31 for months with 31 days
- Use 1-28 for February

### 🏷️ Absence Codes:
- `'P'` = Present
- `'A'` = Absent
- `'H'` = Half Day
- `'V'` = Vacation
- `'S'` = Sick
- `'WFH'` = Work From Home

---

## 🎨 Changing Colors and Appearance

### Changing Absence Type Colors:

1. **Open `src/data/appData.js`**
2. **Find `absenceTypes:`**
3. **Change the color codes:**

```javascript
"A": { 
  label: "Absent", 
  color: "#FF0000",    // Change this to any color code
  icon: "cancel" 
},
```

### 🌈 Popular Color Codes:
- Red: `"#FF0000"`
- Green: `"#00FF00"`
- Blue: `"#0000FF"`
- Orange: `"#FFA500"`
- Purple: `"#800080"`
- Pink: `"#FFC0CB"`
- Yellow: `"#FFFF00"`

### Changing Month Length:

1. **Open `src/components/Views/AbsenceGrid.js`**
2. **Find `const daysInMonth = 30;`**
3. **Change the number:**

```javascript
const daysInMonth = 31;  // For months with 31 days
const daysInMonth = 28;  // For February
const daysInMonth = 30;  // For months with 30 days
```

---

## ⚠️ Common Mistakes to Avoid

### 1. **Syntax Errors** (Breaking the Code)
❌ **DON'T DO:**
```javascript
name: John Smith,        // Missing quotes
email: "john@company.com"  // Missing comma
```

✅ **DO THIS:**
```javascript
name: "John Smith",      // Has quotes
email: "john@company.com",  // Has comma
```

### 2. **Duplicate IDs**
❌ **DON'T DO:**
```javascript
{ id: 1, name: "John" },
{ id: 1, name: "Jane" },  // Same ID!
```

✅ **DO THIS:**
```javascript
{ id: 1, name: "John" },
{ id: 2, name: "Jane" },  // Different IDs
```

### 3. **Wrong Department Names**
❌ **DON'T DO:**
```javascript
department: "Engineering",  // Not in the departments list
```

✅ **DO THIS:**
```javascript
department: "Development",  // Matches exactly
```

### 4. **Missing Commas**
❌ **DON'T DO:**
```javascript
{
  name: "John"
  email: "john@company.com"  // Missing comma after "John"
}
```

✅ **DO THIS:**
```javascript
{
  name: "John",              // Has comma
  email: "john@company.com"
}
```

---

## 🆘 What to Do If Something Breaks

### If the App Won't Load:
1. **Check the browser console** (F12 key)
2. **Look for red error messages**
3. **Common fixes:**
   - Add missing commas
   - Add missing quotes
   - Check for duplicate IDs
   - Make sure brackets match `{ }`

### If Data Doesn't Show:
1. **Check spelling** of department names, roles, etc.
2. **Make sure employee IDs are unique**
3. **Verify absence codes match** the absenceTypes

### If Colors Don't Work:
1. **Check color format:** Must be `"#RRGGBB"`
2. **Use 6 characters** after the #
3. **Use valid hex colors** (0-9, A-F)

---

## 🎯 Quick Reference

### File Locations:
- **Employee data:** `src/data/appData.js` → `employees:`
- **Absence types:** `src/data/appData.js` → `absenceTypes:`
- **Dashboard numbers:** `src/data/appData.js` → `kpiData:`
- **Calendar absences:** `src/components/Views/AbsenceGrid.js` → `absenceData`

### Absence Codes:
- **P** = Present (green)
- **A** = Absent (red)
- **H** = Half Day (orange)
- **V** = Vacation (blue)
- **S** = Sick (purple)
- **WFH** = Work From Home (brown)

### Remember:
- Always use quotes around text: `"like this"`
- Always use commas between items: `item1, item2, item3`
- Employee IDs must be unique numbers
- Department names must match exactly
- Color codes start with # and have 6 characters

---

## 📞 Need Help?

If you get stuck:
1. **Double-check the examples** in this guide
2. **Look at existing working examples** in the code
3. **Make small changes** and test them
4. **Ask a developer** to help with complex changes

Remember: It's better to make small changes and test them than to change everything at once!