import React from 'react';
import { Outlet } from 'react-router-dom';
import classNames from 'classnames';

const AuthLayout = ({ className }) => {
  return (
    <div className={classNames('auth-layout', className)}>
      <div className="auth-card-wrapper">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
