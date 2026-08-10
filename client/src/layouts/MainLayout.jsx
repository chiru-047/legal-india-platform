import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import classNames from 'classnames';

const MainLayout = ({ className }) => {
  return (
    <div className={classNames('main-layout', className)}>
      <Navbar />
      <main className="main-content" style={{ position: 'relative', zIndex: 20, paddingTop: '76px' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
