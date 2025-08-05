import React, { useState, useEffect } from "react";
import { useAppState, useAppDispatch } from "../../context/AppContext";
import api from "../../services/api";
import EmailModal from "../UI/EmailModal";
import * as XLSX from "xlsx";

function AbsenceGrid() {
  const { employees, absenceTypes, selectedMonth, globalSearch } =
    useAppState();
  const dispatch = useAppDispatch();

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // State for date and filter selections
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(currentMonth);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState("All Departments");

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Generates an array of days for the selected month
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const daysInSelectedMonth = getDaysInMonth(selectedYear, selectedMonthIndex);
  const days = Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1);

  const getFormattedDate = () => {
    return `${monthNames[selectedMonthIndex]} ${selectedYear}`;
  };

  const isCurrentMonth =
    selectedYear === currentYear && selectedMonthIndex === currentMonth;

  const handleDateChange = (year, monthIndex) => {
    setSelectedYear(year);
    setSelectedMonthIndex(monthIndex);
    setIsDatePickerOpen(false);
  };

  const goToCurrentMonth = () => {
    handleDateChange(currentYear, currentMonth);
  };

  const goToPreviousMonth = () => {
    if (selectedMonthIndex === 0) {
      handleDateChange(selectedYear - 1, 11);
    } else {
      handleDateChange(selectedYear, selectedMonthIndex - 1);
    }
  };

  const goToNextMonth = () => {
    if (selectedMonthIndex === 11) {
      handleDateChange(selectedYear + 1, 0);
    } else {
      handleDateChange(selectedYear, selectedMonthIndex + 1);
    }
  };

  // Closes the date picker when a click occurs outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDatePickerOpen && !event.target.closest(".date-picker-container")) {
        setIsDatePickerOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDatePickerOpen]);

  // State for other UI elements
  const [absenceData, setAbsenceData] = useState({});
  const [absenceRecords, setAbsenceRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [recentChanges, setRecentChanges] = useState([]);

  // Load absence data from the database
  const loadAbsenceData = async () => {
    setIsLoading(true);
    try {
      const startDate = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(2, "0")}-01`;
      const endDate = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(2, "0")}-${String(daysInSelectedMonth).padStart(2, "0")}`;

      const records = await api.absences.getByDateRange(startDate, endDate);

      setAbsenceRecords(records);

      const gridData = {};
      records.forEach((record) => {
        const day = new Date(record.absenceDate).getDate();
        if (!gridData[record.employeeId]) {
          gridData[record.employeeId] = {};
        }
        gridData[record.employeeId][day] = record.absenceType;
      });

      setAbsenceData(gridData);
      setHasChanges(false);
    } catch (error) {
      showToastMessage(
        "❌ Failed to load absence data: " + error.message,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data whenever the selected month or employee list changes
  useEffect(() => {
    if (employees.length > 0) {
      loadAbsenceData();
    }
  }, [selectedYear, selectedMonthIndex, employees]);

  const getEmployeeStatus = (employeeId, day) => {
    return absenceData[employeeId]?.[day] || "P";
  };

  const handleCellClick = (employeeId, day) => {
    setEditingCell({ employeeId, day });
  };

  // Updates the local state with a new status
  const handleStatusChange = (employeeId, day, newStatus) => {
    const employee = employees.find((emp) => emp.id === employeeId);
    const absenceDate = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const oldStatus = absenceData[employeeId]?.[day] || "P";

    setAbsenceData((prev) => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [day]: newStatus === "P" ? undefined : newStatus,
      },
    }));

    // Tracks changes for the email notification
    const changeRecord = {
      employeeId: employeeId,
      employeeName: employee?.name || "Unknown",
      date: absenceDate,
      day: day,
      oldStatus: oldStatus,
      newStatus: newStatus,
      timestamp: new Date().toISOString(),
    };

    setRecentChanges((prev) => {
      const filtered = prev.filter(
        (change) => !(change.employeeId === employeeId && change.day === day)
      );
      return [...filtered, changeRecord];
    });

    setHasChanges(true);
    setEditingCell(null);
    showToastMessage(
      "⚠️ Changes made - Click Save Changes to persist!",
      "warning"
    );
  };

  // Saves all pending changes to the database
  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      showToastMessage("💾 Saving changes to database...", "info");

      for (const [employeeId, employeeDays] of Object.entries(absenceData)) {
        for (const [day, status] of Object.entries(employeeDays)) {
          const absenceDate = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

          const existingRecord = absenceRecords.find(
            (record) =>
              record.employeeId === parseInt(employeeId) &&
              record.absenceDate === absenceDate
          );

          if (status && status !== "P") {
            const recordData = {
              employeeId: parseInt(employeeId),
              absenceDate: absenceDate,
              absenceType: status,
              reason:
                status === "A"
                  ? "Absent"
                  : status === "V"
                    ? "Vacation"
                    : "Other",
              status: "APPROVED",
              approvedBy: "SYSTEM",
            };
            if (existingRecord) {
              await api.absences.update(existingRecord.id, recordData);
            } else {
              await api.absences.create(recordData);
            }
          } else if (existingRecord && (!status || status === "P")) {
            await api.absences.delete(existingRecord.id);
          }
        }
      }

      for (const record of absenceRecords) {
        const day = new Date(record.absenceDate).getDate();
        const currentStatus = absenceData[record.employeeId]?.[day];

        if (!currentStatus || currentStatus === "P") {
          try {
            await api.absences.delete(record.id);
          } catch (error) {
            console.error("Error deleting orphaned record:", error);
          }
        }
      }

      await loadAbsenceData();
      setHasChanges(false);
      setRecentChanges([]);

      showToastMessage(
        "✅ All changes saved to database successfully!",
        "success"
      );
    } catch (error) {
      showToastMessage("❌ Failed to save changes: " + error.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingCell(null);
  };

  // Handles sending the email report
  const handleSendEmail = async (emailData) => {
    try {
      setIsLoadingEmail(true);

      const emailContent = {
        subject:
          emailData.subject || `Attendance Changes - ${getFormattedDate()}`,
        recipients: emailData.recipients,
        message: emailData.message || "",
        template: "attendance_changes",
        data: {
          changes: recentChanges,
          period: getFormattedDate(),
          generatedBy: "Absence Management System",
          generatedAt: new Date().toISOString(),
        },
      };

      await api.email.sendReport(emailContent);

      showToastMessage("📧 Email sent successfully!", "success");
      setShowEmailModal(false);
    } catch (error) {
      showToastMessage("❌ Failed to send email", "error");
    } finally {
      setIsLoadingEmail(false);
    }
  };

  const handleExportToExcel = async () => {
    setIsExporting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const workbook = XLSX.utils.book_new();

      const exportData = [];

      const headerRow = [
        "Employee Name",
        "Department",
        "Role",
        "Location",
        ...days.map((day) => `${day}`),
      ];
      exportData.push(headerRow);

      filteredEmployees.forEach((employee) => {
        const row = [
          employee.name,
          employee.department,
          employee.role,
          employee.location,
        ];

        days.forEach((day) => {
          const status = getEmployeeStatus(employee.id, day);
          const statusLabel = absenceTypes[status]?.label || "Present";
          row.push(statusLabel);
        });

        exportData.push(row);
      });

      const worksheet = XLSX.utils.aoa_to_sheet(exportData);

      const columnWidths = [
        { wch: 20 },
        { wch: 18 },
        { wch: 18 },
        { wch: 15 },
        ...days.map(() => ({ wch: 12 })),
      ];
      worksheet["!cols"] = columnWidths;

      const headerRange = XLSX.utils.decode_range(worksheet["!ref"]);
      for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
        if (!worksheet[cellAddress]) continue;

        worksheet[cellAddress].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "4F46E5" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }

      for (let row = 1; row <= headerRange.e.r; row++) {
        for (let col = 4; col <= headerRange.e.c; col++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
          if (!worksheet[cellAddress]) continue;

          const cellValue = worksheet[cellAddress].v;
          let fillColor = "FFFFFF";

          switch (cellValue) {
            case "Present":
              fillColor = "D1FAE5";
              break;
            case "Absent":
              fillColor = "FEE2E2";
              break;
            case "Vacation":
              fillColor = "DBEAFE";
              break;
          }

          worksheet[cellAddress].s = {
            fill: { fgColor: { rgb: fillColor } },
            alignment: { horizontal: "center", vertical: "center" },
            border: {
              top: { style: "thin", color: { rgb: "E5E7EB" } },
              bottom: { style: "thin", color: { rgb: "E5E7EB" } },
              left: { style: "thin", color: { rgb: "E5E7EB" } },
              right: { style: "thin", color: { rgb: "E5E7EB" } },
            },
          };
        }
      }

      const sheetName = `Attendance_${getFormattedDate().replace(" ", "_")}`;
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      const summaryData = [
        ["📊 ATTENDANCE REPORT SUMMARY", "", "", ""],
        ["", "", "", ""],
        ["Report Details:", "", "", ""],
        ["Period:", getFormattedDate(), "", ""],
        ["Department Filter:", selectedDepartment, "", ""],
        ["Total Employees:", filteredEmployees.length.toString(), "", ""],
        ["Total Working Days:", days.length.toString(), "", ""],
        ["Export Date:", new Date().toLocaleString(), "", ""],
        ["Generated By:", "Absence Management System", "", ""],
        ["", "", "", ""],
        ["📈 Absence Statistics:", "", "", ""],
        ["Absence Type", "Total Count", "Percentage", "Days per Employee"],
      ];

      const totalCells = filteredEmployees.length * days.length;
      const absenceStats = {};

      filteredEmployees.forEach((employee) => {
        days.forEach((day) => {
          const status = getEmployeeStatus(employee.id, day);
          const label = absenceTypes[status]?.label || "Present";
          absenceStats[label] = (absenceStats[label] || 0) + 1;
        });
      });

      Object.entries(absenceStats).forEach(([type, count]) => {
        const percentage = ((count / totalCells) * 100).toFixed(1);
        const avgPerEmployee = (count / filteredEmployees.length).toFixed(1);
        summaryData.push([
          type,
          count.toString(),
          `${percentage}%`,
          avgPerEmployee,
        ]);
      });

      summaryData.push(["", "", "", ""]);
      summaryData.push(["📋 Department Breakdown:", "", "", ""]);
      summaryData.push([
        "Department",
        "Employees",
        "Total Absences",
        "Absence Rate",
      ]);

      const deptStats = {};
      filteredEmployees.forEach((employee) => {
        if (!deptStats[employee.department]) {
          deptStats[employee.department] = { employees: 0, absences: 0 };
        }
        deptStats[employee.department].employees++;

        days.forEach((day) => {
          const status = getEmployeeStatus(employee.id, day);
          if (status !== "P") {
            deptStats[employee.department].absences++;
          }
        });
      });

      Object.entries(deptStats).forEach(([dept, stats]) => {
        const rate = (
          (stats.absences / (stats.employees * days.length)) *
          100
        ).toFixed(1);
        summaryData.push([
          dept,
          stats.employees.toString(),
          stats.absences.toString(),
          `${rate}%`,
        ]);
      });

      const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
      summaryWorksheet["!cols"] = [
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
      ];

      XLSX.utils.book_append_sheet(workbook, summaryWorksheet, "Summary");

      const filename = `Attendance_Report_${getFormattedDate().replace(" ", "_")}_${new Date().toISOString().split("T")[0]}.xlsx`;

      XLSX.writeFile(workbook, filename);

      showToastMessage(
        `Excel report exported successfully! File: ${filename}`,
        "success"
      );
    } catch (error) {
      showToastMessage(
        "Failed to export Excel file. Please try again.",
        "error"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const showToastMessage = (message, type = "success") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const getStatusCellClass = (status) => {
    const baseClass = "absence-cell";
    switch (status) {
      case "P":
        return `${baseClass} absence-cell--present`;
      case "A":
        return `${baseClass} absence-cell--absent`;
      case "V":
        return `${baseClass} absence-cell--vacation`;
      default:
        return `${baseClass} absence-cell--present`;
    }
  };

  // Filters the employee list based on the department and global search query
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      !globalSearch.isActive ||
      employee.name.toLowerCase().includes(globalSearch.query.toLowerCase()) ||
      employee.email.toLowerCase().includes(globalSearch.query.toLowerCase());
    const matchesDepartment =
      selectedDepartment === "All Departments" ||
      employee.department === selectedDepartment;

    return matchesSearch && matchesDepartment;
  });

  return (
    <div className="absence-grid-view">
      <div className="view__header">
        <div className="view__title">
          <h1>📅 Absence Management Grid</h1>
          <p>
            Track employee attendance for {getFormattedDate()} - Click cells to
            edit, then Save Changes
          </p>
          {isCurrentMonth && (
            <div className="current-month-indicator">
              <span className="material-icons">today</span>
              Current Month
            </div>
          )}
        </div>

        <div className="view__actions">
          {hasChanges && (
            <div className="changes-note">
              <span className="material-icons">warning</span>
              Unsaved changes
            </div>
          )}
          <button
            className="glass-btn glass-btn--primary"
            onClick={() => setShowEmailModal(true)}
            title="Send Email Report"
          >
            Send Email
            <div className="btn-glow"></div>
          </button>
          <button
            className={`glass-btn glass-btn--secondary ${isExporting ? "btn--loading" : ""}`}
            onClick={handleExportToExcel}
            disabled={isExporting}
            title="Export to Excel"
          >
            {isExporting ? "Exporting..." : "Export Excel"}
            <div className="btn-glow"></div>
          </button>
          <button
            className={`glass-btn ${hasChanges ? "glass-btn--success" : "glass-btn--disabled"}`}
            onClick={handleSaveChanges}
            disabled={!hasChanges || isLoading}
            title="Save all changes to database"
          >
            {isLoading
              ? "Saving..."
              : hasChanges
                ? "Save Changes"
                : "No Changes"}
            <div className="btn-glow"></div>
          </button>
        </div>
      </div>

      <div className="grid-filters">
        <div className="grid-filters-left">
          <div className="filter-group">
            <label>Department:</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="filter-select"
            >
              <option>All Departments</option>
              <option>Development</option>
              <option>Quality Assurance</option>
              <option>Design</option>
              <option>Human Resources</option>
              <option>Management</option>
            </select>
          </div>

          <div className="filter-group date-picker-group">
            <label>Period:</label>
            <div className="date-picker-container">
              <button
                className="date-nav-btn"
                onClick={goToPreviousMonth}
                title="Previous Month"
              >
                <span className="material-icons">chevron_left</span>
              </button>

              <div className="date-picker-main">
                <button
                  className={`date-display-btn ${isCurrentMonth ? "current-month" : ""}`}
                  onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                >
                  <span className="material-icons">calendar_today</span>
                  <span className="date-text">{getFormattedDate()}</span>
                  <span className="material-icons">expand_more</span>
                </button>

                {isDatePickerOpen && (
                  <div className="date-picker-dropdown">
                    <div className="date-picker-header">
                      <h4>Select Period</h4>
                      <button
                        className="close-picker"
                        onClick={() => setIsDatePickerOpen(false)}
                      >
                        <span className="material-icons">close</span>
                      </button>
                    </div>

                    <div className="year-selection">
                      <label>Year:</label>
                      <select
                        value={selectedYear}
                        onChange={(e) =>
                          setSelectedYear(parseInt(e.target.value))
                        }
                        className="year-select"
                      >
                        {[...Array(11)].map((_, i) => {
                          const year = currentYear - 5 + i;
                          return (
                            <option key={year} value={year}>
                              {year} {year === currentYear ? "(Current)" : ""}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="month-grid">
                      {monthNames.map((month, index) => (
                        <button
                          key={month}
                          className={`month-btn ${
                            index === selectedMonthIndex ? "selected" : ""
                          } ${
                            selectedYear === currentYear &&
                            index === currentMonth
                              ? "current"
                              : ""
                          }`}
                          onClick={() => handleDateChange(selectedYear, index)}
                        >
                          <span className="month-name">{month}</span>
                          <span className="month-short">
                            {month.substring(0, 3)}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="date-picker-actions">
                      <button
                        className="btn btn--ghost btn--small"
                        onClick={goToCurrentMonth}
                      >
                        <span className="material-icons">today</span>
                        Current Month
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                className="date-nav-btn"
                onClick={goToNextMonth}
                title="Next Month"
              >
                <span className="material-icons">chevron_right</span>
              </button>

              {!isCurrentMonth && (
                <button
                  className="btn btn--ghost btn--small current-month-btn"
                  onClick={goToCurrentMonth}
                  title="Go to Current Month"
                >
                  <span className="material-icons">today</span>
                  Now
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid-filters-right">
          <button
            className="btn btn--ghost clear-filters-btn"
            onClick={() => {
              setSelectedDepartment("All Departments");
            }}
          >
            <span className="material-icons">clear</span>
            Clear Filters
          </button>
        </div>
      </div>

      <div className="absence-grid-container">
        <div className="absence-grid">
          <div className="grid-header">
            <div className="employee-header">Employee</div>
            {days.map((day) => {
              const date = new Date(selectedYear, selectedMonthIndex, day);
              const dayName = date.toLocaleDateString("en-US", {
                weekday: "short",
              });
              const isToday =
                selectedYear === currentYear &&
                selectedMonthIndex === currentMonth &&
                day === currentDate.getDate();

              return (
                <div
                  key={day}
                  className={`day-header ${isToday ? "today" : ""}`}
                  title={`${dayName}, ${monthNames[selectedMonthIndex]} ${day}, ${selectedYear}`}
                >
                  <div className="day-number">{day}</div>
                  <div className="day-name">{dayName}</div>
                </div>
              );
            })}
          </div>

          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="employee-row">
              <div className="employee-info">
                <div className="employee-name">{employee.name}</div>
                <div className="employee-dept">{employee.department}</div>
              </div>
              {days.map((day) => {
                const status = getEmployeeStatus(employee.id, day);
                const isEditing =
                  editingCell?.employeeId === employee.id &&
                  editingCell?.day === day;

                return (
                  <div
                    key={`${employee.id}-${day}`}
                    className={`${getStatusCellClass(status)} ${isEditing ? "editing" : ""}`}
                    title={`${employee.name} - Day ${day}: ${absenceTypes[status]?.label || "Present"} - Click to edit`}
                    onClick={() => handleCellClick(employee.id, day)}
                  >
                    {isEditing ? (
                      <select
                        value={status}
                        onChange={(e) =>
                          handleStatusChange(employee.id, day, e.target.value)
                        }
                        onBlur={handleCancelEdit}
                        autoFocus
                        className="cell-editor"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="P">P - Present</option>
                        <option value="A">A - Absent</option>
                        <option value="V">V - Vacation</option>
                      </select>
                    ) : (
                      <div>{status}</div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="absence-legend">
        <h3>Absence Types:</h3>
        <div className="legend-items">
          {Object.entries(absenceTypes).map(([key, type]) => (
            <div key={key} className="legend-item">
              <span
                className={`legend-indicator ${getStatusCellClass(key).split(" ")[1]}`}
              >
                {key}
              </span>
              <span className="legend-label">{type.label}</span>
            </div>
          ))}
        </div>
      </div>

      {showToast && (
        <div className={`toast toast--${toastType}`}>
          <div className="toast-content">
            <span className="material-icons">
              {toastType === "success" ? "check_circle" : "error"}
            </span>
            <span className="toast-message">{toastMessage}</span>
            <button className="toast-close" onClick={() => setShowToast(false)}>
              <span className="material-icons">close</span>
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .absence-grid-view {
          padding: 24px;
          background: #fafbfc;
          min-height: 100vh;
        }

        .current-month-indicator {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
          color: #059669;
          font-size: 13px;
          font-weight: 500;
        }

        .current-month-indicator .material-icons {
          font-size: 16px;
        }

        .view__header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          background: white;
          padding: 20px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .view__title h1 {
          margin: 0 0 8px 0;
          color: #1a1a1a;
          font-size: 24px;
          font-weight: 600;
        }

        .view__title p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
        }

        .view__actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .changes-note {
          color: #dc2626;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .grid-filters {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding: 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .grid-filters-left {
          display: flex;
          gap: 20px;
          align-items: center;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .date-picker-group {
          position: relative;
        }

        .date-picker-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .date-nav-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          background: white;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .date-nav-btn:hover {
          background: #f9fafb;
          border-color: #9ca3af;
          color: #374151;
        }

        .date-nav-btn .material-icons {
          font-size: 18px;
        }

        .date-picker-main {
          position: relative;
        }

        .date-display-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          color: #374151;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
          min-width: 180px;
        }

        .date-display-btn:hover {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .date-display-btn.current-month {
          border-color: #059669;
          background: #ecfdf5;
          color: #059669;
        }

        .date-display-btn .material-icons {
          font-size: 18px;
        }

        .date-text {
          flex: 1;
          text-align: left;
        }

        .date-picker-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          margin-top: 4px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
          z-index: 1000;
          min-width: 320px;
          animation: slideDown 0.2s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .date-picker-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #f3f4f6;
        }

        .date-picker-header h4 {
          margin: 0;
          color: #1f2937;
          font-size: 16px;
          font-weight: 600;
        }

        .close-picker {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .close-picker:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .year-selection {
          padding: 16px 20px;
          border-bottom: 1px solid #f3f4f6;
        }

        .year-selection label {
          display: block;
          margin-bottom: 8px;
          color: #374151;
          font-size: 14px;
          font-weight: 500;
        }

        .year-select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          font-size: 14px;
          color: #374151;
        }

        .year-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .month-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          padding: 20px;
        }

        .month-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px 8px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }

        .month-btn:hover {
          border-color: #3b82f6;
          background: #f8faff;
        }

        .month-btn.selected {
          border-color: #3b82f6;
          background: #3b82f6;
          color: white;
        }

        .month-btn.current {
          border-color: #059669;
          background: #ecfdf5;
          color: #059669;
        }

        .month-btn.current::after {
          content: "";
          position: absolute;
          top: 4px;
          right: 4px;
          width: 6px;
          height: 6px;
          background: #059669;
          border-radius: 50%;
        }

        .month-name {
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 2px;
        }

        .month-short {
          font-size: 11px;
          opacity: 0.7;
        }

        .month-btn.selected .month-short {
          opacity: 0.9;
        }

        .date-picker-actions {
          padding: 16px 20px;
          border-top: 1px solid #f3f4f6;
          display: flex;
          justify-content: center;
        }

        .current-month-btn {
          margin-left: 8px;
        }

        .btn--small {
          padding: 6px 12px;
          font-size: 13px;
        }

        .filter-group label {
          font-weight: 500;
          color: #374151;
          font-size: 14px;
        }

        .filter-select {
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          font-size: 14px;
          color: #374151;
          transition: border-color 0.2s ease;
        }

        .filter-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .absence-grid-container {
          overflow-x: auto;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          margin-bottom: 24px;
          background: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .absence-grid {
          display: table;
          width: 100%;
          min-width: 1400px;
          border-collapse: separate;
          border-spacing: 0;
        }

        .grid-header {
          display: table-row;
        }

        .employee-header {
          display: table-cell;
          padding: 16px 20px;
          font-weight: 600;
          background: #f8fafc;
          border-bottom: 2px solid #e2e8f0;
          width: 220px;
          position: sticky;
          left: 0;
          z-index: 20;
          color: #1e293b;
          font-size: 14px;
          border-right: 1px solid #e2e8f0;
        }

        .day-header {
          display: table-cell;
          padding: 12px 8px;
          text-align: center;
          font-weight: 600;
          background: #f8fafc;
          border-bottom: 2px solid #e2e8f0;
          width: 40px;
          color: #475569;
          font-size: 13px;
          position: relative;
        }

        .day-header.today {
          background: #ecfdf5;
          color: #059669;
          border-bottom-color: #059669;
        }

        .day-header.today::after {
          content: "";
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 2px;
          background: #059669;
        }

        .day-number {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 2px;
        }

        .day-name {
          font-size: 10px;
          opacity: 0.8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .employee-row {
          display: table-row;
        }

        .employee-row:nth-child(even) .employee-info {
          background: #f9fafb;
        }

        .employee-row:nth-child(odd) .employee-info {
          background: white;
        }

        .employee-info {
          display: table-cell;
          padding: 16px 20px;
          border-bottom: 1px solid #f1f5f9;
          width: 220px;
          position: sticky;
          left: 0;
          z-index: 10;
          border-right: 1px solid #e2e8f0;
          box-shadow: 2px 0 4px rgba(0, 0, 0, 0.02);
        }

        .employee-name {
          font-weight: 500;
          color: #1e293b;
          font-size: 14px;
          margin-bottom: 2px;
        }

        .employee-dept {
          font-size: 12px;
          color: #64748b;
          font-weight: 400;
        }

        .absence-cell {
          display: table-cell;
          padding: 4px;
          text-align: center;
          border-bottom: 1px solid #f1f5f9;
          border-right: 1px solid #f1f5f9;
          cursor: pointer;
          font-weight: 600;
          font-size: 12px;
          width: 40px;
          height: 48px;
          vertical-align: middle;
          position: relative;
          transition: all 0.2s ease;
        }

        .absence-cell > div {
          width: 28px;
          height: 28px;
          margin: 0 auto;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .absence-cell:hover > div {
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .absence-cell.editing {
          background: rgba(59, 130, 246, 0.05);
        }

        .absence-cell.editing > div {
          border: 2px solid #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }

        .cell-editor {
          width: 100%;
          height: 100%;
          border: none;
          background: white;
          font-size: 10px;
          padding: 2px;
          border-radius: 6px;
          border: 2px solid #3b82f6;
        }

        .absence-cell--present > div {
          background: #e8f5e8;
          color: #2d5a2d;
          border: 1px solid #c3e6c3;
        }
        .absence-cell--absent > div {
          background: #fdeaea;
          color: #b91c1c;
          border: 1px solid #f5c6c6;
        }
        .absence-cell--vacation > div {
          background: #eff6ff;
          color: #1e40af;
          border: 1px solid #bfdbfe;
        }

        .absence-legend {
          background: white;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .absence-legend h3 {
          margin: 0 0 16px 0;
          color: #1e293b;
          font-size: 16px;
          font-weight: 600;
        }

        .legend-items {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
          border-radius: 8px;
          background: #f8fafc;
        }

        .legend-indicator {
          width: 32px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .legend-indicator.absence-cell--present {
          background: #e8f5e8;
          color: #2d5a2d;
          border: 1px solid #c3e6c3;
        }
        .legend-indicator.absence-cell--absent {
          background: #fdeaea;
          color: #b91c1c;
          border: 1px solid #f5c6c6;
        }
        .legend-indicator.absence-cell--vacation {
          background: #eff6ff;
          color: #1e40af;
          border: 1px solid #bfdbfe;
        }

        .legend-label {
          font-size: 13px;
          color: #374151;
          font-weight: 500;
        }

        .btn {
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .btn--primary {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
        }

        .btn--secondary {
          background: linear-gradient(135deg, #6b7280, #4b5563);
          color: white;
        }

        .btn--ghost {
          background: transparent;
          color: #6b7280;
          border: 1px solid #d1d5db;
        }

        .btn--disabled {
          background: #f3f4f6;
          color: #9ca3af;
          cursor: not-allowed;
        }

        .btn:hover:not(.btn--disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .btn--primary:hover {
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
        }

        .btn--secondary:hover {
          background: linear-gradient(135deg, #4b5563, #374151);
        }

        .btn--ghost:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .btn--loading {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .btn--loading .material-icons {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .toast {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 10000;
          min-width: 300px;
          max-width: 500px;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
          animation: slideInRight 0.3s ease;
        }

        .toast--success {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
        }

        .toast--error {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
        }

        .toast--warning {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
        }

        .toast-content {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
        }

        .toast-message {
          flex: 1;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.4;
        }

        .toast-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border: none;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          color: inherit;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .toast-close:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .toast-close .material-icons {
          font-size: 16px;
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>

      <EmailModal
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        onSendEmail={handleSendEmail}
        employees={employees}
        isLoading={isLoadingEmail}
        recentChanges={recentChanges}
        selectedMonth={getFormattedDate()}
      />
    </div>
  );
}

export default AbsenceGrid;
