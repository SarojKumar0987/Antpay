import { motion } from 'framer-motion';
import earnMoreImg from '../../images/antpay/earn.png';
import img1 from '../../images/antpay/ant-coin.png';
import img2 from '../../images/antpay/cashback.png';
import img3 from '../../images/antpay/exclusive.png';
import img4 from '../../images/antpay/redeem.png';

const EarnMore: React.FC = () => {
  const items = [
    {
      icon: img1,
      title: 'AntPay Coins',
      description:
        'Collect AntPay Coins on every transaction and redeem them for exclusive benefits.',
    },
    {
      icon: img2,
      title: 'Guaranteed Cashback',
      description:
        'Enjoy instant cashback on selected categories and partner merchants.',
    },
    {
      icon: img3,
      title: 'Exclusive Perks',
      description:
        'Unlock premium features, early access, and special discounts as you spend more.',
    },
    {
      icon: img4,
      title: 'Easy Redemption',
      description:
        'Redeem your rewards seamlessly within the app for vouchers, products, or services.',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#f0f9ff]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left Column: Image */}
        <motion.div
          initial={{ opacity: 0, rotate: 15, scale: 0.9 }}
          whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="flex justify-center md:justify-start"
        >
          <img
            src={earnMoreImg}
            alt="Earn More"
            className="w-full max-w-[420px] sm:max-w-[480px] md:max-w-[500px] rounded-xl object-contain"
          />
        </motion.div>

        {/* Right Column: Text & Features */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center md:text-left"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-black mb-4 leading-tight">
            Earn More with Every Spend
          </h2>
          <p className="text-[#666] text-base sm:text-lg leading-relaxed mb-6">
            Make every transaction rewarding! Earn AntPay coins, cashback, and
            enjoy exclusive perks every time you spend.
          </p>

          {/* Features Grid */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {items.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className="gap-3 sm:col-span-1 grid grid-cols-12 sm:grid-cols-12"
              >
                <div className="w-22 h-22 col-span-3 sm:col-span-4  flex items-center rounded-[15px] justify-center border-gray-300 border shadow-lg">
                  <img src={item.icon} />
                </div>
                <div className="text-left col-span-9 sm:col-span-8">
                  <p className="font-bold text-black ">{item.title}</p>
                  <p className="text-[12px] text-[#858585]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default EarnMore;
