import React from 'react';
import bannerImage from '../../images/img/antpay-banr.jpg';
import { motion } from 'framer-motion';

const AntpayBanner: React.FC = () => {
  return (
    <section className="relative min-h-[400px] sm:min-h-[500px] md:min-h-[600px] px-4 sm:px-6 md:px-16 flex items-center justify-center">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: `url(${bannerImage})`,
        }}
      >
        <div className="absolute inset-0 bg-white bg-opacity-40 sm:bg-opacity-20 md:bg-opacity-20 lg:bg-opacity-0"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full flex flex-col md:flex-row items-center justify-between gap-10">
        <motion.div
          className="w-full md:w-1/2 text-center md:text-left"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 leading-tight">
            Everything you <br className="hidden sm:block" />
            need in one app
          </h1>
          <div className="flex justify-center md:justify-start gap-4">
            <img
              src="https://www.antworksmoney.com/assets/img/home-new/app-downld.png"
              alt="Get it on Google Play"
              className="h-10 sm:h-12 w-auto cursor-pointer"
              onClick={() => window.open("https://play.google.com/store/apps/details?id=com.antworksmoney.antpay&pli=1", "_blank")}
            />
            <img
              src="https://www.antworksmoney.com/assets/img/home-new/app-soon.png"
              alt="Coming Soon on App Store"
              className="h-10 sm:h-12 w-auto opacity-60"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AntpayBanner;
