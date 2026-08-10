import React from 'react';
import classNames from 'classnames';

const Badge = ({ children, variant = 'primary', className = '' }) => {
  return (
    <span className={classNames('badge', `badge-${variant}`, className)}>
      {children}
    </span>
  );
};

export default Badge;
