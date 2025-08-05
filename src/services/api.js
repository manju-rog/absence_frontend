/**
 * API Service - Handles all communication with the Spring Boot backend.
 */

// Base URL for the backend API
const API_BASE_URL = "http://localhost:8080/api";

// Default headers for all API requests
const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  Accept: "application/json",
};

/**
 * A generic helper function to make API requests.
 * @param {string} endpoint - The API endpoint (e.g., '/employees').
 * @param {object} options - Fetch request options (method, body, headers, etc.).
 * @returns {Promise<any>} The response data.
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: DEFAULT_HEADERS,
    ...options,
  };

  // Stringify the body if it's an object
  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);

    // Throw an error for non-successful HTTP status codes
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP ${response.status}: ${errorText || response.statusText}`
      );
    }

    // Parse the response based on its content type
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }

    return await response.text();
  } catch (error) {
    throw error;
  }
};

// Mock data used when the backend is not available
const mockEmployeeData = {
  id: Date.now(),
  name: "",
  email: "",
  phone: "",
  department: "",
  role: "",
  location: "",
  manager: "",
  joinDate: "",
  employeeId: "",
  systemName: "",
  systemIP: "",
  createdAt: new Date().toISOString().split("T")[0],
  updatedAt: new Date().toISOString().split("T")[0],
};

// Employee-related API functions
export const employeeAPI = {
  getAll: () => apiRequest("/employees"),
  getById: (id) => apiRequest(`/employees/${id}`),
  getByEmail: (email) => apiRequest(`/employees/email/${email}`),
  getByDepartment: (department) =>
    apiRequest(`/employees/department/${department}`),
  getByLocation: (location) => apiRequest(`/employees/location/${location}`),
  search: (searchTerm) =>
    apiRequest(`/employees/search?q=${encodeURIComponent(searchTerm)}`),
  create: async (employeeData) => {
    try {
      return await apiRequest("/employees", {
        method: "POST",
        body: employeeData,
      });
    } catch (error) {
      // Return mock data if the backend is not reachable
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        console.warn("Backend not available, using mock data");
        return {
          ...mockEmployeeData,
          ...employeeData,
          id: Date.now(),
          createdAt: new Date().toISOString().split("T")[0],
          updatedAt: new Date().toISOString().split("T")[0],
        };
      }
      throw error;
    }
  },
  update: (id, employeeData) =>
    apiRequest(`/employees/${id}`, {
      method: "PUT",
      body: employeeData,
    }),
  delete: (id) =>
    apiRequest(`/employees/${id}`, {
      method: "DELETE",
    }),
  getStatsByDepartment: () => apiRequest("/employees/stats/department"),
  getStatsByLocation: () => apiRequest("/employees/stats/location"),
};

// Absence-related API functions
export const absenceAPI = {
  getAll: () => apiRequest("/absences"),
  getById: (id) => apiRequest(`/absences/${id}`),
  getByEmployeeId: (employeeId) =>
    apiRequest(`/absences/employee/${employeeId}`),
  getByDate: (date) => apiRequest(`/absences/date/${date}`),
  getByDateRange: (startDate, endDate) =>
    apiRequest(`/absences/range?start=${startDate}&end=${endDate}`),
  getByDepartment: (department) =>
    apiRequest(`/absences/department/${department}`),
  getToday: () => apiRequest("/absences/today"),
  getThisMonth: () => apiRequest("/absences/this-month"),
  getPending: () => apiRequest("/absences/pending"),
  create: (absenceData) =>
    apiRequest("/absences", {
      method: "POST",
      body: absenceData,
    }),
  update: (id, absenceData) =>
    apiRequest(`/absences/${id}`, {
      method: "PUT",
      body: absenceData,
    }),
  approve: (id, approvedBy) =>
    apiRequest(
      `/absences/${id}/approve?approvedBy=${encodeURIComponent(approvedBy)}`,
      {
        method: "POST",
      }
    ),
  reject: (id, rejectedBy, reason) =>
    apiRequest(
      `/absences/${id}/reject?rejectedBy=${encodeURIComponent(rejectedBy)}&reason=${encodeURIComponent(reason)}`,
      { method: "POST" }
    ),
  delete: (id) =>
    apiRequest(`/absences/${id}`, {
      method: "DELETE",
    }),
  getStatsByType: () => apiRequest("/absences/stats/type"),
  getStatsByDepartment: () => apiRequest("/absences/stats/department"),
  getStatsByMonth: () => apiRequest("/absences/stats/month"),
};

// Utility functions for API interaction
export const apiUtils = {
  formatDate: (date) => {
    if (!date) return null;
    if (typeof date === "string") return date;
    return date.toISOString().split("T")[0];
  },
  parseDate: (dateString) => {
    if (!dateString) return null;
    return new Date(dateString);
  },
  handleError: (error) => {
    if (error.message.includes("404")) {
      return "Record not found";
    } else if (error.message.includes("409")) {
      return "Conflict: Record already exists or validation failed";
    } else if (error.message.includes("400")) {
      return "Invalid data provided";
    } else if (error.message.includes("500")) {
      return "Server error. Please try again later";
    } else if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError")
    ) {
      return "Cannot connect to server. Please check if backend is running on http://localhost:8080";
    } else {
      return error.message || "An unexpected error occurred";
    }
  },
  checkServerStatus: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: "GET",
        headers: DEFAULT_HEADERS,
        timeout: 5000,
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  },
  retry: async (apiFunction, maxRetries = 3, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await apiFunction();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  },
};

// Email-related API functions
export const emailAPI = {
  sendReport: (emailData) =>
    apiRequest("/email/send-report", {
      method: "POST",
      body: emailData,
    }),
  getPreferences: () => apiRequest("/email/preferences"),
  savePreference: (preferenceData) =>
    apiRequest("/email/preferences", {
      method: "POST",
      body: preferenceData,
    }),
  updatePreference: (id, preferenceData) =>
    apiRequest(`/email/preferences/${id}`, {
      method: "PUT",
      body: preferenceData,
    }),
  deletePreference: (id) =>
    apiRequest(`/email/preferences/${id}`, {
      method: "DELETE",
    }),
  getHistory: () => apiRequest("/email/history"),
  testEmail: (emailData) =>
    apiRequest("/email/test", {
      method: "POST",
      body: emailData,
    }),
};

// Export the combined API service
export default {
  employees: employeeAPI,
  absences: absenceAPI,
  email: emailAPI,
  utils: apiUtils,
};
