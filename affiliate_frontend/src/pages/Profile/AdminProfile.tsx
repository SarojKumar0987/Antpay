import React, { useRef, useState } from 'react';
import { Formik, Form } from 'formik';
import { useSelector } from 'react-redux';
import * as Yup from 'yup';
import toast from 'react-hot-toast';

import { RootState } from '../../store/storeRout';
import siteConfig, { IMG_URL } from '../../util/siteConfig';
import TextInput from '../../custom/TextInput';
import Loader from '../../custom';
import { authApi } from '../Authentication/api';
import dImg from '../../images/Default_User.jpg';
import { useNavigate } from 'react-router-dom';

interface AdminProfileProps {
  onSuccess: () => void;
  onFailure?: () => void;
}

const validationSchema = Yup.object({
  fullName: Yup.string().required('Full Name is required').min(3),
  phoneNumber: Yup.string()
    .required('Phone Number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit phone number'),
  email: Yup.string().email('Invalid email').required('Email is required'),
});

const AdminProfile: React.FC<AdminProfileProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const { adminDetails, loading } = useSelector(
    (
      state: RootState,
    ): {
      adminDetails: any;
      loading: boolean;
      error: string | null;
    } => state.admin,
  );

  const initialValues = {
    fullName: adminDetails?.full_name || '',
    phoneNumber: adminDetails?.phone || '',
    profilePic: adminDetails?.profile_image || '',
    email: adminDetails?.email || '',
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: any,
  ) => {
    const file = e.currentTarget.files?.[0];
    if (file) {
      setFieldValue('profilePic', file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const clearFile = (setFieldValue: any) => {
    setFieldValue('profilePic', '');
    setPreviewImage(null);
  };

  const submitForm = async (values: any) => {
    const payload = new FormData();
    payload.append('full_name', values.fullName);
    payload.append('phone', values.phoneNumber);
    payload.append('email', values.email);
    if (values.profilePic) payload.append('profile_image', values.profilePic);

    try {
      const res = await authApi.post(
        `${siteConfig.UPDATE_ADMIN_DETILS}/${adminDetails.id}`,
        payload,
      );
      const { status, message } = res.data;
      toast[status ? 'success' : 'error'](message);
      if (status) onSuccess();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="grid grid-cols-5 gap-8">
      <div className="col-span-5">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-4 px-7 dark:border-strokedark">
            <h3 className="font-medium text-black dark:text-white">
              Personal Information
            </h3>
          </div>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={submitForm}
          >
            {({ values, setFieldValue }) => (
              <Form className="p-7">
                {/* Profile Image */}
                <div className="mb-4 flex items-center gap-3">
                  <div className="h-14 w-14 rounded-full overflow-hidden object-cover shadow-lg border-2 border-primary">
                    <img
                      src={
                        values.profilePic &&
                        typeof values.profilePic !== 'string'
                          ? previewImage
                          : values.profilePic
                          ? `${IMG_URL}/${values.profilePic}`
                          : dImg
                      }
                      alt="Admin"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 text-black dark:text-white">
                      Edit your photo
                    </span>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        className="text-sm hover:text-primary"
                        onClick={() => clearFile(setFieldValue)}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="text-sm hover:text-primary"
                        onClick={triggerFileSelect}
                      >
                        Update
                      </button>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      hidden
                      onChange={(e) => handleFileChange(e, setFieldValue)}
                    />
                  </div>
                </div>

                {/* Form Fields */}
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
                      name="phoneNumber"
                      placeholder="Enter Your Phone Number"
                      type="tel"
                    />
                  </div>
                </div>

                <div className="mb-5.5">
                  <TextInput
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="Enter Your Email"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4.5">
                  <button
                    type="reset"
                    className="rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                  >
                    Save
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
