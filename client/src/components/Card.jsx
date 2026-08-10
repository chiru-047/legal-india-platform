import React from 'react';
import classNames from 'classnames';

const Card = ({ children, className = '', title, footer, ...props }) => {
  return (
    <div className={classNames('card', className)} {...props}>
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      <div className="card-body">
        {children}
      </div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
};

export default Card;
