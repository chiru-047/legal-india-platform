import React from 'react';
import classNames from 'classnames';

const EmptyState = ({ title, message, action, icon, className = '' }) => {
  return (
    <div className={classNames('empty-state', className)}>
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      {message && <p className="empty-state-message">{message}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
