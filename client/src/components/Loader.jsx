import React from 'react';
import Spinner from './Spinner';
import classNames from 'classnames';

const Loader = ({ fullScreen = false, className = '' }) => {
  return (
    <div className={classNames('loader-container', { 'loader-fullscreen': fullScreen }, className)}>
      <Spinner size="lg" />
    </div>
  );
};

export default Loader;
