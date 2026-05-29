import React from 'react';
import Header from '../../pages/LandingPage/Header';
import Footer from '../../pages/LandingPage/Footer';
import AntpayBannerNew from '../../pages/AntPaySection/AntpayBannerNew';
import EarnMore from '../../pages/AntPaySection/EarnMore';
import WhyChoose from '../../pages/AntPaySection/WhyChoose';
import SimpleStep from '../../pages/AntPaySection/SimpleStep';
import DownloadApp from '../../pages/AntPaySection/DownloadApp';

const AntPaySection: React.FC = () => {
  return (
    <div className="bg-white text-gray-800">
      <Header />
      <AntpayBannerNew />
      <EarnMore />
      <WhyChoose />
      <SimpleStep />
      <DownloadApp />
      {/* <AntpayBanner /> */}
      {/* <WhyUsSection /> */}
      {/* <FeatureSection
        title="Mini Account"
        subtitle="Enjoy hassle free mobile banking services from anywhere"
        features={[
          'Instant account activation',
          'Prepaid card with zero balance account',
          'BLOCK, UNBLOCK and LOCK your card anytime',
          'Hassle free bill payments',
          'Zero transaction fee',
          'Built on RuPay framework',
          'Real-time balance & statement',
          'Multilingual app',
        ]}
        image={miniAccImage}
        imgPosition="left"
      />
      <FeatureSection
        title="Loans & Credit Assessment"
        subtitle="Get instant loan anytime and from anywhere"
        features={[
          'Get your latest Credit Score',
          'Online Credit Analysis',
          'Actionable Insights',
          'Best Loan Offers per credit score',
        ]}
        image={creditImage}
        imgPosition="right"
      /> */}
      {/* <InvestmentOptions />
      <InsuranceSection />
      <PromoCard
        title="Credit Card"
        description="Avail best of benefits from Yes credit card Apply and get instant approval for credit card from Yes Bank & get your credit card at your door step"
        imageSrc={creditCardImg}
      />

      <PromoCard
        title="Earn while you spend"
        description="A premium membership program to get elite and exclusive offers"
        subpoints={[
          'Discount and cashback offers over more than 200 online and offline stores.',
          'Shopping on 20+ categories like lifestyle, groceries, travel, dining and many more without any hassle.',
          'Get instant cash back.',
        ]}
        imageSrc={cashbackImg}
        buttonText="Get the App"
      />
      <AntworksVideos /> */}
      <Footer />
    </div>
  );
};

export default AntPaySection;
