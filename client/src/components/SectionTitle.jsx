import React from 'react';
import classNames from 'classnames';

const SectionTitle = ({ title, className = '' }) => {
  return (
    <div className={classNames('section-title', className)}>
      <h2>{title}</h2>
    </div>
  );
};

export default SectionTitle;
