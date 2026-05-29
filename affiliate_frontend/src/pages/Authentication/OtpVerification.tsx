import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { IoIosCloseCircle } from 'react-icons/io';
import { otpInputChange, otpKeyDownHandler } from '../../util/commonUtilityFunction';

interface OtpVerificationProps {
  initialTimer?: number;
  loginType?: number;
  verificationData?: any;
  onSuccess: (data: any) => void;
  onFailure?: () => void;
  closeModal: () => void;
  handleReSend: () => void;
  wrongOtpValue?: string;
}

const OtpVerification: React.FC<OtpVerificationProps> = ({
  initialTimer = 30,
  loginType,
  verificationData,
  onSuccess,
  onFailure,
  closeModal,
  handleReSend,
  wrongOtpValue,
}) => {
  const [timer, setTimer] = useState<number>(initialTimer);
  const [resendOtp, setResendOtp] = useState<boolean>(false);
  const [updatedOtp, setUpdatedOtp] = useState<string>('');
  const [isOtpValid, setIsOtpValid] = useState<boolean>(true);

  const inputRefs = Array.from({ length: 6 }, () =>
    useRef<HTMLInputElement>(null),
  );

  const location = useLocation();

  useEffect(() => {
    const { mobileNumber } = location.state || {};
  }, [location.state]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (timer > 0) {
        setTimer((prevTimer) => prevTimer - 1);
      }
    }, 1000);
    if (timer > 0 && resendOtp) {
      setResendOtp(true);
      setTimer((prevTimer) => prevTimer - 1);
    }
    setResendOtp(false);
    return () => clearInterval(interval);
  }, [timer]);

  const handleInputChange = (index: number, value: string) => {
    const otpValue = inputRefs.map((ref) => ref.current?.value || '').join('');
    setUpdatedOtp(otpValue);
    if (value && index < inputRefs.length - 1) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Backspace' && index > 0 && !event.currentTarget.value) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const getOtp = () => {
    // Call Resend OTP API
    handleReSend();
    setTimer(initialTimer); // Reset timer to default value
    setResendOtp(true);
  };

  useEffect(() => {
    setTimeout(() => {
      inputRefs[0]?.current?.focus();
    }, 1800);
  }, []);

  return (
    <>
      {/* Modal with background blur */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
        onClick={closeModal} // Close modal when clicking outside the modal
      >
        <div
          className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6 relative"
          onClick={(e) => e.stopPropagation()} // Prevent closing the modal when clicking inside it
        >
          {/* Close Button with Icon */}
          <IoIosCloseCircle
            className="absolute top-2 cursor-pointer right-2 hover:text-gray-800 p-2 rounded-full"
            size={40}
            color="red"
            onClick={closeModal}
          />{' '}
          {/* icon */}
          <div className="flex flex-col items-center gap-2">
            <p className="text-center text-sm font-semibold text-black">
              We have sent an OTP verification code to your{' '}
              {loginType === 1 ? 'Mobile Number' : 'Email'} :-
              {verificationData.mobileNumber ||
                verificationData.email ||
                verificationData}
            </p>
            <p className="text-md font-bold text-gray-700">Verify OTP</p>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="flex justify-center items-center mb-1">
                {inputRefs.map((ref, index) => (
                  <input
                    key={index}
                    ref={ref}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    className="w-10 h-10 text-center font-bold bg-beige focus:outline-none focus:ring-2 focus:ring-blue-400 mx-1 border-2 border-gray-300 rounded-md 
            [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none 
            [-moz-appearance:textfield]"
                    onChange={(e) =>
                      otpInputChange(e, index, inputRefs, setUpdatedOtp)
                    }
                    onKeyDown={(e) => otpKeyDownHandler(e, index, inputRefs)}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full bg-blue-500 text-white rounded-md py-2 px-4 font-bold mt-4"
                onClick={(e) => {
                  e.preventDefault();
                  onSuccess(updatedOtp);
                }}
              >
                Verify
              </button>
              {wrongOtpValue && (
                <div className="text-red-500 text-sm">
                  Invalid OTP. Please try again.
                </div>
              )}
              <p className="mt-2">
                {timer === 0 ? (
                  <button
                    className="text-blue-500"
                    onClick={(e) => {
                      e.preventDefault();
                      getOtp();
                    }}
                  >
                    Re-send OTP
                  </button>
                ) : (
                  <>Resend your OTP in {timer} sec.</>
                )}
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default OtpVerification;
