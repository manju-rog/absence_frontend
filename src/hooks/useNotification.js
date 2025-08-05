import { useState, useCallback } from "react";

/**
 * A custom React Hook for managing toast notifications.
 * It provides functions to show and remove notifications and stores the list of active notifications.
 *
 * @returns {{
 * notifications: Array<{id: number, message: string, type: 'success' | 'error' | 'warning' | 'info'}>,
 * showNotification: (message: string, type?: 'success' | 'error' | 'warning' | 'info', duration?: number) => void,
 * removeNotification: (id: number) => void
 * }}
 */
export function useNotification() {
  const [notifications, setNotifications] = useState([]);

  // Shows a new notification and automatically removes it after a set duration
  const showNotification = useCallback(
    (message, type = "info", duration = 3000) => {
      const id = Date.now();
      const notification = { id, message, type };

      setNotifications((prev) => [...prev, notification]);

      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, duration);
    },
    []
  );

  // Removes a specific notification by its ID
  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    notifications,
    showNotification,
    removeNotification,
  };
}
