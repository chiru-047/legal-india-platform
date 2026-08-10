import React from 'react';
import classNames from 'classnames';

const PageHeader = ({ title, subtitle, action, className = '' }) => {
  return (
    <div className={classNames('page-header', className)}>
      <div className="page-header-title">
        <h1>{title}</h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
};

export default PageHeader;
