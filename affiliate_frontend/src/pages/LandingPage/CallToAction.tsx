import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BASE_URL } from '../../util/siteConfig';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

const buttonHover = {
  scale: 1.05,
  transition: { duration: 0.3 },
};

const CallToAction: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    pincode: '',
    email: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.phone) {
      alert('Please fill in the required fields.');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/store-enquiry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Something went wrong!');
      }

      const data = await response.json();
      console.log('Server Response:', data);
      toast.success('Enquiry submitted successfully!');
      setShowModal(false);
      setFormData({ name: '', phone: '', pincode: '', email: '' });
    } catch (error) {
      console.error('Submission Error:', error);
    }
  };


  const actions = [
    {
      text: 'Start your journey as a financial affiliate today.',
      btn: 'Join Now',
      path: '/user/signin',
      isModal: false,
    },
    {
      text: 'Let us walk you through the dashboard.',
      btn: 'Request Demo',
      path: '',
      isModal: true,
    },
    {
      text: 'Get all the details you need.',
      btn: 'Download Brochure',
      path: '*',
      isModal: false,
    },
  ];

  return (
    <section className="text-center py-16 px-4 bg-gradient-to-r from-gray-50 to-gray-80">
      <motion.div
        className="max-w-5xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h2
          className="text-3xl md:text-4xl font-bold mb-3 text-blue-900"
          variants={itemVariants}
        >
          Ready to Grow with Us?
        </motion.h2>
        <motion.p className="mb-12 text-blue-800 text-lg" variants={itemVariants}>
          Open to All Enthusiasts
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {actions.map(({ text, btn, path, isModal }) => (
            <motion.div
              key={btn}
              className="flex flex-col items-center"
              variants={itemVariants}
              whileHover={{ scale: 1.03 }}
            >
              <p className="mb-6 text-blue-900 font-medium max-w-xs whitespace-nowrap">{text}</p>
              {isModal ? (
                <motion.button
                  onClick={() => setShowModal(true)}
                  className="bg-[#dc2626] hover:bg-[#05395c] text-white px-6 py-3 rounded-md font-semibold shadow"
                  whileHover={buttonHover}
                  whileTap={{ scale: 0.95 }}
                >
                  {btn}
                </motion.button>
              ) : (
                <Link to={path}>
                  <motion.button
                    className="bg-[#dc2626] hover:bg-[#05395c] text-white px-6 py-3 rounded-md font-semibold shadow"
                    whileHover={buttonHover}
                    whileTap={{ scale: 0.95 }}
                  >
                    {btn}
                  </motion.button>
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-3 right-3 text-gray-600 hover:text-red-600 text-xl font-bold"
                aria-label="Close modal"
              >
                &times;
              </button>

              <h3 className="text-xl font-semibold mb-4 text-blue-900">Request Demo</h3>
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block font-medium text-sm">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full border px-3 py-2 rounded-md focus:outline-none focus:ring"
                  />
                </div>
                <div>
                  <label className="block font-medium text-sm">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full border px-3 py-2 rounded-md focus:outline-none focus:ring"
                  />
                </div>
                <div>
                  <label className="block font-medium text-sm">Pincode</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded-md focus:outline-none focus:ring"
                  />
                </div>
                <div>
                  <label className="block font-medium text-sm">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded-md focus:outline-none focus:ring"
                  />
                </div>

                <div className="flex justify-end mt-4 space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border rounded-md text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#dc2626] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#05395c]"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CallToAction;
