import React, { createContext, useContext, useReducer, useEffect } from "react";
import { appData } from "../data/appData";
import api from "../services/api";

// Create contexts for the app's state and dispatch function
const AppStateContext = createContext();
const AppDispatchContext = createContext();

// Initial state of the application
const initialState = {
  currentView: "absences",
  sidebarCollapsed: false,
  isDarkMode: false,
  selectedMonth: "2024-06",
  employees: [],
  filteredEmployees: [],
  absenceRecords: [],
  absenceData: {},
  bulkEditMode: false,
  loading: {
    employees: false,
    absences: false,
    dashboard: false,
  },
  errors: {
    employees: null,
    absences: null,
    dashboard: null,
  },
  departments: appData.departments,
  locations: appData.locations,
  roles: appData.roles,
  absenceTypes: appData.absenceTypes,
  kpiData: {
    totalEmployees: 0,
    presentToday: 0,
    onLeaveToday: 0,
    attendanceRate: 0,
    pendingRequests: 0,
    thisMonthAbsences: 0,
  },
  chartData: {
    absenceTrends: [],
    leaveTypes: [],
  },
  globalSearch: {
    query: "",
    isActive: false,
    results: [],
  },
};

// The reducer function handles all state updates based on dispatched actions
function appReducer(state, action) {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, currentView: action.payload };

    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };

    case "TOGGLE_THEME":
      return { ...state, isDarkMode: !state.isDarkMode };

    case "SET_MONTH":
      return { ...state, selectedMonth: action.payload };

    case "FILTER_EMPLOYEES":
      return { ...state, filteredEmployees: action.payload };

    case "UPDATE_ABSENCE_DATA":
      return {
        ...state,
        absenceData: { ...state.absenceData, ...action.payload },
      };

    case "TOGGLE_BULK_EDIT":
      return { ...state, bulkEditMode: !state.bulkEditMode };

    // API Data Loading Actions
    case "LOAD_EMPLOYEES_START":
      return {
        ...state,
        loading: { ...state.loading, employees: true },
        errors: { ...state.errors, employees: null },
      };

    case "LOAD_EMPLOYEES_SUCCESS":
      return {
        ...state,
        employees: action.payload,
        filteredEmployees: action.payload,
        loading: { ...state.loading, employees: false },
        kpiData: {
          ...state.kpiData,
          totalEmployees: action.payload.length,
        },
      };

    case "LOAD_EMPLOYEES_ERROR":
      return {
        ...state,
        loading: { ...state.loading, employees: false },
        errors: { ...state.errors, employees: action.payload },
      };

    case "ADD_EMPLOYEE_SUCCESS":
      const updatedEmployees = [...state.employees, action.payload];
      return {
        ...state,
        employees: updatedEmployees,
        filteredEmployees: updatedEmployees,
        kpiData: {
          ...state.kpiData,
          totalEmployees: updatedEmployees.length,
        },
      };

    case "LOAD_ABSENCES_START":
      return {
        ...state,
        loading: { ...state.loading, absences: true },
        errors: { ...state.errors, absences: null },
      };

    case "LOAD_ABSENCES_SUCCESS":
      return {
        ...state,
        absenceRecords: action.payload,
        loading: { ...state.loading, absences: false },
      };

    case "LOAD_ABSENCES_ERROR":
      return {
        ...state,
        loading: { ...state.loading, absences: false },
        errors: { ...state.errors, absences: action.payload },
      };

    case "UPDATE_KPI_DATA":
      return { ...state, kpiData: { ...state.kpiData, ...action.payload } };

    case "UPDATE_CHART_DATA":
      return { ...state, chartData: { ...state.chartData, ...action.payload } };

    // Global Search Actions
    case "SET_GLOBAL_SEARCH":
      const searchQuery = action.payload.toLowerCase();
      const searchResults = searchQuery
        ? state.employees.filter(
            (employee) =>
              employee.name.toLowerCase().includes(searchQuery) ||
              employee.email.toLowerCase().includes(searchQuery) ||
              employee.department.toLowerCase().includes(searchQuery)
          )
        : [];

      return {
        ...state,
        globalSearch: {
          query: action.payload,
          isActive: action.payload.length > 0,
          results: searchResults,
        },
      };

    case "CLEAR_GLOBAL_SEARCH":
      return {
        ...state,
        globalSearch: {
          query: "",
          isActive: false,
          results: [],
        },
      };

    default:
      return state;
  }
}

// AppProvider component to wrap the entire application and provide the state
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load demo data on component mount
  useEffect(() => {
    loadDemoData();
  }, []);

  // Loads demo data from appData.js for initial state
  const loadDemoData = () => {
    dispatch({ type: "LOAD_EMPLOYEES_START" });
    const employees = appData.employees;
    dispatch({ type: "LOAD_EMPLOYEES_SUCCESS", payload: employees });

    const absences = [];
    dispatch({ type: "LOAD_ABSENCES_SUCCESS", payload: absences });

    const kpiData = {
      totalEmployees: employees.length,
      presentToday: employees.length - 1,
      onLeaveToday: 1,
      attendanceRate: (
        ((employees.length - 1) / employees.length) *
        100
      ).toFixed(1),
      pendingRequests: 2,
      thisMonthAbsences: 8,
    };
    dispatch({ type: "UPDATE_KPI_DATA", payload: kpiData });

    const chartData = {
      absenceTrends: [
        { month: "Jan", absences: 3 },
        { month: "Feb", absences: 5 },
        { month: "Mar", absences: 2 },
        { month: "Apr", absences: 4 },
        { month: "May", absences: 6 },
        { month: "Jun", absences: 3 },
        { month: "Jul", absences: 4 },
      ],
      leaveTypes: [
        { type: "Present", count: 80, color: "#10b981" },
        { type: "Vacation", count: 12, color: "#3b82f6" },
        { type: "Absent", count: 8, color: "#ef4444" },
      ],
    };
    dispatch({ type: "UPDATE_CHART_DATA", payload: chartData });
  };

  // Loads employee data from a backend API
  const loadEmployees = async () => {
    dispatch({ type: "LOAD_EMPLOYEES_START" });
    try {
      const employees = await api.employees.getAll();
      dispatch({ type: "LOAD_EMPLOYEES_SUCCESS", payload: employees });
      updateKPIData(employees, state.absenceRecords);
    } catch (error) {
      dispatch({
        type: "LOAD_EMPLOYEES_ERROR",
        payload: api.utils.handleError(error),
      });
    }
  };

  // Loads absence data from a backend API
  const loadAbsences = async () => {
    dispatch({ type: "LOAD_ABSENCES_START" });
    try {
      const absences = await api.absences.getAll();
      dispatch({ type: "LOAD_ABSENCES_SUCCESS", payload: absences });
      updateKPIData(state.employees, absences);
      updateChartData(absences);
    } catch (error) {
      dispatch({
        type: "LOAD_ABSENCES_ERROR",
        payload: api.utils.handleError(error),
      });
    }
  };

  // Calculates and updates KPI data
  const updateKPIData = (employees, absences) => {
    const today = new Date().toISOString().split("T")[0];
    const todayAbsences = absences.filter(
      (absence) => absence.absenceDate === today
    );

    const kpiData = {
      totalEmployees: employees.length,
      presentToday: employees.length - todayAbsences.length,
      onLeaveToday: todayAbsences.length,
      attendanceRate:
        employees.length > 0
          ? (
              ((employees.length - todayAbsences.length) / employees.length) *
              100
            ).toFixed(1)
          : 0,
      pendingRequests: absences.filter(
        (absence) => absence.status === "PENDING"
      ).length,
      thisMonthAbsences: absences.filter((absence) => {
        const absenceMonth = absence.absenceDate.substring(0, 7);
        const currentMonth = new Date().toISOString().substring(0, 7);
        return absenceMonth === currentMonth;
      }).length,
    };
    dispatch({ type: "UPDATE_KPI_DATA", payload: kpiData });
  };

  // Calculates and updates chart data
  const updateChartData = (absences) => {
    const monthlyData = {};
    absences.forEach((absence) => {
      const month = absence.absenceDate.substring(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    const absenceTrends = Object.entries(monthlyData).map(([month, count]) => ({
      month: new Date(month + "-01").toLocaleDateString("en-US", {
        month: "short",
      }),
      absences: count,
    }));

    const typeData = {};
    absences.forEach((absence) => {
      const type = absence.absenceType;
      typeData[type] = (typeData[type] || 0) + 1;
    });

    const leaveTypes = Object.entries(typeData).map(([type, count]) => ({
      type: state.absenceTypes[type]?.label || type,
      count,
      color: state.absenceTypes[type]?.color || "#999999",
    }));

    dispatch({
      type: "UPDATE_CHART_DATA",
      payload: { absenceTrends, leaveTypes },
    });
  };

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

// Custom hook to access the app's state
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppProvider");
  }
  return context;
}

// Custom hook to access the dispatch function
export function useAppDispatch() {
  const context = useContext(AppDispatchContext);
  if (!context) {
    throw new Error("useAppDispatch must be used within AppProvider");
  }
  return context;
}
