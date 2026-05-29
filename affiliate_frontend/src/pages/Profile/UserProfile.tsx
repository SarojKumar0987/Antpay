import React, { useEffect, useRef, useState } from 'react';
import { Formik, Form } from 'formik';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from 'yup';
import siteConfig, { IMG_URL } from '../../util/siteConfig';
import TextInput from '../../custom/TextInput';
import Loader from '../../custom';
import moment from 'moment';
import toast from 'react-hot-toast';
import { authApi } from '../Authentication/api';
import { State, City } from 'country-state-city';
import DatePickerInput from '../../custom/DatePickerInput';
import SelectInput from '../../custom/SelectInput';
import FileUploadInput from '../../custom/FileUploadInput';
import { postBankAccount } from '../../store/slices/postBankAccountDetails';
import dImg from '../../images/Default_User.jpg';
import {
  clearBankDetails,
  getBankDetails,
} from '../../store/slices/getBankDetailsSlice';
import { updateBankDetails } from '../../store/slices/updateBankDetailsSlice';
import { useNavigate } from 'react-router-dom';

interface UserProfileProps {
  onSuccess: () => void;
  onFailure?: () => void;
}
const UserProfile: React.FC<UserProfileProps> = ({ onSuccess, onFailure }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const allStates = State.getStatesOfCountry('IN').map((state) => state.name);
  const [previewImage, setPreviewImage] = useState<any>(null);
  const { userDetails, loading, error } = useSelector(
    (
      state: RootState,
    ): {
      userDetails: any;
      loading: boolean;
      error: string | null;
    } => state.user,
  );

  const {
    bankDetails,
    loading: loadingBankDetails,
    error: errorBankDetails,
  } = useSelector(
    (
      state: RootState,
    ): {
      bankDetails: any;
      loading: boolean;
      error: string | null;
    } => state.bank,
  );

  const initialValues = {
    fullName: userDetails?.full_name || '',
    PhoneNumber: userDetails?.phone || '',
    dob: userDetails?.dob_or_incorporation
      ? moment(userDetails?.dob_or_incorporation).format('MMM D, YYYY')
      : '',
    gstNumber: userDetails?.gst_details || '',
    address: userDetails?.address_line || '',
    pinCode: userDetails?.pincode || '',
    state: userDetails?.state || '',
    city: userDetails?.city || '',
    aadhaarCard: userDetails?.address_proof || '',
    panCard: userDetails?.identity_proof || '',
    profilePic: userDetails?.profile_logo || '',
  };

  const validationSchema = Yup.object({
    bankName: Yup.string().required('Bank name is required'),
    accountNumber: Yup.string()
      .matches(/^\d+$/, 'Account number must be numeric')
      .required('Account number is required'),
    ifscCode: Yup.string()
      .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code format')
      .required('IFSC code is required'),
  });

  const validationSchemaForPInfo = Yup.object({
    fullName: Yup.string()
      .required('Full Name is required')
      .min(3, 'Full Name must be at least 3 characters'),

    PhoneNumber: Yup.string()
      .required('Phone Number is required')
      .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit phone number'),

    gstNumber: Yup.string().matches(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      'Invalid GST Number format(Accepted: 12ABCDE1234F1Z5)',
    ),

    dob: Yup.date().required('Date is required'),

    address: Yup.string()
      .required('Address is required')
      .min(5, 'Address must be at least 5 characters'),

    pinCode: Yup.string()
      .required('Pin Code is required')
      .matches(/^\d{6}$/, 'Enter a valid 6-digit pin code'),

    state: Yup.string().required('State is required'),

    city: Yup.string().required('City is required'),
    // aadhaarCard: fileValidation,
    // panCard: fileValidation,
  });

  const handleUpdateClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: any, setFieldValue: any) => {
    const file = e.currentTarget.files[0];
    if (file) {
      setFieldValue('profilePic', file);
      const previewUrl: any = URL.createObjectURL(file);
      setPreviewImage(previewUrl);
    }
  };

  const handleFileDelete = (setFieldValue: any) => {
    setFieldValue('profilePic', '');
    setPreviewImage('');
  };

  const today = new Date();
  const exactly18YearsAgo = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  const handleUpdateDetails = async (val: any, id: any) => {
    const payload = new FormData();

    payload.append('full_name', val.fullName);
    payload.append(
      'dob_or_incorporation',
      moment(val.dob).format('MM/DD/YYYY'),
    );
    payload.append('gst_details', val.gstNumber);
    payload.append('address_line', val.address);
    payload.append('state', val.state);
    payload.append('city', val.city);
    payload.append('pincode', val.pinCode);

    // These should be File objects (from file inputs)
    payload.append('address_proof', val.aadhaarCard);
    payload.append('identity_proof', val.panCard);
    payload.append('profile_logo', val.profilePic);
    try {
      const response = await authApi.post(
        `${siteConfig.UPDATE_USER_DETILS}/${id}`,
        payload,
      );
      if (response.data.status) {
        // toast.success(response.data.message);
        onSuccess();

        return response.data;
      } else {
        toast.error(response.data.message);
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error?.response?.data?.message || 'Something went wrong');
      return null;
    }
  };

  const handleSubmitBankDetails = (val: any, id: number) => {
    const obj = {
      account_number: val.accountNumber,
      ifsc: val.ifscCode,
      bank_name: val.bankName,
    };
    if (id) {
      dispatch(
        updateBankDetails({
          id: id,
          data: obj,
        }),
      );
    } else {
      dispatch(postBankAccount(obj));
    }
  };

  useEffect(() => {
    dispatch(getBankDetails());

    return () => {
      dispatch(clearBankDetails());
    };
  }, [dispatch]);

  if (loading || loadingBankDetails) {
    return <Loader />;
  }
  if (error && errorBankDetails)
    return <p style={{ color: 'red' }}>Error: {error || errorBankDetails}</p>;

  return (
    <div className="grid grid-cols-5 gap-8">
      <div className="col-span-5 xl:col-span-3">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-4 px-7 dark:border-strokedark">
            <h3 className="font-medium text-black dark:text-white">
              Personal Information
            </h3>
          </div>
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchemaForPInfo}
            onSubmit={(values) => {
              handleUpdateDetails(values, userDetails?.id);
            }}
          >
            {({ values, setFieldValue, validateForm, setTouched }) => {
              const selectedState = State.getStatesOfCountry('IN').find(
                (item) => item.name === values.state,
              );
              const cities = City.getCitiesOfState(
                'IN',
                selectedState?.isoCode || '',
              ).map((city) => city.name);

              return (
                <div className="p-7">
                  <Form>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="h-14 w-14 rounded-full overflow-hidden object-cover shadow-lg border-2 border-primary">
                        <img
                          src={
                            values?.profilePic &&
                            String(values.profilePic).trim() !== ''
                              ? previewImage
                                ? previewImage
                                : `${IMG_URL}/${values.profilePic}`
                              : dImg
                          }
                          alt="User"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <span className="mb-1.5 text-black dark:text-white">
                          Edit your photo
                        </span>
                        <span className="flex gap-2.5">
                          <button
                            type="button"
                            className="text-sm hover:text-primary"
                            onClick={() => handleFileDelete(setFieldValue)}
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            className="text-sm hover:text-primary"
                            onClick={handleUpdateClick}
                          >
                            Update
                          </button>
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          name="profilePic"
                          ref={fileInputRef}
                          style={{ display: 'none' }}
                          onChange={(e) => handleFileChange(e, setFieldValue)}
                        />
                      </div>
                    </div>
                    <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                      <div className="w-full sm:w-1/2">
                        <TextInput
                          label="Full Name"
                          name="fullName"
                          type="text"
                          placeholder="Enter Your Full Name"
                        />
                      </div>

                      <div className="w-full sm:w-1/2">
                        <TextInput
                          label="Phone Number"
                          name="PhoneNumber"
                          placeholder="Enter Your Phone Number"
                          format="tel"
                          disabled={true}
                        />
                      </div>
                    </div>

                    <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                      <div className="w-full sm:w-1/2">
                        <DatePickerInput
                          label="Date of Birth (18+)"
                          name="dob"
                          maxDate={exactly18YearsAgo}
                        />
                      </div>

                      <div className="w-full sm:w-1/2">
                        <TextInput
                          label="GST Number"
                          name="gstNumber"
                          placeholder="Enter Your GST Number"
                          format="gst"
                        />
                      </div>
                    </div>

                    <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                      <div className="w-full sm:w-1/2">
                        <TextInput
                          label="Address"
                          name="address"
                          placeholder="Enter Your Address"
                          format="alphanumeric"
                        />
                      </div>

                      <div className="w-full sm:w-1/2">
                        <TextInput
                          label="Pin Code"
                          name="pinCode"
                          type="number"
                          placeholder="Enter Your Pin Code"
                        />
                      </div>
                    </div>

                    <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                      <div className="w-full sm:w-1/2">
                        <SelectInput
                          label="State"
                          name="state"
                          options={allStates}
                        />
                      </div>

                      <div className="w-full sm:w-1/2">
                        <SelectInput
                          label="City"
                          name="city"
                          options={cities}
                        />
                      </div>
                    </div>

                    <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                      <div className="w-full sm:w-1/2">
                        <FileUploadInput
                          name="aadhaarCard"
                          label="Upload Aadhaar Card"
                          docUrl={
                            userDetails?.address_proof
                              ? `${IMG_URL}/${userDetails.address_proof}`
                              : undefined
                          }
                        />
                      </div>

                      <div className="w-full sm:w-1/2">
                        <FileUploadInput
                          name="panCard"
                          label="Upload Pan Card"
                          docUrl={
                            userDetails?.identity_proof
                              ? `${IMG_URL}/${userDetails.identity_proof}`
                              : undefined
                          }
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-4.5">
                      <button
                        className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                        type="submit"
                        onClick={() => navigate(-1)}
                      >
                        Cancel
                      </button>
                      <button
                        className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                        type="submit"
                      >
                        Save
                      </button>
                    </div>
                  </Form>
                </div>
              );
            }}
          </Formik>
        </div>
      </div>
      <div className="col-span-5 xl:col-span-2">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-4 px-7 dark:border-strokedark">
            <h3 className="font-medium text-black dark:text-white">
              Account Details
            </h3>
          </div>
          <Formik
            initialValues={{
              bankName: bankDetails?.bank_name || '',
              accountNumber: bankDetails?.account_number || '',
              ifscCode: bankDetails?.ifsc || '',
            }}
            validationSchema={validationSchema}
            onSubmit={(values) => {
              handleSubmitBankDetails(values, bankDetails?.id);
            }}
          >
            <div className="p-7">
              <Form>
                <TextInput
                  label="Bank Name"
                  name="bankName"
                  type="text"
                  placeholder="Enter Your Bank Name"
                />

                <TextInput
                  label="Account Number"
                  name="accountNumber"
                  type="number"
                  placeholder="Enter Your Account Number"
                />

                <TextInput
                  label="IFSC Code"
                  name="ifscCode"
                  placeholder="Enter IFSC Code"
                  format="ifsc"
                />

                <div className="flex justify-end gap-4.5">
                  <button
                    className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                    type="submit"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </button>
                  <button
                    className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                    type="submit"
                  >
                    Save
                  </button>
                </div>
              </Form>
            </div>
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
