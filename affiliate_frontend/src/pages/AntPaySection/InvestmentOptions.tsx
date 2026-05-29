import React from 'react';
import { motion } from 'framer-motion';
import { FiChevronRight } from 'react-icons/fi';

const investments = [
  {
    title: 'P2P INVESTMENT',
    points: [
      'Smart Invest & Paperless process',
      'Earn up-to 24%* p.a.',
      'Portfolio tracker',
    ],
  },
  {
    title: 'MUTUAL FUNDS',
    points: [
      'No DEMAT account required',
      'Easy fund selection & investment',
      'Live portfolio tracking',
      'Instant Redemption in liquid funds',
    ],
  },
  {
    title: 'ULIP BY ICICI PRUDENTIAL',
    points: [
      'Benefit of Insurance & Investment plan',
      'Life Cover till 99 years of age',
      'Tax-free market-linked returns',
      'Choice 13 funds to invest',
    ],
  },
  {
    title: 'DIGITAL GOLD (MMTC-PAMP)',
    points: [
      'Buy, Sell & Gift Gold online & Start as low as ₹1',
      'NABL Certified & BIS accredited, pure 24K Gold',
      'Doorstep delivery across India',
      'Automate purchase and Save in gold',
    ],
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.2, duration: 0.6 },
  }),
};

const InvestmentOptions: React.FC = () => {
  return (
    <section className="py-20 px-4 bg-white">
      <div className="container mx-auto max-w-7xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-4xl font-bold mb-4 text-gray-900"
        >
          Investment
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-12 text-gray-600 max-w-2xl mx-auto"
        >
          Grow your wealth with best investment options!
        </motion.p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {investments.map((investment, index) => (
            <motion.div
              key={investment.title}
              className="bg-white border-t-4 border-blue-200 shadow-md hover:shadow-xl transition-all duration-300 p-6 rounded-xl flex flex-col"
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={cardVariants}
            >
              <h3 className="text-blue-800 font-bold text-md uppercase mb-4">
                {investment.title}
              </h3>
              <ul className="space-y-2 text-gray-700 text-sm">
                {investment.points.map((point) => (
                  <li key={point} className="flex items-start space-x-2">
                    <FiChevronRight className="text-blue-300 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InvestmentOptions;
