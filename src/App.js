import React, { useEffect } from "react";
import { AppProvider, useAppState } from "./context/AppContext";
import Layout from "./components/Layout/Layout";
import "./styles/globals.css";

/**
 * Handles theme application based on the app state.
 * @returns {JSX.Element} The main content wrapper.
 */
function AppContent() {
  const { isDarkMode } = useAppState();

  // Applies or removes the dark theme class from the document's root element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute("data-color-scheme", "dark");
    } else {
      document.documentElement.removeAttribute("data-color-scheme");
    }
  }, [isDarkMode]);

  return (
    <div className="App">
      <Layout />
    </div>
  );
}

/**
 * The main entry point of the application.
 * This component sets up the application's global state and layout.
 * @returns {JSX.Element} The root component of the application.
 */
function App() {
  return (
    // AppProvider provides a global state to all child components
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
