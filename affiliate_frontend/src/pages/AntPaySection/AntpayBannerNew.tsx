import React from 'react';
import { motion } from 'framer-motion';
import img1 from '../../images/antpay/digital-wallet.png';
import img2 from '../../images/antpay/bill-recharge.png';
import img3 from '../../images/antpay/loans-credit.png';
import img4 from '../../images/antpay/comp-insurance.png';
import img5 from '../../images/antpay/smart-invest.png';
import img6 from '../../images/antpay/merchant-pay.png';
import banr from '../../images/antpay/banr.png';

const oneApp = [
  {
    icon: img1,
    title: 'Digital Wallet & Cards',
    description:
      'Manage all your financial instruments, payments, and transactions in one secure place.',
  },
  {
    icon: img2,
    title: 'Bill Payments & Recharges',
    description:
      'Pay all your utility bills, mobile recharges, and subscriptions instantly.',
  },
  {
    icon: img3,
    title: 'Loans & Credit',
    description:
      'Access quick loans and manage your credit with flexible options tailored for you.',
  },
  {
    icon: img4,
    title: 'Comprehensive Insurance',
    description:
      'Protect your assets and loved ones with a wide range of insurance products.',
  },
  {
    icon: img5,
    title: 'Smart Investments',
    description:
      'Grow your wealth with diverse investment options, from mutual funds to digital gold.',
  },
  {
    icon: img6,
    title: 'Seamless Merchant Payments',
    description:
      'Pay at your favorite stores, online or offline, with ease and security.',
  },
];

const AntpayBannerNew: React.FC = () => {
  return (
    <div className="w-full">
      {/* -------- Banner Section -------- */}
      <div className="bg-[#f4f6fe]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-8 px-6 py-12 sm:py-16 md:py-20">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-center md:text-left"
          >
            <h2 className="text-black font-bold text-3xl sm:text-4xl md:text-5xl leading-tight mb-5">
              AntPay – Universal Financial Service App
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mb-6">
              Experience the future of finance with AntPay. Manage all your
              payments, loans, insurance, investments, and earn exciting
              rewards, all in one seamless app. Simplify your life and secure
              your transactions with cutting-edge technology.
            </p>
            <a
              href="https://play.google.com/store/apps/details?id=com.antworksmoney.antpay"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#317dac] hover:bg-[#c33] text-white text-sm px-8 py-3 rounded-md transition-all"
            >
              Google Play
            </a>
          </motion.div>

          {/* Right: Banner Image */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex justify-center md:justify-end"
          >
            <img
              src={banr}
              alt="AntPay Banner"
              className="w-full object-contain"
            />
          </motion.div>
        </div>
      </div>

      {/* -------- One App Many Solutions -------- */}
      <div className="w-full bg-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center font-bold text-3xl sm:text-4xl mb-12"
          >
            One App, Many Solutions
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center"
          >
            {oneApp.map((card, idx) => (
              <div
                key={idx}
                className="w-full sm:w-[85%] md:w-full bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-lg p-6 sm:p-8 text-center transition-all duration-300"
              >
                <div className="flex justify-center mb-5">
                  <img src={card.icon} alt={card.title} className="w-16 h-16" />
                </div>
                <h3 className="font-semibold text-lg sm:text-xl mb-2">
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                  {card.description}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AntpayBannerNew;
