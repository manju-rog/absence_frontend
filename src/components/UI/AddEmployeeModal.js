import React, { useState } from "react";
import { useAppState, useAppDispatch } from "../../context/AppContext";
import api from "../../services/api";

function AddEmployeeModal({ isOpen, onClose, onSuccess }) {
  const { departments, locations, roles } = useAppState();
  const dispatch = useAppDispatch();

  // State to manage all form fields
  const [formData, setFormData] = useState({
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
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  // Update form state on every input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear the error for the current field as the user types
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  // Validate the form before submission
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.department) newErrors.department = "Department is required";
    if (!formData.role) newErrors.role = "Role is required";
    if (!formData.location) newErrors.location = "Location is required";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.phone && !/^[\+]?[0-9\-\s\(\)]+$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (formData.employeeId && formData.employeeId.trim().length < 2) {
      newErrors.employeeId = "Employee ID must be at least 2 characters";
    }

    if (formData.joinDate) {
      const joinDate = new Date(formData.joinDate);
      const today = new Date();
      if (joinDate > today) {
        newErrors.joinDate = "Join date cannot be in the future";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Fills empty optional fields with sample data
  const generateRandomData = (data) => {
    const randomData = { ...data };

    if (!randomData.phone || randomData.phone.trim() === "") {
      randomData.phone = `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`;
    }

    if (!randomData.employeeId || randomData.employeeId.trim() === "") {
      randomData.employeeId = `EMP${Math.floor(Math.random() * 90000 + 10000)}`;
    }

    if (!randomData.manager || randomData.manager.trim() === "") {
      const managers = [
        "John Smith",
        "Sarah Johnson",
        "Mike Davis",
        "Lisa Wilson",
        "David Brown",
      ];
      randomData.manager =
        managers[Math.floor(Math.random() * managers.length)];
    }

    if (!randomData.joinDate || randomData.joinDate.trim() === "") {
      const today = new Date();
      const twoYearsAgo = new Date(
        today.getFullYear() - 2,
        today.getMonth(),
        today.getDate()
      );
      const randomTime =
        twoYearsAgo.getTime() +
        Math.random() * (today.getTime() - twoYearsAgo.getTime());
      randomData.joinDate = new Date(randomTime).toISOString().split("T")[0];
    }

    if (!randomData.systemName || randomData.systemName.trim() === "") {
      const prefixes = ["DESK", "LAP", "WS", "PC"];
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
      randomData.systemName = `${prefix}-${Math.floor(Math.random() * 9000 + 1000)}`;
    }

    if (!randomData.systemIP || randomData.systemIP.trim() === "") {
      randomData.systemIP = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }

    return randomData;
  };

  // Handles form submission and API call
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const processedFormData = generateRandomData(formData);

    try {
      const newEmployee = await api.employees.create(processedFormData);

      dispatch({ type: "ADD_EMPLOYEE_SUCCESS", payload: newEmployee });

      onSuccess && onSuccess(newEmployee);
      handleClose();
    } catch (error) {
      console.error("Failed to create employee:", error);
      const errorMessage = api.utils.handleError(error);

      // Provide instructions if the backend is not running
      if (errorMessage.includes("Cannot connect to server")) {
        setSubmitError(
          `${errorMessage}\n\nTo start the backend:\n1. Open terminal\n2. Navigate to: absence-management-backend\n3. Run: mvn spring-boot:run\n4. Wait for "Started Application" message\n5. Try adding employee again`
        );
      } else {
        setSubmitError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form state and close modal
  const handleClose = () => {
    setFormData({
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
    });
    setErrors({});
    setSubmitError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>➕ Add New Employee</h2>
          <button className="modal-close-btn" onClick={handleClose}>
            <span className="material-icons">close</span>
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="employee-form">
            {submitError && (
              <div className="error-message">
                <span className="material-icons">error</span>
                <div className="error-text">
                  {submitError.split("\n").map((line, index) => (
                    <div key={index}>{line}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="form-section">
              <h3>👤 Basic Information</h3>
              <div className="form-helper-text">
                <span className="material-icons">info</span>
                Empty optional fields will be automatically filled with sample
                data
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={errors.name ? "error" : ""}
                    placeholder="Enter full name"
                  />
                  {errors.name && (
                    <span className="field-error">{errors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={errors.email ? "error" : ""}
                    placeholder="Enter email address"
                  />
                  {errors.email && (
                    <span className="field-error">{errors.email}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={errors.phone ? "error" : ""}
                    placeholder="Enter phone number"
                  />
                  {errors.phone && (
                    <span className="field-error">{errors.phone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="employeeId">Employee ID</label>
                  <input
                    type="text"
                    id="employeeId"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    className={errors.employeeId ? "error" : ""}
                    placeholder="Enter employee ID"
                  />
                  {errors.employeeId && (
                    <span className="field-error">{errors.employeeId}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>🏢 Work Information</h3>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="department">Department *</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className={errors.department ? "error" : ""}
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {errors.department && (
                    <span className="field-error">{errors.department}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="role">Role *</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className={errors.role ? "error" : ""}
                  >
                    <option value="">Select Role</option>
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  {errors.role && (
                    <span className="field-error">{errors.role}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="location">Location *</label>
                  <select
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className={errors.location ? "error" : ""}
                  >
                    <option value="">Select Location</option>
                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                  {errors.location && (
                    <span className="field-error">{errors.location}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="manager">Manager</label>
                  <input
                    type="text"
                    id="manager"
                    name="manager"
                    value={formData.manager}
                    onChange={handleInputChange}
                    placeholder="Enter manager name"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="joinDate">Join Date</label>
                  <input
                    type="date"
                    id="joinDate"
                    name="joinDate"
                    value={formData.joinDate}
                    onChange={handleInputChange}
                    className={errors.joinDate ? "error" : ""}
                    max={new Date().toISOString().split("T")[0]}
                  />
                  {errors.joinDate && (
                    <span className="field-error">{errors.joinDate}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>💻 System Information</h3>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="systemName">System Name</label>
                  <input
                    type="text"
                    id="systemName"
                    name="systemName"
                    value={formData.systemName}
                    onChange={handleInputChange}
                    placeholder="Enter system name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="systemIP">System IP</label>
                  <input
                    type="text"
                    id="systemIP"
                    name="systemIP"
                    value={formData.systemIP}
                    onChange={handleInputChange}
                    placeholder="Enter IP address"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="glass-btn glass-btn--secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
            <div className="btn-glow"></div>
          </button>
          <button
            type="submit"
            className="glass-btn glass-btn--primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating..." : "Add Employee"}
            <div className="btn-glow"></div>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddEmployeeModal;
