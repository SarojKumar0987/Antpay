import React from 'react';
import { FaCheckSquare } from 'react-icons/fa';
import { motion } from 'framer-motion';

interface FeatureSectionProps {
  title: string;
  subtitle: string;
  features: string[];
  image: string;
  imgPosition?: 'left' | 'right';
}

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

const FeatureSection: React.FC<FeatureSectionProps> = ({
  title,
  subtitle,
  features,
  image,
  imgPosition = 'left',
}) => {
  const isImageLeft = imgPosition === 'left';

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-20 bg-white">
      <div
        className={`max-w-4xl mx-auto flex flex-col ${
          isImageLeft ? 'lg:flex-row' : 'lg:flex-row-reverse'
        } items-center justify-between gap-14`}
      >
        {/* Image Circle with phone preview */}
        <motion.div
          className="w-full lg:w-1/2 flex justify-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          custom={0}
        >
          <div className="w-[320px] h-[320px] sm:w-[360px] sm:h-[360px] md:w-[400px] md:h-[400px] flex items-center justify-center">
            <img
              src={image}
              alt="App Preview"
              className="object-contain drop-shadow-xl"
            />
          </div>
        </motion.div>

        {/* Text Content */}
        <motion.div
          className="w-full lg:w-1/2 text-center lg:text-left"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          custom={0.2}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-lg sm:text-xl text-gray-700 mb-6">{subtitle}</p>

          <ul className="space-y-4">
            {features.map((feature, index) => (
              <motion.li
                key={index}
                className="flex items-start gap-3"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                custom={index + 1}
              >
                <span className="text-sky-400 text-xl mt-1">
                  <FaCheckSquare color="#c5e6eb" />
                </span>
                <p className="text-gray-800 text-base sm:text-lg">{feature}</p>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
};

export default FeatureSection;