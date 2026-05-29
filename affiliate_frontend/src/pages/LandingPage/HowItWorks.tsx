import React from 'react';
import { motion } from 'framer-motion';
import highCommission from '../../images/img/high-commission.png';
import liveDashboard from '../../images/img/live-dashboard.png';
import freeMarketing from '../../images/img/free-marketing.png';
import zeroTechnical from '../../images/img/zero-technical.png';
import financialPartners from '../../images/img/financial-partners.png';

const steps = [
  { icon: highCommission, text: 'Register Online with a few quick details' },
  { icon: liveDashboard, text: 'Get Verified & Trained' },
  { icon: freeMarketing, text: 'Start Referring Clients' },
  { icon: zeroTechnical, text: 'Track Leads in Dashboard' },
  { icon: financialPartners, text: 'Earn Commission on successful business' },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
};

const headingVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const HowItWorks: React.FC = () => {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="container mx-auto max-w-7xl text-center">
        <motion.h2
          className="text-3xl font-bold mb-2"
          variants={headingVariants}
          initial="hidden"
          animate="visible"
        >
          How it Works
        </motion.h2>
        <motion.p
          className="text-gray-600 mb-10 max-w-3xl mx-auto"
          variants={headingVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Simple Onboarding, Seamless Earnings, and Scalable Referral
          Opportunities in Financial Services
        </motion.p>
        <motion.div
          className="grid grid-cols-2 md:grid-cols-5 gap-6 items-start justify-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {steps.map((step) => (
            <motion.div
              key={step.text}
              className="flex flex-col items-center text-center cursor-pointer"
              variants={itemVariants}
              whileHover={{ scale: 1.1, transition: { duration: 0.3 } }}
            >
              <div className="bg-blue-100 rounded-full p-4 mb-3">
                <img src={step.icon} alt={step.text} className="h-10 w-10" />
              </div>
              <p className="text-sm text-gray-700 max-w-[140px]">{step.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;