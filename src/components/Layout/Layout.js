import React, { useEffect } from "react";
import { useAppState, useAppDispatch } from "../../context/AppContext";
import Header from "./Header";
import Sidebar from "./Sidebar";
import MainContent from "./MainContent";

function Layout() {
  const { isDarkMode } = useAppState();
  const dispatch = useAppDispatch();

  // This useEffect hook handles the light/dark theme switching
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.setAttribute("data-color-scheme", "dark");
    } else {
      root.setAttribute("data-color-scheme", "light");
    }
  }, [isDarkMode]);

  // This useEffect hook handles the responsive layout for mobile devices
  useEffect(() => {
    const handleResize = () => {
      // On screens 768px or smaller, the sidebar is automatically hidden
      if (window.innerWidth <= 768) {
        dispatch({ type: "TOGGLE_SIDEBAR", payload: true });
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // Cleanup the event listener when the component unmounts
    return () => window.removeEventListener("resize", handleResize);
  }, [dispatch]);

  return (
    <div className="app-layout">
      <Header />
      <Sidebar />
      <MainContent />
    </div>
  );
}

export default Layout;
