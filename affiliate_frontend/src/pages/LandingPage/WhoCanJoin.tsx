import React from 'react';
import { motion } from 'framer-motion';
import collegeStudents from '../../images/img/college-students.png';
import financialAdvisors from '../../images/img/financial-advisors.png';
import shopOwners from '../../images/img/shop-owners.png';
import retiredProfessionals from '../../images/img/retired-professionals.png';
import smallBusinesses from '../../images/img/small-businesses.png';
import gigWorkers from '../../images/img/gig-workers.png';
import realEstate from '../../images/img/real-estate.png';
import sellingAgents from '../../images/img/selling-agents.png';

const personas = [
  { icon: collegeStudents, label: 'College Students' },
  { icon: financialAdvisors, label: 'Financial Advisors' },
  { icon: shopOwners, label: 'Shop Owners' },
  { icon: retiredProfessionals, label: 'Retired Professionals' },
  { icon: smallBusinesses, label: 'Small Businesses' },
  { icon: gigWorkers, label: 'Freelancers' },
  { icon: realEstate, label: 'Real Estate Agents' },
  { icon: sellingAgents, label: 'Direct Selling Agents' },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 },
  },
};

const headingVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const WhoCanJoin: React.FC = () => {
  return (
    <section className="py-16 px-4 bg-gray-50">
      <div className="container mx-auto max-w-7xl text-center">
        <motion.h2
          className="text-3xl font-bold mb-2"
          variants={headingVariants}
          initial="hidden"
          animate="visible"
        >
          Who Can Join
        </motion.h2>
        <motion.p
          className="text-gray-600 mb-10 max-w-3xl mx-auto"
          variants={headingVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Open to All Passionate Individuals, Professionals, and Growth-Driven
          Partners Looking to Earn Through Financial Referral Opportunities
        </motion.p>
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {personas.map((p) => (
            <motion.div
              key={p.label}
              className="flex flex-col items-center bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow duration-300"
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
            >
              <img src={p.icon} alt={p.label} className="h-12 mb-3" />
              <p className="text-sm font-medium text-gray-800 text-center">{p.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhoCanJoin;