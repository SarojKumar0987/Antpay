import React from 'react';
import { motion } from 'framer-motion';
import highCommission from '../../images/img/high-commission.png';
import liveDashboard from '../../images/img/live-dashboard.png';
import freeMarketing from '../../images/img/free-marketing.png';
import zeroTechnical from '../../images/img/zero-technical.png';
import financialPartners from '../../images/img/financial-partners.png';
import earnRefer from '../../images/img/earn-refer.png';
import { Link } from 'react-router-dom';

const benefits = [
  { icon: highCommission, title: 'High Commission Per Lead' },
  {
    icon: liveDashboard,
    title: 'Live Dashboard for Lead & Earning Tracking',
  },
  {
    icon: freeMarketing,
    title: 'Free Marketing & Training Support',
  },
  {
    icon: zeroTechnical,
    title: 'Zero Technical Knowledge Needed',
  },
  {
    icon: financialPartners,
    title: 'Backed by India’s Top Financial Partners',
  },
  {
    icon: earnRefer,
    title: 'Earn as You Refer, Scale as You Grow',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6 },
  }),
};

const WhyJoin: React.FC = () => {
  return (
    <section className="py-20 px-4 bg-[#c6e8ef]">
      <div className="container mx-auto max-w-7xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-4xl font-bold mb-3 text-gray-900"
        >
          Why Join Us
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-gray-600 mb-12 max-w-3xl mx-auto"
        >
          Unlock the Benefits of Expert Financial Guidance, Wealth Growth,
          Investment Support, and Personalized Financial Solutions
        </motion.p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center mb-4">
          {benefits.map((b, index) => (
            <motion.div
              key={b.title}
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={cardVariants}
              className="bg-white px-6 py-8 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center max-w-[320px] w-full h-auto"
            >
              <img src={b.icon} alt={b.title} className="h-14 mb-4" />
              <p className="text-sm font-medium text-gray-800 leading-snug">
                {b.title}
              </p>
            </motion.div>
          ))}
        </div>
          <div className='flex justify-center'>
            <Link
              to="/user/signin"
              className="mt-5 bg-red-600 hover:bg-red-700 px-8 mr-8 py-3 rounded text-white font-semibold inline-block shadow-lg"
            >
              Join us Now
            </Link>
          </div>
      </div>
    </section>
  );
};

export default WhyJoin;