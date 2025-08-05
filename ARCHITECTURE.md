# Absence Management System - Architecture Overview

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           ABSENCE MANAGEMENT SYSTEM                            │
│                              React Application                                  │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                                 ENTRY POINT                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/index.js                                                                  │
│  ├── ReactDOM.render()                                                         │
│  └── App Component                                                             │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              APP COMPONENT                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/App.js                                                                    │
│  ├── AppProvider (Context Wrapper)                                             │
│  └── Layout Component                                                          │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            GLOBAL STATE LAYER                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/context/AppContext.js                                                     │
│  ├── AppStateContext (Global State)                                            │
│  ├── AppDispatchContext (Actions)                                              │
│  ├── useAppState() Hook                                                        │
│  ├── useAppDispatch() Hook                                                     │
│  └── appReducer (State Management)                                             │
│                                                                                 │
│  State Management:                                                              │
│  • currentView, sidebarCollapsed, isDarkMode                                   │
│  • selectedMonth, filteredEmployees                                            │
│  • absenceData, bulkEditMode                                                   │
│  • Employee data, KPI data, Chart data                                         │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/data/appData.js                                                           │
│  ├── employees[] (8 employees with full details)                               │
│  ├── departments[], locations[], roles[]                                       │
│  ├── absenceTypes{} (P, A, H, V, S, WFH, T, C)                                │
│  ├── kpiData{} (metrics and statistics)                                        │
│  └── chartData{} (trends and analytics)                                        │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             LAYOUT LAYER                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/components/Layout/                                                         │
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │     Header      │  │     Sidebar     │  │   MainContent   │                │
│  │   Layout.js     │  │   Layout.js     │  │   Layout.js     │                │
│  ├─────────────────┤  ├─────────────────┤  ├─────────────────┤                │
│  │ • Logo/Title    │  │ • Navigation    │  │ • View Router   │                │
│  │ • User Menu     │  │ • Menu Items    │  │ • Dynamic Views │                │
│  │ • Theme Toggle  │  │ • Collapse      │  │ • Content Area  │                │
│  │ • Notifications │  │ • Active State  │  │                 │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              VIEW LAYER                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/components/Views/                                                          │
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │   Dashboard     │  │  AbsenceGrid    │  │ EmployeeManage  │                │
│  │ Dashboard.js    │  │ AbsenceGrid.js  │  │    ment.js      │                │
│  ├─────────────────┤  ├─────────────────┤  ├─────────────────┤                │
│  │ • KPI Cards     │  │ • Calendar Grid │  │ • Employee List │                │
│  │ • Charts        │  │ • Absence Types │  │ • Add/Edit      │                │
│  │ • Activity Feed │  │ • Bulk Actions  │  │ • Department    │                │
│  │ • Overview      │  │ • Export/Import │  │ • Search/Filter │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│                                                                                 │
│  ┌─────────────────┐                                                           │
│  │    Reports      │                                                           │
│  │   Reports.js    │                                                           │
│  ├─────────────────┤                                                           │
│  │ • Analytics     │                                                           │
│  │ • Export Data   │                                                           │
│  │ • Custom Reports│                                                           │
│  │ • Trends        │                                                           │
│  └─────────────────┘                                                           │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           UI COMPONENTS LAYER                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/components/UI/                                                             │
│                                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐              │
│  │   Button    │ │   Modal     │ │  DataTable  │ │  KPICard    │              │
│  │ Button.js   │ │  Modal.js   │ │DataTable.js │ │ KPICard.js  │              │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘              │
│                                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐              │
│  │SearchInput  │ │    Toast    │ │ActivityFeed │ │             │              │
│  │SearchInput  │ │  Toast.js   │ │ActivityFeed │ │             │              │
│  │    .js      │ │             │ │    .js      │ │             │              │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘              │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CHARTS LAYER                                         │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/components/Charts/                                                         │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                    ChartContainer.js                                    │   │
│  ├─────────────────────────────────────────────────────────────────────────┤   │
│  │ • Chart.js Integration                                                  │   │
│  │ • Line Charts (Absence Trends)                                         │   │
│  │ • Doughnut Charts (Leave Distribution)                                 │   │
│  │ • Responsive Design                                                     │   │
│  │ • Dynamic Data Binding                                                  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            HOOKS LAYER                                         │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/hooks/                                                                     │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                    useNotification.js                                   │   │
│  ├─────────────────────────────────────────────────────────────────────────┤   │
│  │ • Toast Notifications                                                   │   │
│  │ • Success/Error/Warning Messages                                        │   │
│  │ • Auto-dismiss Logic                                                    │   │
│  │ • Queue Management                                                      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            STYLING LAYER                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│  src/styles/                                                                    │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                      globals.css                                        │   │
│  ├─────────────────────────────────────────────────────────────────────────┤   │
│  │ • CSS Variables (Light/Dark Theme)                                      │   │
│  │ • Component Styles                                                      │   │
│  │ • Grid Layouts                                                          │   │
│  │ • Responsive Design                                                     │   │
│  │ • Material Icons Integration                                            │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                       index.css                                         │   │
│  ├─────────────────────────────────────────────────────────────────────────┤   │
│  │ • Base Styles                                                           │   │
│  │ • Reset/Normalize                                                       │   │
│  │ • Typography                                                            │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Static Data   │    │  Global State   │    │  UI Components  │
│   (appData.js)  │───▶│  (AppContext)   │───▶│   (Views/UI)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       ▼                       │
         │              ┌─────────────────┐              │
         │              │   useReducer    │              │
         │              │   (Actions)     │              │
         │              └─────────────────┘              │
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │    Component Updates    │
                    │   (Re-render Cycle)     │
                    └─────────────────────────┘
```

## 🔧 Component Hierarchy

```
App
├── AppProvider (Context)
└── Layout
    ├── Header
    │   ├── Logo/Title
    │   ├── User Menu
    │   └── Theme Toggle
    ├── Sidebar
    │   ├── Navigation Menu
    │   ├── Menu Items
    │   └── Collapse Toggle
    └── MainContent
        └── Views (Dynamic)
            ├── Dashboard
            │   ├── KPICard (×4)
            │   ├── ChartContainer (×2)
            │   └── ActivityFeed
            ├── AbsenceGrid
            │   ├── Filters
            │   ├── Calendar Grid
            │   └── Legend
            ├── EmployeeManagement
            │   ├── SearchInput
            │   ├── DataTable
            │   └── Modal (Add/Edit)
            └── Reports
                ├── ChartContainer
                └── Export Options
```

## 🎯 Key Features & Functionality

### 1. **Dashboard View**
- **KPI Cards**: Total employees, present today, on leave, attendance rate
- **Charts**: Absence trends (line chart), leave type distribution (doughnut)
- **Activity Feed**: Recent absence requests and updates

### 2. **Absence Grid View**
- **Calendar Grid**: 30-day view with employee rows
- **Absence Types**: P, A, H, V, S, WFH, T, C with color coding
- **Bulk Operations**: Edit multiple entries, export data
- **Filters**: Department, month, view mode (Month/Week)

### 3. **Employee Management**
- **Employee List**: Full employee details with search/filter
- **CRUD Operations**: Add, edit, delete employees
- **Department Management**: Organize by departments and roles

### 4. **Reports & Analytics**
- **Trend Analysis**: Historical absence patterns
- **Export Functionality**: CSV/PDF reports
- **Custom Reports**: Filtered data exports

## 🛠️ Technology Stack

### **Frontend Framework**
- **React 19.1.0**: Core framework with hooks and context
- **Material-UI 7.2.0**: Component library and icons
- **Styled Components 6.1.19**: CSS-in-JS styling

### **Data Visualization**
- **Chart.js 4.5.0**: Chart rendering engine
- **React-ChartJS-2 5.3.0**: React wrapper for Chart.js

### **State Management**
- **React Context API**: Global state management
- **useReducer Hook**: Complex state logic
- **Custom Hooks**: Reusable stateful logic

### **Development Tools**
- **React Scripts 5.0.1**: Build and development tools
- **Testing Library**: Unit and integration testing
- **ESLint**: Code quality and consistency

## 🔄 State Management Flow

```
User Action → Dispatch Action → Reducer → State Update → Component Re-render
     │              │              │           │              │
     │              │              │           │              └─ UI Updates
     │              │              │           └─ Context Propagation
     │              │              └─ State Calculation
     │              └─ Action Type & Payload
     └─ Button Click, Form Submit, etc.
```

## 📱 Responsive Design

- **Desktop**: Full layout with sidebar and main content
- **Tablet**: Collapsible sidebar, optimized grid
- **Mobile**: Stacked layout, touch-friendly controls

## 🎨 Theme System

- **Light/Dark Mode**: CSS custom properties
- **Color Scheme**: Consistent color palette
- **Material Design**: Following Material-UI guidelines

This architecture provides a scalable, maintainable, and user-friendly absence management system with clear separation of concerns and modern React best practices.