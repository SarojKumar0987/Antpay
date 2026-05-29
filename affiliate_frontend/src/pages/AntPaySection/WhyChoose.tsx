import { motion } from "framer-motion";
import whyChooseImg from "../../images/antpay/img-whychoose.png";
import img1 from "../../images/antpay/robust.png";
import img2 from "../../images/antpay/convenience.png";
import img3 from "../../images/antpay/support.png";
import img4 from "../../images/antpay/innovative.png";

const items = [
  {
    icon: img1,
    title: "Robust Security",
    description:
      "State-of-the-art encryption and fraud protection keep your money safe.",
  },
  {
    icon: img2,
    title: "Ultimate Convenience",
    description:
      "All your financial needs managed efficiently from a single, intuitive app.",
  },
  {
    icon: img3,
    title: "24/7 Customer Support",
    description:
      "Dedicated support team available around the clock to assist you.",
  },
  {
    icon: img4,
    title: "Innovative Features",
    description:
      "Constantly evolving with new features to enhance your financial journey.",
  },
];

const WhyChoose: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left Column: Text & Features */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center md:text-left"
        >
          <h2 className="text-3xl sm:text-4xl font-bold leading-snug mb-4 text-black">
            Why Choose AntPay
          </h2>
          <p className="mt-3 text-[#666] text-base sm:text-lg leading-relaxed mb-6">
            Simplify your financial journey with a secure, smart, and
            user-friendly platform built to empower you.
          </p>

          {/* Features Grid */}
         <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {items.map((item, idx) => (
                            <motion.div key={idx}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: idx * 0.2 }}
                                className="gap-3 sm:col-span-1 grid grid-cols-12 sm:grid-cols-12"
                            >
                                <div className=" col-span-3 sm:col-span-4  flex items-center rounded-[15px] justify-center p-1 border-gray-300 border shadow-lg">
                                    <div><img src={item.icon} /></div>
                                </div>
                                <div className="text-left col-span-9 sm:col-span-8">
                                    <p className="font-bold text-black ">{item.title}</p>
                                    <p className="text-[12px] text-[#858585]">{item.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
        </motion.div>

        {/* Right Column: Image */}
        <motion.div
          initial={{ opacity: 0, rotate: 10, scale: 0.9 }}
          whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex justify-center md:justify-end"
        >
          <img
            src={whyChooseImg}
            alt="Why Choose AntPay"
            className="w-full max-w-[420px] sm:max-w-[480px] md:max-w-[520px] rounded-xl object-contain"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChoose;