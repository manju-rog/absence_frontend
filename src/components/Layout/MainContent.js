import React from "react";
import { useAppState } from "../../context/AppContext";
import Dashboard from "../Views/Dashboard";
import AbsenceGrid from "../Views/AbsenceGrid";
import EmployeeManagement from "../Views/EmployeeManagement";
import Reports from "../Views/Reports";

function MainContent() {
  // Get the current view and sidebar state from the global app state
  const { currentView, sidebarCollapsed } = useAppState();

  // This function decides which component to render based on the currentView state
  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard />;
      case "absences":
        return <AbsenceGrid />;
      case "employees":
        return <EmployeeManagement />;
      case "reports":
        return <Reports />;
      default:
        // Default to the AbsenceGrid component if the currentView is not recognized
        return <AbsenceGrid />;
    }
  };

  return (
    // The main content area's class changes to adjust its width
    <main className={`main ${sidebarCollapsed ? "main--expanded" : ""}`}>
      <div className="view view--active">{renderView()}</div>
    </main>
  );
}

export default MainContent;
