import React from 'react';
import Header from '../../pages/LandingPage/Header';
import HeroSection from '../../pages/LandingPage/HeroSection';
import AboutSection from '../../pages/LandingPage/AboutSection';
import Services from '../../pages/LandingPage/Services';
import WhyJoin from '../../pages/LandingPage/WhyJoin';
import HowItWorks from '../../pages/LandingPage/HowItWorks';
import WhoCanJoin from '../../pages/LandingPage/WhoCanJoin';
import TestimonialSection from '../../pages/LandingPage/TestimonialSection';
import CallToAction from '../../pages/LandingPage/CallToAction';
import Footer from '../../pages/LandingPage/Footer';

const AntpayAffiliatePage: React.FC = () => {
  return (
    <div className="bg-white text-gray-800">
      <Header />
      <HeroSection />
      <AboutSection />
      <Services />
      <WhyJoin />
      <HowItWorks />
      <WhoCanJoin />
      <TestimonialSection />
      <CallToAction />
      <Footer />
    </div>
  );
};

export default AntpayAffiliatePage;
