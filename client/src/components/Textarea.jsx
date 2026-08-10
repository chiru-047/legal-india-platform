import React, { forwardRef } from 'react';
import classNames from 'classnames';

const Textarea = forwardRef(({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  rows = 4,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={classNames('input-group', className)}>
      {label && <label htmlFor={name} className="input-label">{label}</label>}
      <textarea
        ref={ref}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={classNames('input-field', { 'input-error': error })}
        {...props}
      />
      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
