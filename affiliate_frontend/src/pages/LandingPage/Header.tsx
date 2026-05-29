import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Menu, User, DollarSign, Link2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import affiliate_logo from '../../images/affiliate_logo.png';
import antpay_logo from '../../images/antpay_logo.png';

const menuLinks = [
  { label: 'Antpay', to: '/', icon: DollarSign },
  { label: 'Affiliate', to: '/affiliate-index', icon: Link2 },
];

const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Lock body scroll when sidebar is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isAntpayActive =
    location.pathname === '/' ||
    !location.pathname.startsWith('/affiliate-index');

  const isAffiliateActive = location.pathname.startsWith('/affiliate-index');

  // Click outside sidebar to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/">
          <img
            src={antpay_logo}
            alt="Antworks Money Logo"
            className="h-12 md:h-14"
          />
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex">
          <ul className="flex space-x-4 text-sm md:text-base font-medium text-gray-700">
            {menuLinks
              .filter(({ label }) => {
                // Show "Signup / Login" only if on /affiliate-index
                if (label === 'Signup / Login') {
                  return location.pathname === '/affiliate-index';
                }
                return true;
              })
              .map(({ label, to, icon: Icon }) => {
                let isActive = false;
                if (label === 'Antpay') {
                  isActive = isAntpayActive;
                } else if (label === 'Affiliate') {
                  isActive = isAffiliateActive;
                } else {
                  isActive = location.pathname === to;
                }
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`inline-flex items-center px-4 py-2 rounded-full transition-all duration-200
                ${
                  isActive
                    ? 'bg-[#dc2626] text-white'
                    : 'bg-gray-100 text-gray-800'
                }
                hover:bg-[#05395c] hover:text-white
              `}
                    >
                      {label === 'Signup / Login' && (
                        <Icon className="w-5 h-5 mr-2" />
                      )}
                      {label}
                    </Link>
                  </li>
                );
              })}
          </ul>
          {isAntpayActive && (
            <a
              href="https://play.google.com/store/apps/details?id=com.antworksmoney.antpay&hl=en_IN&pli=1"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 bg-gray-100 text-black px-4 py-2 rounded-full hover:bg-gray-800 hover:text-white transition"
            >
              Download App
            </a>
          )}

          {isAffiliateActive && (
            <Link
              to="/user/signin"
              className="ml-4 bg-gray-100 text-black px-4 py-2 rounded-full hover:bg-gray-800 hover:text-white transition"
            >
              Signup / Login
            </Link>
          )}
        </nav>

        {/* Hamburger Icon */}
        <button
          className="md:hidden text-black"
          onClick={() => setIsOpen(true)}
        >
          <Menu size={28} />
        </button>
      </div>

      {/* Sidebar (mobile) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black z-40"
            />

            {/* Sidebar Panel */}
            <motion.div
              ref={sidebarRef}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 right-0 w-3/4 sm:w-1/2 h-full bg-white z-50 shadow-lg rounded-l-xl overflow-y-auto"
            >
              <div className="p-4 flex justify-between">
                <div>
                  <img
                    src="https://www.antworksmoney.com/assets/img/logo3.png"
                    alt="Antworks Money Logo"
                    className="h-10 md:h-12"
                  />
                </div>
                <div>
                  <button onClick={() => setIsOpen(false)}>
                    <X size={28} />
                  </button>
                </div>
              </div>

              <div className="px-6 mt-6 space-y-4 text-gray-900 text-lg">
                {menuLinks.map(({ label, to, icon: Icon }, index) => {
                  const isActive = location.pathname === to;
                  return (
                    <motion.div
                      key={to}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      <Link
                        to={to}
                        className={`flex items-center px-4 py-2 rounded-full transition-all duration-200
                          ${
                            isActive
                              ? 'bg-gray-800 text-white'
                              : 'bg-gray-100 text-gray-800'
                          }
                          hover:bg-[#05395c] hover:text-white
                        `}
                        onClick={() => setIsOpen(false)}
                      >
                        {label === 'Signup / Login' && (
                          <Icon className="w-5 h-5 mr-2" />
                        )}
                        {label}
                      </Link>
                    </motion.div>
                  );
                })}
                {isAntpayActive && (
                  <a
                    href="https://play.google.com/store/apps/details?id=com.antworksmoney.antpay&hl=en_IN&pli=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-4 bg-gray-100 text-black px-4 py-2 rounded-full hover:bg-gray-800 hover:text-white transition"
                    onClick={() => setIsOpen(false)}
                  >
                    Download App
                  </a>
                )}

                {isAffiliateActive && (
                  <Link
                    to="/user/signin"
                    className="block mt-4 bg-gray-100 text-black px-4 py-2 rounded-full text-center hover:bg-gray-800 hover:text-white transition"
                    onClick={() => setIsOpen(false)}
                  >
                    Signup / Login
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
