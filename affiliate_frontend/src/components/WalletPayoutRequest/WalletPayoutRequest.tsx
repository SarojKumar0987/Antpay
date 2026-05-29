import { Form, Formik } from 'formik';
import React from 'react';
import { IoIosCloseCircle } from 'react-icons/io';
import TextInput from '../../custom/TextInput';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/storeRout';

interface WalletPayoutRequestProps {
  closeModal: () => void;
  userBalance: number;
}

const WalletPayoutRequest: React.FC<WalletPayoutRequestProps> = ({
  closeModal,
  userBalance,
}) => {
  const {
    bankDetails,
    loading: loadingBankDetails,
    error: errorBankDetails,
  } = useSelector((state: RootState) => state.bank);

// Commented to now the old value getting from local storage 
  // const userBal = JSON.parse(localStorage.getItem('userDetails') || '{}');
  // const userBalance = parseFloat(userBal.amount || 0);

  const initialValues = {
    bank_name: bankDetails?.bank_name,
    ifsc_code: bankDetails?.ifsc,
    bank_account: bankDetails?.account_number,
    amount: '',
    remarks: 'Payout requested',
  };

  const validate = (values: any) => {
    const errors: any = {};
    if (!values.amount) {
      errors.amount = 'Amount is required';
    } else if (parseFloat(values.amount) > userBalance) {
      errors.amount = `Your current balance is ₹${userBalance}`;
    }
    return errors;
  };

  const handleSubmit = async (values: any) => {
    try {
      const dataToSend = {
        bank_name: values.bank_name,
        ifsc_code: values.ifsc_code,
        bank_account: values.bank_account,
        amount: values.amount,
        remarks: values.remarks,
      };

      const response = await authApi.post(
        `${siteConfig.POST_PAYOUT_REQUEST}`,
        dataToSend,
      );

      if (response.status === 200 || response.status === 201) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response.data.message,
          showConfirmButton: true,
          timer: 1500,
        });
      }
      closeModal();
    } catch (error: any) {
      toast.error(error.response?.message || 'Failed to request payout');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={closeModal}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[90%] sm:w-[80%] md:w-[500px] p-5 sm:p-6 md:p-8 relative animate-fade-in transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={closeModal}
        />

        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Payout Request
        </h2>

        <Formik
          initialValues={initialValues}
          validate={validate}
          onSubmit={handleSubmit}
        >
          {({}) => {
            return (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Bank Name"
                    name="bank_name"
                    type="text"
                    format="custom"
                    disabled={true}
                    placeholder="Enter bank name"
                  />
                  <TextInput
                    label="Bank Account"
                    name="bank_account"
                    type="number"
                    disabled={true}
                    placeholder="Enter account number"
                  />
                  <TextInput
                    label="IFSC"
                    name="ifsc_code"
                    type="text"
                    disabled={true}
                    format="alphanumeric"
                    placeholder="Enter IFSC"
                  />
                  <TextInput
                    label="Amount"
                    name="amount"
                    type="number"
                    placeholder="Enter amount"
                  />
                </div>

                <div className="flex justify-between gap-3 pt-2">
                  <button
                    type="button"
                    className="w-1/2 py-2 rounded text-sm text-gray-700 dark:text-white border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2 rounded text-sm text-white bg-green-500 hover:bg-green-600"
                  >
                    Submit
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default WalletPayoutRequest;
