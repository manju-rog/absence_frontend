import React, { useState, useEffect, useRef } from "react";
import { useAppState, useAppDispatch } from "../../context/AppContext";

function Header() {
  const { isDarkMode, globalSearch } = useAppState();
  const dispatch = useAppDispatch();
  const searchInputRef = useRef(null);

  const handleMenuToggle = () => {
    dispatch({ type: "TOGGLE_SIDEBAR" });
  };

  const handleThemeToggle = () => {
    dispatch({ type: "TOGGLE_THEME" });
  };

  const handleSearch = (e) => {
    dispatch({ type: "SET_GLOBAL_SEARCH", payload: e.target.value });
  };

  const handleClearSearch = () => {
    dispatch({ type: "CLEAR_GLOBAL_SEARCH" });
  };

  useEffect(() => {
    const handleKeyPress = (event) => {
      // Focus the search input with Cmd+K or Ctrl+K
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // Don't interfere if the user is already typing in an input field
      const activeElement = document.activeElement;
      const isTypingInInput =
        activeElement &&
        (activeElement.tagName === "INPUT" ||
          activeElement.tagName === "TEXTAREA" ||
          activeElement.tagName === "SELECT" ||
          activeElement.contentEditable === "true");

      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) {
        return;
      }

      if (
        event.key.length > 1 &&
        !["Backspace", "Delete"].includes(event.key)
      ) {
        return;
      }

      // If a printable character is typed and no input is focused,
      // focus the search and update the search query.
      if (!isTypingInInput && searchInputRef.current) {
        searchInputRef.current.focus();

        if (event.key.length === 1) {
          dispatch({
            type: "SET_GLOBAL_SEARCH",
            payload: globalSearch.query + event.key,
          });
        } else if (event.key === "Backspace") {
          dispatch({
            type: "SET_GLOBAL_SEARCH",
            payload: globalSearch.query.slice(0, -1),
          });
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [globalSearch.query, dispatch]);

  return (
    <header className="modern-header">
      <div className="modern-header__container">
        <div className="modern-header__left">
          <button
            className="modern-header__menu-btn"
            onClick={handleMenuToggle}
            aria-label="Toggle sidebar"
          >
            <span className="material-icons">menu</span>
          </button>

          <div className="modern-header__brand">
            <div className="modern-header__logo">
              <span className="material-icons">hub</span>
            </div>
            <div className="modern-header__brand-text">
              <span className="modern-header__title">Absence</span>
              <span className="modern-header__subtitle">Management</span>
            </div>
          </div>
        </div>

        <div className="modern-header__center">
          <div className="modern-header__search">
            <div className="modern-header__search-icon">
              <span className="material-icons">search</span>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              className="modern-header__search-input"
              placeholder="Search employees, departments..."
              value={globalSearch.query}
              onChange={handleSearch}
            />
            {globalSearch.query && (
              <button
                className="modern-header__search-clear"
                onClick={handleClearSearch}
                title="Clear search"
              >
                <span className="material-icons">clear</span>
              </button>
            )}
            <div className="modern-header__search-shortcut">
              <span>⌘K</span>
            </div>
          </div>
        </div>

        <div className="modern-header__right">
          <div className="modern-header__actions">
            <button
              className="modern-header__action-btn"
              onClick={handleThemeToggle}
              aria-label="Toggle theme"
              title={
                isDarkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              <span className="material-icons">
                {isDarkMode ? "light_mode" : "dark_mode"}
              </span>
            </button>

            <div className="modern-header__notifications">
              <button
                className="modern-header__action-btn modern-header__notification-btn"
                aria-label="Notifications"
                title="Notifications"
              >
                <span className="material-icons">notifications_none</span>
                <span className="modern-header__notification-badge">3</span>
              </button>
            </div>
          </div>

          <div className="modern-header__profile">
            <button className="modern-header__profile-btn">
              <div className="modern-header__avatar">
                <span>MJ</span>
                <div className="modern-header__status-indicator"></div>
              </div>
              <div className="modern-header__user-info">
                <span className="modern-header__user-name">manju</span>
                <span className="modern-header__user-role">Administrator</span>
              </div>
              <span className="material-icons modern-header__dropdown-icon">
                expand_more
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
