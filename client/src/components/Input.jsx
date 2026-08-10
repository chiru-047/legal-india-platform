import React, { forwardRef } from 'react';
import classNames from 'classnames';
import './Input.css';

const Input = forwardRef(({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={classNames('input-group', className)}>
      {label && <label htmlFor={name} className="input-label">{label}</label>}
      <input
        ref={ref}
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={classNames('input-field', { 'input-error': error })}
        {...props}
      />
      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
