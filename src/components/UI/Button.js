import React from "react";

/**
 * Reusable Button Component.
 * * This component creates a styled button with different variants, sizes, and states.
 * * @param {object} props
 * @param {React.ReactNode} props.children - The content to display inside the button.
 * @param {'primary' | 'secondary' | 'success' | 'warning' | 'danger'} [props.variant='primary'] - The color theme of the button.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - The size of the button.
 * @param {boolean} [props.disabled=false] - If true, the button is not clickable.
 * @param {() => void} props.onClick - Function to call when the button is clicked.
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - The HTML type of the button.
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {object} props.props - Any other native button attributes.
 */
function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  type = "button",
  className = "",
  ...props
}) {
  const buttonClass = `btn btn--${variant} btn--${size} ${className}`;

  return (
    <button
      type={type}
      className={buttonClass}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
