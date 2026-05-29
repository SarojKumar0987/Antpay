import React from 'react';
import { motion } from 'framer-motion';
import Slider from 'react-slick';
import testiminialsBg from '../../images/img/testiminials-bg.png';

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
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

const testimonials = [
  {
    quote:
      '“AntPay’s affiliate portal gave me a reliable side income. I started referring personal loans and mutual funds, and within 3 months, I earned over ₹40,000 in commission.”',
    name: 'Ravi Sharma',
    location: 'Ghaziabad, Uttar Pradesh',
  },
  {
    quote:
      '“Being a homemaker, I was looking for a flexible opportunity. Through AntPay, I referred customers for health insurance and credit cards and now earn every month!”',
    name: 'Pooja Mehta',
    location: 'Indore, Madhya Pradesh',
  },
  {
    quote:
      '“I run a cyber cafe and added AntPay affiliate services. My regular walk-in clients became loan leads. It’s been a game changer for my income.”',
    name: 'Suresh Patel',
    location: 'Surat, Gujarat',
  },
];

const sliderSettings = {
  dots: true,
  arrows: false,
  infinite: true,
  autoplay: true,
  autoplaySpeed: 5000,
  speed: 1000,
  pauseOnHover: true,
  slidesToShow: 1,
  slidesToScroll: 1,
};

const TestimonialSection: React.FC = () => {
  return (
    <section className="relative w-full h-auto py-16 px-4 text-white">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: `url(${testiminialsBg})`,
        }}
      >
        <div className="absolute inset-0 bg-[#05395c]/50"></div>
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 max-w-4xl mx-auto bg-white/10 backdrop-blur-md rounded-lg p-10 shadow-lg text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h2
          className="text-3xl md:text-4xl font-semibold mb-6"
          variants={itemVariants}
        >
          Clients’ Testimonials
        </motion.h2>

        <Slider {...sliderSettings}>
          {testimonials.map((item, index) => (
            <div key={index}>
              <motion.p className="text-lg mb-6 italic" variants={itemVariants}>
                {item.quote}
              </motion.p>
              <motion.p
                className="font-semibold text-xl mb-1"
                variants={itemVariants}
              >
                {item.name}
              </motion.p>
              <motion.p
                className="text-sm tracking-wide"
                variants={itemVariants}
              >
                {item.location}
              </motion.p>
            </div>
          ))}
        </Slider>
      </motion.div>
    </section>
  );
};

export default TestimonialSection;
