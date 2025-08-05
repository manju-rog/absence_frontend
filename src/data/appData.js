// Application Data
// This file serves as a local "database" for the application's demo data.

export const appData = {
  // Employee list
  employees: [
    {
      id: 1,
      name: "Manju",
      email: "manju@company.com",
      phone: "+91-9876543210",
      systemName: "LDNR-MGR-01",
      systemIP: "192.168.1.101",
      department: "Management",
      role: "Engineering Manager",
      location: "Bengaluru",
      manager: "CEO",
      joinDate: "2019-06-15",
      employeeId: "EMP001",
    },
    {
      id: 2,
      name: "Shreyas",
      email: "shreyas@company.com",
      phone: "+91-9876543211",
      systemName: "LDNR-DEV-02",
      systemIP: "192.168.1.102",
      department: "Development",
      role: "Senior Developer",
      location: "Bengaluru",
      manager: "Manju",
      joinDate: "2022-01-15",
      employeeId: "EMP002",
    },
    {
      id: 3,
      name: "Ganesh",
      email: "ganesh@company.com",
      phone: "+91-9876543212",
      systemName: "LDNR-DEV-03",
      systemIP: "192.168.1.103",
      department: "Development",
      role: "Full Stack Developer",
      location: "Bengaluru",
      manager: "Manju",
      joinDate: "2022-09-01",
      employeeId: "EMP003",
    },
    {
      id: 4,
      name: "Suhas",
      email: "suhas@company.com",
      phone: "+91-9876543213",
      systemName: "LDNR-DEV-04",
      systemIP: "192.168.1.104",
      department: "Development",
      role: "Tech Lead",
      location: "Bengaluru",
      manager: "Manju",
      joinDate: "2020-03-10",
      employeeId: "EMP004",
    },
    {
      id: 5,
      name: "Anushri",
      email: "anushri@company.com",
      phone: "+91-9876543214",
      systemName: "LDNR-QA-05",
      systemIP: "192.168.1.105",
      department: "Quality Assurance",
      role: "QA Lead",
      location: "Bengaluru",
      manager: "Manju",
      joinDate: "2021-08-20",
      employeeId: "EMP005",
    },
  ],

  // Company departments
  departments: [
    "Development",
    "Quality Assurance",
    "Design",
    "Human Resources",
    "Management",
  ],

  // Office locations
  locations: ["Bengaluru", "Chennai", "Mumbai", "Hyderabad"],

  // Job roles
  roles: [
    "Senior Developer",
    "QA Lead",
    "Tech Lead",
    "Engineering Manager",
    "UI Designer",
    "HR Manager",
    "Full Stack Developer",
    "QA Engineer",
  ],

  // Absence types with their corresponding labels, colors, and icons
  absenceTypes: {
    P: {
      label: "Present",
      color: "#10b981",
      icon: "check_circle",
    },
    A: {
      label: "Absent",
      color: "#ef4444",
      icon: "cancel",
    },
    V: {
      label: "Vacation",
      color: "#3b82f6",
      icon: "beach_access",
    },
  },

  // Key Performance Indicator (KPI) data for the dashboard
  kpiData: {
    totalEmployees: 5,
    presentToday: 4,
    onLeaveToday: 1,
    attendanceRate: 80.0,
    pendingRequests: 2,
    thisMonthAbsences: 8,
  },

  // Data for the dashboard's charts
  chartData: {
    absenceTrends: [
      { month: "Jan", absences: 15 },
      { month: "Feb", absences: 22 },
      { month: "Mar", absences: 18 },
      { month: "Apr", absences: 28 },
      { month: "May", absences: 35 },
      { month: "Jun", absences: 42 },
      { month: "Jul", absences: 38 },
    ],

    leaveTypes: [
      { type: "Present", count: 320, color: "#10b981" },
      { type: "Vacation", count: 45, color: "#3b82f6" },
      { type: "Absent", count: 15, color: "#ef4444" },
    ],
  },
};
