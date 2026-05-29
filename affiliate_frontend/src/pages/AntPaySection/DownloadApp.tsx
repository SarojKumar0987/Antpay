import { motion } from 'framer-motion';
import earnMoreImg from '../../images/antpay/app-download.png';
import img1 from '../../images/antpay/google-play.png';
import img2 from '../../images/antpay/app-store.png';

const DownloadApp: React.FC = () => {
  const items = [
    {
      icon: img1,
      link: 'https://play.google.com/store/apps/details?id=com.antworksmoney.antpay',
    },
    {
      icon: img2,
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-[#f0f9ff]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 md:px-12 lg:px-16 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center md:text-left"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-snug mb-4 text-black">
            Unlock Your Financial Freedom Today
          </h2>
          <p className="mt-4 text-[#333] text-base sm:text-lg leading-relaxed">
            Download AntPay now to experience a smarter, more secure, and
            rewarding way to manage your money.
          </p>

          {/* App Buttons */}
          <div className="mt-8 flex flex-wrap justify-center md:justify-start gap-4">
            {items.map((item, idx) => (
              <motion.a
                key={idx}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className="flex-shrink-0"
              >
                <img
                  src={item.icon}
                  alt="Download Button"
                  className="w-36 sm:w-40 md:w-44 lg:w-48 hover:scale-105 transition-transform duration-300"
                />
              </motion.a>
            ))}
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative flex justify-center md:justify-end"
        >
          <div className="absolute top-6 right-4 w-full h-full rounded-xl -z-10"></div>
          <img
            src={earnMoreImg}
            alt="Download App"
            className="relative w-[80%] sm:w-[70%] md:w-full max-w-md object-contain"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default DownloadApp;
