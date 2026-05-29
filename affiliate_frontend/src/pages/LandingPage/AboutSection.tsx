import React from 'react';
import { motion } from 'framer-motion';
import abutImg from '../../images/img/abut-img.png';
import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const featureVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.2, duration: 0.6 },
  }),
};

const AboutSection: React.FC = () => {
  return (
    <section className="py-20 px-4 bg-white">
      <div className="container mx-auto max-w-7xl grid md:grid-cols-2 gap-12 items-center">
        {/* Image with animation */}
        <motion.img
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          src={abutImg}
          alt="About AntPay Affiliate"
          className="w-full h-auto rounded-xl shadow-md"
        />

        {/* Text content with animation */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold mb-4 text-gray-900">
            About AntPay’s Affiliate
          </h2>
          <h3 className="text-xl font-semibold mb-6 text-gray-700">
            Your Gateway to Trusted Financial Partnerships
          </h3>
          <p className="mb-4 text-gray-600 leading-relaxed">
            AntPay’s Affiliate Portal enables individuals and businesses to earn
            by referring a wide array of financial services — including loans,
            investments, credit cards, and insurance — from top-tier providers.
          </p>
          <p className="mb-6 text-gray-600 leading-relaxed">
            Whether you're a freelancer, advisor, student, or small business,
            this is your opportunity to build a recurring income stream.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-medium text-gray-800">
            {[
              '100% Digital Process',
              'Real-Time Tracking Dashboard',
              'No Investment Required',
              'Transparent & Timely Payouts',
            ].map((item, index) => (
              <motion.div
                key={index}
                className="flex items-center space-x-2"
                custom={index}
                initial="hidden"
                whileInView="visible"
                variants={featureVariants}
                viewport={{ once: true }}
              >
                <CheckCircle className="text-red-600 w-5 h-5" />
                <span>{item}</span>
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
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;