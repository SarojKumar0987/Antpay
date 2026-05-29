import React from 'react';
import { motion } from 'framer-motion';

interface PromoCardProps {
  title: string;
  description: string;
  subpoints?: string[];
  imageSrc: string;
  buttonText?: string;
}

const PromoCard: React.FC<PromoCardProps> = ({
  title,
  description,
  subpoints,
  imageSrc,
  buttonText,
}) => {
  return (
    <motion.div
      className="text-center mx-auto mb-16 px-4"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <motion.h3
        className="text-2xl font-bold mb-2 text-gray-900"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {title}
      </motion.h3>

      <motion.p
        className="text-gray-700"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {description}
      </motion.p>

      {subpoints && (
        <motion.ul
          className="text-gray-600 mt-2 text-sm space-y-1"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.1 }}
        >
          {subpoints.map((point, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
            >
              {point}
            </motion.li>
          ))}
        </motion.ul>
      )}

      {buttonText && (
        <motion.button
          className="mt-4 bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm hover:bg-gray-300 transition"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {buttonText}
        </motion.button>
      )}

      <motion.div
        className="mt-6"
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <img
          src={imageSrc}
          alt={title}
          className="mx-auto w-90 h-auto object-contain"
        />
      </motion.div>
    </motion.div>
  );
};

export default PromoCard;