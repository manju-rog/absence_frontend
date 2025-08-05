import React from "react";

/**
 * Reusable KPI (Key Performance Indicator) Card Component.
 * Displays a statistic in a stylized card with an icon.
 * @param {object} props
 * @param {string} props.title - The title of the card.
 * @param {string | number} props.value - The main value or number to display.
 * @param {string} props.icon - The name of the Material Icon to display.
 * @param {'primary' | 'success' | 'warning' | 'info' | 'danger'} [props.variant='primary'] - The color theme of the card.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
function KPICard({ title, value, icon, variant = "primary", className = "" }) {
  return (
    // The main container for the KPI card with dynamic styling
    <div className={`kpi-card kpi-card--${variant} ${className}`}>
      {/* Icon section */}
      <div className="kpi-card__icon">
        <span className="material-icons">{icon}</span>
      </div>

      {/* Content section with the value and title */}
      <div className="kpi-card__content">
        <div className="kpi-card__value">{value}</div>
        <div className="kpi-card__label">{title}</div>
      </div>
    </div>
  );
}

export default KPICard;
