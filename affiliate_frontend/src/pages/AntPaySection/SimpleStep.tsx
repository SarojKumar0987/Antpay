import { motion } from 'framer-motion';

const SimpleStep: React.FC = () => {
  const items = [
    {
      icon: '1',
      title: 'Download & Register',
      description:
        'Get the Ant Pay app from your opp store and complete a quick registration.',
    },
    {
      icon: '2',
      title: 'Link Accounts',
      description:
        'Securely link your bank accounts and cards for seamless transactions.',
    },
    {
      icon: '3',
      title: 'Transact & Pay',
      description:
        'Make payments, pay bills, and manage your finances with a tap.',
    },
    {
      icon: '4',
      title: 'Earn Rewards',
      description:
        'Enjoy cashback, points, and exclusive perks with every spend.',
    },
  ];

  return (
    <section className="py-20 bg-[#fff]">
      <div className="container max-w-[1100px] bg-[#09466d]  py-10 rounded-3xl mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 gap-10 items-center">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, rotateY: -90 }}
          whileInView={{ opacity: 1, rotateY: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center md:text-left"
        >
          <h2 className="text-3xl text-center md:text-4xl font-bold leading-snug mb-4 text-white">
            How AntPay Works in 4 Simple Steps
          </h2>
        </motion.div>
        {/* 4 Step Column */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
          {items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.2 }}
              className="grid grid-cols-1 bg-white px-6 py-6 rounded-2xl"
            >
              <div className="bg-[#09466d] text-white w-8 pt-1 text-center rounded-3xl mb-3 size-8">
                <div>{item.icon}</div>
              </div>
              <div className="text-left col-span-9 sm:col-span-8">
                <h2 className="font-bold text-[20px]">{item.title}</h2>
                <p className="text-[16px] text-black">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SimpleStep;
