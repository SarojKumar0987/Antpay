import React from 'react';
import { motion } from 'framer-motion';
import phoneImage from '../../images/img/why-choose.png';
import antpayBanking from '../../images/img/antpay-banking.png';
import antpayLoan from '../../images/img/antpay-loan.png';
import antpayInvestment from '../../images/img/antpay-investment.png';
import antpayCreditCard from '../../images/img/antpay-creditcard.png';
import antpayBill from '../../images/img/antpay-bill.png';
import antpayCc from '../../images/img/antpay-cc.png';
import antpayInsurance from '../../images/img/antpay-insurance.png';
import antpayRcreward from '../../images/img/antpay-rcreward.png';

const featuresLeft = [
  { title: 'Mini A/C', icon: antpayBanking },
  { title: 'Loans', icon: antpayLoan },
  { title: 'Investment', icon: antpayInvestment },
  { title: 'Credit Card', icon: antpayCreditCard },
];

const featuresRight = [
  { title: 'Bill Payments', icon: antpayBill },
  { title: 'Credit Counseling', icon: antpayCc },
  { title: 'Insurance', icon: antpayInsurance },
  { title: 'AntPay Reward Club', icon: antpayRcreward },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.2,
      duration: 0.6,
      ease: 'easeOut',
    },
  }),
};

const WhyUsSection: React.FC = () => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
      <motion.h2
        className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-10 sm:mb-12"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
      >
        Why Us?
      </motion.h2>

      <div className="flex flex-col md:flex-row items-center justify-between gap-10 md:gap-8 lg:gap-16 max-w-7xl mx-auto">
        {/* Left Features */}
        <div className="flex flex-col gap-6 sm:gap-8 w-full md:w-1/3 items-center md:items-end text-center md:text-right">
          {featuresLeft.map((item, idx) => (
            <motion.div
              key={idx}
              className="flex flex-col sm:flex-row items-center md:items-end gap-3 sm:gap-4"
              custom={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <p className="text-base sm:text-lg font-semibold text-gray-800 w-32">{item.title}</p>
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-[#D3EDF3]">
                <img src={item.icon} alt={item.title} className="w-6 h-6 object-contain" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Center Phone Image */}
        <motion.div
          className="w-full md:w-[240px] flex justify-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          custom={0.5}
        >
          <img
            src={phoneImage}
            alt="AntPay App Screenshot"
            className="max-w-[180px] sm:max-w-[220px] md:max-w-[240px] object-contain"
          />
        </motion.div>

        {/* Right Features */}
        <div className="flex flex-col gap-6 sm:gap-8 w-full md:w-1/3 items-center md:items-start text-center md:text-left">
          {featuresRight.map((item, idx) => (
            <motion.div
              key={idx}
              className="flex flex-col sm:flex-row items-center md:items-start gap-3 sm:gap-4"
              custom={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-[#D3EDF3]">
                <img src={item.icon} alt={item.title} className="w-6 h-6 object-contain" />
              </div>
              <p className="text-base sm:text-lg font-semibold text-gray-800 w-40">{item.title}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;