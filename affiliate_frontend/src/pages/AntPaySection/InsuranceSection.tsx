import React from 'react';
import { motion } from 'framer-motion';
import antpayLifeInsurance from '../../images/img/antpay-life-insurance.png';
import antpayMotorInsurance from '../../images/img/antpay-motor-insurance.png';
import antpayHealthInsurance from '../../images/img/antpay-health-insurance.png';
import antpayUlip from '../../images/img/antpay-ulip.png';

interface InsuranceType {
  icon: string;
  title: string;
}

const insuranceTypes: InsuranceType[] = [
  { icon: antpayLifeInsurance, title: 'Life Insurance' },
  { icon: antpayMotorInsurance, title: 'Motor Insurance' },
  { icon: antpayHealthInsurance, title: 'Health Insurance' },
  { icon: antpayUlip, title: 'ULIP' },
];

const insurancePoints: string[] = [
  'Get instant insurance quotes for car, bike, health and life insurance',
  '100% transparency in online buying',
  'Quick & hassle free policy generation thus saving time',
  'Instant online policy delivery',
  'Contact less and paperless process',
  'Renew your existing motor insurance policy with a single click',
  'Premium payment reminders',
  'Superior customer support for claim assistance',
];

// Animations
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' },
  }),
};

const InsuranceSection: React.FC = () => {
  return (
    <section className="py-16 bg-white px-4">
      {/* Heading */}
      <motion.div
        className="text-center mb-10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        custom={0}
      >
        <h2 className="text-3xl font-bold text-gray-900">Insurance</h2>
        <p className="text-gray-600 mt-2">Insure for a Secured Future</p>
      </motion.div>

      {/* Insurance Types */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-12">
        {insuranceTypes.map((type, index) => (
          <motion.div
            key={index}
            className="text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
            viewport={{ once: true }}
          >
            <img
              src={type.icon}
              alt={type.title}
              className="w-12 h-12 mx-auto mb-2"
            />
            <p className="font-semibold text-gray-800">{type.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Insurance Points */}
      <motion.div
        className="text-center max-w-5xl mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        custom={0.3}
      >
        <h3 className="text-xl font-bold text-blue-300 mb-4 uppercase">
          Your One Stop Insurance Platform
        </h3>
        <ul className="list-decimal list-inside text-gray-700 space-y-2 text-sm sm:text-base text-left sm:text-center">
          {insurancePoints.map((point, index) => (
            <motion.li
              key={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={index * 0.1 + 0.5}
              className="text-left sm:text-center"
            >
              {point}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
};

export default InsuranceSection;