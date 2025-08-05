import React, { useState, useEffect } from "react";
import { useAppState, useAppDispatch } from "../../context/AppContext";
import AddEmployeeModal from "../UI/AddEmployeeModal";
import Toast from "../UI/Toast";

/**
 * The main component for managing employee data.
 * It displays a table of employees and provides options to filter,
 * add, and manage employee records.
 */
function EmployeeManagement() {
  const { employees, departments, locations, globalSearch } = useAppState();
  const dispatch = useAppDispatch();
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [selectedDepartment, setSelectedDepartment] =
    useState("All Departments");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState({
    isVisible: false,
    message: "",
    type: "success",
  });

  // Generates initials for an employee's avatar
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Assigns a consistent color to an employee's avatar based on their name
  const getAvatarColor = (name) => {
    const colors = [
      "#1976d2",
      "#dc004e",
      "#388e3c",
      "#f57c00",
      "#7b1fa2",
      "#5d4037",
      "#455a64",
      "#e91e63",
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  // Toggles the selection of an individual employee
  const handleEmployeeSelect = (employeeId) => {
    setSelectedEmployees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  // Toggles the selection of all employees
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEmployees(employees.map((emp) => emp.id));
    } else {
      setSelectedEmployees([]);
    }
  };

  // Filters the employee list based on the current search query and selected filters
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      !globalSearch.isActive ||
      employee.name.toLowerCase().includes(globalSearch.query.toLowerCase()) ||
      employee.email.toLowerCase().includes(globalSearch.query.toLowerCase());
    const matchesDepartment =
      selectedDepartment === "All Departments" ||
      employee.department === selectedDepartment;
    const matchesLocation =
      selectedLocation === "All Locations" ||
      employee.location === selectedLocation;

    return matchesSearch && matchesDepartment && matchesLocation;
  });

  return (
    <div className="employee-management-clean">
      <div className="clean-background"></div>

      <div className="view__header">
        <div className="view__title">
          <h1>Employee Management</h1>
          <p>Manage employee information and details</p>
        </div>
        <div className="view__actions">
          <button className="glass-btn glass-btn--secondary">
            Import CSV
            <div className="btn-glow"></div>
          </button>
          <button className="glass-btn glass-btn--secondary">
            Export
            <div className="btn-glow"></div>
          </button>
          <button
            className="glass-btn glass-btn--primary"
            onClick={() => setIsAddModalOpen(true)}
          >
            Add Employee
            <div className="btn-glow"></div>
          </button>
        </div>
      </div>

      <div className="employee-filters">
        {globalSearch.isActive && (
          <div className="search-status">
            <span className="material-icons">search</span>
            Searching for "{globalSearch.query}" - {filteredEmployees.length}{" "}
            results
          </div>
        )}

        <div className="filter-section">
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="filter-dropdown"
          >
            <option value="All Departments">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="filter-dropdown"
          >
            <option value="All Locations">All Locations</option>
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="employee-table-container">
        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th className="checkbox-column">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedEmployees.length === employees.length}
                    className="table-checkbox"
                  />
                </th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Location</th>
                <th>System</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className={
                    selectedEmployees.includes(employee.id)
                      ? "row-selected"
                      : ""
                  }
                >
                  <td className="checkbox-column">
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employee.id)}
                      onChange={() => handleEmployeeSelect(employee.id)}
                      className="table-checkbox"
                    />
                  </td>

                  <td className="name-column">
                    <div className="employee-name-cell">
                      <div
                        className="employee-avatar"
                        style={{
                          backgroundColor: getAvatarColor(employee.name),
                        }}
                      >
                        {getInitials(employee.name)}
                      </div>
                      <span className="employee-name">{employee.name}</span>
                    </div>
                  </td>

                  <td className="email-column">
                    <span className="employee-email">{employee.email}</span>
                  </td>

                  <td className="department-column">
                    <span
                      className={`department-badge department-badge--${employee.department.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {employee.department}
                    </span>
                  </td>

                  <td className="role-column">
                    <span className="employee-role">{employee.role}</span>
                  </td>

                  <td className="location-column">
                    <span className="employee-location">
                      {employee.location}
                    </span>
                  </td>

                  <td className="system-column">
                    <div className="system-info">
                      <div className="system-name">{employee.systemName}</div>
                      <div className="system-ip">{employee.systemIP}</div>
                    </div>
                  </td>

                  <td className="actions-column">
                    <div className="table-actions">
                      <button
                        className="action-btn action-btn--edit"
                        title="Edit Employee"
                      >
                        <span className="material-icons">edit</span>
                      </button>
                      <button
                        className="action-btn action-btn--view"
                        title="View Employee"
                      >
                        <span className="material-icons">visibility</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="table-footer">
        <div className="results-info">
          Showing {filteredEmployees.length} of {employees.length} employees
          {selectedEmployees.length > 0 && (
            <span className="selection-info">
              ({selectedEmployees.length} selected)
            </span>
          )}
        </div>

        {selectedEmployees.length > 0 && (
          <div className="bulk-actions">
            <button className="glass-btn glass-btn--danger">
              <span className="btn-icon">🗑️</span>
              <span className="btn-text">Delete Selected</span>
              <div className="btn-glow"></div>
            </button>
            <button className="glass-btn glass-btn--secondary">
              <span className="btn-icon">📤</span>
              <span className="btn-text">Export Selected</span>
              <div className="btn-glow"></div>
            </button>
          </div>
        )}
      </div>

      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(newEmployee) => {
          console.log("New employee added:", newEmployee);
          setToast({
            isVisible: true,
            message: `Employee "${newEmployee.name}" has been added successfully!`,
            type: "success",
          });
          setIsAddModalOpen(false);
        }}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />
    </div>
  );
}

export default EmployeeManagement;
