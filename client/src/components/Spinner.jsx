import React from 'react';
import classNames from 'classnames';

const Spinner = ({ size = 'md', className = '' }) => {
  return (
    <div className={classNames('spinner', `spinner-${size}`, className)}></div>
  );
};

export default Spinner;
