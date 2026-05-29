import React, { useEffect, useState } from 'react';
import Header from '../components/Header/index';
import Sidebar from '../components/Sidebar/index';
import { Outlet } from 'react-router-dom';
import { Loader } from 'lucide-react';
import FloatingAddLeadButton from '../custom/FloatingAddLeadButton';

const DefaultLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    const handleInitialLayout = () => {
      const isMobileOrTablet = window.innerWidth < 1024; // <1024 means mobile and tablet
      setSidebarOpen(!isMobileOrTablet);
      setIsAppReady(true);
    };

    handleInitialLayout();
  }, []);

  if (!isAppReady) {
    return <Loader />;
  }

  function getIsAdmin() {
    return localStorage.getItem('user_type') === '2';
  }

  const isAdmin = getIsAdmin();

  return (
    <div className="dark:bg-boxdark-2 dark:text-bodydark">
      {/* <!-- ===== Page Wrapper Start ===== --> */}
      <div className="flex h-screen overflow-hidden">
        {/* <!-- ===== Sidebar Start ===== --> */}
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        {/* <!-- ===== Sidebar End ===== --> */}

        {/* <!-- ===== Content Area Start ===== --> */}
        <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          {/* <!-- ===== Header Start ===== --> */}
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          {/* <!-- ===== Header End ===== --> */}

          {/* <!-- ===== Main Content Start ===== --> */}
          <main>
            <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
              {/* Display childrens */}
              <Outlet />
            </div>
          </main>
          {/* <!-- ===== Main Content End ===== --> */}
        </div>
        {/* <!-- ===== Content Area End ===== --> */}
      </div>
      {/* <!-- ===== Page Wrapper End ===== --> */}
      {!isAdmin && <FloatingAddLeadButton />}
    </div>
  );
};

export default DefaultLayout;
