import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import TextInput from '../../custom/TextInput';
import forgot_password_logo from '../../images/forgot_password.jpg';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import toast from 'react-hot-toast';

interface FormValues {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const AccountSettings: React.FC = () => {
  const initialValues: FormValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const validationSchema = Yup.object({
    oldPassword: Yup.string().required('Old password is required'),
    newPassword: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('New password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('newPassword')], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const handleSubmit = async (values: FormValues) => {
    const payload = {
      current_password: values.oldPassword,
      new_password: values.newPassword,
      new_password_confirmation: values.confirmPassword,
    };

    try {
      const response = await authApi.post(
        `${siteConfig.USER_CHANGE_PASSWORD}`,
        payload,
      );
      if (response.data.status) {
        // toast.success(response.data.message);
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

  return (
    <>
      <Breadcrumb pageName="Account Settings" />

      <div className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Image Section */}
        <div className="flex justify-center items-center">
          <img
            src={forgot_password_logo}
            alt="Profile"
            className="w-48 h-48 rounded-full object-cover shadow-lg border-4 border-primary"
          />
        </div>

        {/* Password Change Form */}
        <div className="lg:col-span-2">
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            <Form className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Old Password"
                name="oldPassword"
                type="password"
                placeholder="Enter old password"
              />
              <TextInput
                label="New Password"
                name="newPassword"
                type="password"
                placeholder="Enter new password"
              />
              <TextInput
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                placeholder="Confirm new password"
              />

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full bg-primary text-white p-4 rounded-lg hover:bg-opacity-90 transition"
                >
                  Update Password
                </button>
              </div>
            </Form>
          </Formik>
        </div>
      </div>
    </>
  );
};

export default AccountSettings;
