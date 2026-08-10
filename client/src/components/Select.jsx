import React, { forwardRef } from 'react';
import classNames from 'classnames';

const Select = forwardRef(({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  className = '',
  placeholder = 'Select an option',
  ...props
}, ref) => {
  return (
    <div className={classNames('input-group', className)}>
      {label && <label htmlFor={name} className="input-label">{label}</label>}
      <select
        ref={ref}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={classNames('input-field', { 'input-error': error })}
        {...props}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option, idx) => (
          <option key={idx} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
