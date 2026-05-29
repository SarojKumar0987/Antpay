import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import BgImg from '../../images/img/lending-slider.png';

const HeroSection: React.FC = () => {
  return (
    <section
      className="relative bg-cover bg-center bg-no-repeat text-white px-4 min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: `url(${BgImg})`,
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>

      {/* Animated Content */}
      <div className="relative z-10 max-w-3xl text-center space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-3xl md:text-5xl font-extrabold leading-tight"
        >
          Empower Your Network, Earn with Every Referral
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-base md:text-lg"
        >
          Join India’s most rewarding affiliate platform for financial products
          and services.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <Link
            to="/user/signin"
            className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded text-white font-semibold inline-block shadow-lg"
          >
            Become an Affiliate Now
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
