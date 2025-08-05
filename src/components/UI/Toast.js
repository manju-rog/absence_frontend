import React, { useEffect } from 'react';

function Toast({ message, type = 'success', isVisible, onClose, duration = 4000 }) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const getToastIcon = () => {
    switch (type) {
      case 'success':
        return 'check_circle';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'check_circle';
    }
  };

  return (
    <div className={`toast toast--${type} ${isVisible ? 'toast--visible' : ''}`}>
      <div className="toast__content">
        <span className="material-icons toast__icon">
          {getToastIcon()}
        </span>
        <span className="toast__message">{message}</span>
        <button 
          className="toast__close"
          onClick={onClose}
          aria-label="Close notification"
        >
          <span className="material-icons">close</span>
        </button>
      </div>
    </div>
  );
}

export default Toast;
