import React from 'react';
import classNames from 'classnames';
import './Button.css'; // Optional if you prefer to decouple styles further

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // primary, secondary, outline, danger
  size = 'md', // sm, md, lg
  className = '',
  disabled = false,
  fullWidth = false,
  ...props
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classNames(
        'btn',
        `btn-${variant}`,
        `btn-${size}`,
        { 'btn-full-width': fullWidth },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
