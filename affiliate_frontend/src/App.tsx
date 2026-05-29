import { useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Loader from './custom/index';
import routes from './AllRoutes';
import PWAInstallButton from './components/PWAInstallButton/PWAInstallButton';
import IOSInstallBanner from './components/PWAInstallButton/IOSInstallBanner';

if (import.meta.env.VITE_ENV === 'production') {
  console.log = () => {};
  console.debug = () => {};
  console.warn = () => {};
  console.info = () => {};
  console.error = () => {};
}

function App() {
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone && window.location.pathname === '/') {
      window.location.replace('/user/signin');
    }
  }, []);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const router = createBrowserRouter(routes);

  return loading ? (
    <Loader />
  ) : (
    <>
      <RouterProvider router={router} />
      <PWAInstallButton />
      <IOSInstallBanner /> {/* ✅ iOS-specific install banner */}
    </>
  );
}

export default App;
