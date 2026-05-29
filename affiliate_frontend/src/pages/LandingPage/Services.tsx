import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import loneImg from '../../images/img/loan-icon.png';
import investmentImg from '../../images/img/investment-icon.png';
import creditCardImg from '../../images/img/credit-card-icon.png';
import insuranceImg from '../../images/img/insurance-icon.png';

const services = [
  {
    title: 'LOANS',
    items: [
      'Personal Loan',
      'Business Loan',
      'Home Loan',
      'Gold Loan',
      'Many more',
    ],
    icon: loneImg,
  },
  {
    title: 'INVESTMENTS',
    items: [
      'Mutual Funds',
      'SIP & Lumpsum',
      'Bonds & FDs',
      'P2P Lending',
      'Many more',
    ],
    icon: investmentImg,
  },
  {
    title: 'CREDIT CARDS',
    items: [
      'Cashback Cards',
      'Premium Cards',
      'FD Cards',
      'Prepaid Cards',
      'Many more',
    ],
    icon: creditCardImg,
  },
  {
    title: 'INSURANCE',
    items: [
      'Health Insurance',
      'Life Insurance',
      'Motor Insurance',
      'Term Plans',
      'Many more',
    ],
    icon: insuranceImg,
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

const Services: React.FC = () => {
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
          Services
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-12 text-gray-600 max-w-2xl mx-auto"
        >
          Comprehensive Financial Services, Wealth Management, Investment
          Planning, and Business Solutions Tailored to Your Needs
        </motion.p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              className="bg-white shadow-md hover:shadow-xl transition-all duration-300 p-6 rounded-xl border border-gray-100 flex flex-col"
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={cardVariants}
            >
              <div className="flex items-center mb-4 space-x-2">
                <img src={service.icon} alt={service.title} className="h-7 w-7" />
                <h3 className="text-lg font-bold text-blue-800 uppercase">
                  {service.title}
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-700 pl-1">
                {service.items.map((item) => (
                  <li key={item} className="flex items-start space-x-2">
                    <FiArrowRight className="text-red-500 mt-1" />
                    <span>{item}</span>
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

export default Services;