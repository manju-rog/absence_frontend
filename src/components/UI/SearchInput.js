import React from "react";

/**
 * Reusable Search Input Component.
 * Creates a text input field with a search icon.
 * @param {Object} props
 * @param {string} props.placeholder - The placeholder text for the input field.
 * @param {string} props.value - The current value of the input field.
 * @param {(value: string) => void} props.onChange - The function to call when the input value changes.
 * @param {string} [props.className=''] - Additional CSS classes for styling.
 */
function SearchInput({ placeholder, value, onChange, className = "" }) {
  // Handles the change event and passes the new value to the parent component
  const handleChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div className={`search-input ${className}`}>
      {/* Search icon */}
      <span className="material-icons search-input__icon">search</span>

      {/* Input field */}
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="search-input__field"
      />
    </div>
  );
}

export default SearchInput;
