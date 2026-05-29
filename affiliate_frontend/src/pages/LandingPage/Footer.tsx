import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa6';
import { motion } from 'framer-motion';
import logo from '../../images/antpay/antpay-logo.png';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#161719] text-white pt-12 sm:pt-16">
      {/* Main Footer */}
      <motion.div
        initial={{ rotateY: -90, opacity: 0 }}
        whileInView={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        viewport={{ once: true }}
        className="w-full max-w-[1280px] px-4 sm:px-6 mx-auto py-4 sm:py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10"
      >
        {/* Logo & Description */}
        <div className="col-span-1 text-center sm:text-left">
          <div className="flex justify-center sm:justify-start items-center gap-2 mb-4">
            <img src={logo} alt="logo" className="h-10" />
          </div>
          <p className="text-sm text-white/80">
            AntPay is your all-in-one digital wallet and lifestyle app,
            simplifying payments and investment app.
          </p>
        </div>

        {/* Quick Links */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link to="/" className="hover:text-blue-400 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/about-us"
                className="hover:text-blue-400 transition-colors"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/services"
                className="hover:text-blue-400 transition-colors"
              >
                Services
              </Link>
            </li>
            <li>
              <Link
                to="/contact-us"
                className="hover:text-blue-400 transition-colors"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Useful Links */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-4">Useful Links</h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link
                to="/terms-and-condition"
                className="hover:text-blue-400 transition-colors"
              >
                Terms and Conditions
              </Link>
            </li>
            <li>
              <Link
                to="/privacy-policy"
                className="hover:text-blue-400 transition-colors"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                to="/ppi-term-and-condition"
                className="hover:text-blue-400 transition-colors"
              >
                PPI Terms & Conditions
              </Link>
            </li>
            <li>
              <Link
                to="/refund-policy"
                className="hover:text-blue-400 transition-colors"
              >
                Refund Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-4">Get In Touch</h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              Registered office : UL-03, Eros EF3 Mall, Sector-20 A, Mathura
              Road, Faridabad,121001, Haryana
            </li>
            <li>
              Corporate Address : B-3, 326, Spaze I-Tech Park, Sector 49,
              Gurgaon, Haryana
            </li>
            <li>
              Ask Anything Here :{' '}
              <a
                href="mailto:support@antworksmoney.com"
                className="underline hover:text-blue-400"
              >
                support@antworksmoney.com
              </a>
            </li>
          </ul>
        </div>
      </motion.div>

      {/* Bottom Bar */}
      <motion.div
        initial={{ rotateX: 90, opacity: 0 }}
        whileInView={{ rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
        viewport={{ once: true }}
        className="w-full max-w-[1280px] px-4 sm:px-6 mx-auto border-t border-white/10 py-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs sm:text-sm text-white/70"
      >
        <p className="text-center sm:text-left">
          Copyright © 2025 All Rights Reserved.
        </p>

        {/* Social Icons */}
        <div className="flex gap-4 text-white text-lg">
          <a
            href="https://www.facebook.com/antworksmoney"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaFacebookF className="hover:text-[#317dac] cursor-pointer" />
          </a>
          <a
            href="https://twitter.com/AntworksMoney"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaTwitter className="hover:text-[#317dac] cursor-pointer" />
          </a>
          <a
            href="https://www.instagram.com/antworksmoney"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram className="hover:text-[#317dac] cursor-pointer" />
          </a>
          <a
            href="https://www.linkedin.com/company/antworks-money-llp"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedinIn className="hover:text-[#317dac] cursor-pointer" />
          </a>
        </div>
      </motion.div>
    </footer>
  );
};

export default Footer;
