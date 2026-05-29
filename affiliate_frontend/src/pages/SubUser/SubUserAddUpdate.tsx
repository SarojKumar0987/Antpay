import React, { useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import * as Yup from 'yup';
import { State, City } from 'country-state-city';
import { Formik, Form } from 'formik';
import TextInput from '../../custom/TextInput';
import SelectInput from '../../custom/SelectInput';
import DatePickerInput from '../../custom/DatePickerInput';
import FileUploadInput from '../../custom/FileUploadInput';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import moment from 'moment';
import { authApi } from '../Authentication/api';
import siteConfig, { IMG_URL } from '../../util/siteConfig';
import Swal from 'sweetalert2';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '../../custom';
import Button from '../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import {
  clearSubUserSingleByIdData,
  getSubUserSingleById,
} from '../../store/slices/subUserSlice';

const SubUserAddUpdate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);

  const {
    data: userSingleData,
    loading,
    error,
  } = useSelector((state: RootState) => state.subUserSingle);

  useEffect(() => {
    const userId = id;
    if (userId) {
      dispatch(getSubUserSingleById(userId));
    }
    return () => {
      dispatch(clearSubUserSingleByIdData());
    };
  }, [dispatch]);

  const initialValues = {
    full_name: userSingleData?.full_name || '',
    email: userSingleData?.email || '',
    phone: userSingleData?.phone || '',
    gender: userSingleData?.gender || '',
    dob: userSingleData?.dob_or_incorporation || '',
    pan_number: userSingleData?.pan_number || '',
    aadhaar_number: userSingleData?.aadhaar_number || '',
    address: userSingleData?.address_line || '',
    state: userSingleData?.state || '',
    city: userSingleData?.city || '',
    pin_code: userSingleData?.pincode || '',
    profilePic: userSingleData ? userSingleData?.profile_logo : null,
    panCard: userSingleData?.identity_proof || null,
    aadhaarCard: userSingleData?.address_proof || null,
    status: userSingleData?.status || '',
    ...(id && { status: userSingleData?.status || '' }),
  };

  const FILE_SIZE = 2 * 1024 * 1024;
  const SUPPORTED_FORMATS = [
    'image/jpeg',
    'image/png',
    'image/svg+xml',
    'application/pdf',
  ];

  const fileValidation = Yup.mixed()
    .required('File is required')
    .test('fileSize', 'File too large', (value: any) =>
      value ? value.size <= FILE_SIZE : true,
    )
    .test('fileFormat', 'Unsupported Format', (value: any) =>
      value ? SUPPORTED_FORMATS.includes(value.type) : true,
    );

  const allStates = State.getStatesOfCountry('IN').map((state) => state.name);

  const validationSchema = Yup.object().shape({
    full_name: Yup.string().required('Full name is required'),
    email: Yup.string()
      .email('Invalid email')
      .required('Email is required')
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Invalid email format',
      ),
    phone: Yup.string()
      .matches(/^[0-9]+$/, 'Only digits allowed')
      .min(10, 'Phone must be 10 digits')
      .required('Phone number is required'),
    gender: Yup.string().required('Please select gender'),
    dob: Yup.date().required('Date is required'),
    pan_number: Yup.string()
      .required('PAN number is required')
      .matches(
        /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        'Invalid PAN number format( Accepted: ABCDE1234F)',
      ),
    aadhaar_number: Yup.string()
      .required('Aadhaar number is required')
      .test(
        'is-valid-aadhaar',
        'Aadhaar number must be exactly 12 digits',
        (value) => {
          if (!value) return false;
          const digits = value.replace(/\s/g, '');
          return /^\d{12}$/.test(digits);
        },
      ),
    address: Yup.string()
      .required('Address is required')
      .matches(/^.{10,}$/, 'Min 10 characters required'),
    state: Yup.string().required('State is required'),
    city: Yup.string().required('City is required'),
    pin_code: Yup.string()
      .matches(/^\d{6}$/, 'Pin code must be 6 digits')
      .required('Pin code is required'),
    profilePic: !id ? fileValidation : Yup.mixed(),
    panCard: !id ? fileValidation : Yup.mixed(),
    aadhaarCard: !id ? fileValidation : Yup.mixed(),
    ...(id && {
      status: Yup.string().required('Status is required'),
    }),
  });

  const today = new Date();
  const exactly18YearsAgo = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  if (loading) {
    return <Loader />;
  }

  const handleRegister = async (val: any) => {
    try {
      const formData = new FormData();

      formData.append('full_name', val.full_name);
      formData.append('phone', val.phone);
      formData.append('email', val.email);
      formData.append(
        'gender',
        val.gender === 'Male'
          ? 'Male'
          : val.gender === 'Female'
          ? 'Female'
          : 'Other',
      );
      formData.append('aadhaar_number', val.aadhaar_number.replace(/\s/g, ''));
      formData.append(
        'dob_or_incorporation',
        moment(val.dob).format('MM/DD/YYYY'),
      );
      formData.append('pan_number', val.pan_number);
      formData.append('address_line', val.address);
      formData.append('state', val.state);
      formData.append('city', val.city);
      formData.append('pincode', val.pin_code);
      formData.append('status', val.status);
      if (val.profilePic) formData.append('profile_logo', val.profilePic);
      if (val.panCard) formData.append('identity_proof', val.panCard);
      if (val.aadhaarCard) formData.append('address_proof', val.aadhaarCard);

      let responseData;
      if (id) {
        responseData = await authApi.post(
          `${siteConfig.SUB_USER_UPDATE}/${id}}`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          },
        );
        if (responseData.status === 200 || responseData.status === 201) {
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: responseData.data.message,
            showConfirmButton: true,
            timer: 1500,
          });
          navigate(`/sub-user`);
        } else {
          toast.error(responseData.data.message);
        }
      } else {
        responseData = await authApi.post(
          siteConfig.POST_USER_STORE_EXECUTIVE,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          },
        );

        // const newId = responseData?.data?.data?.id;
        // if (newId) {
        //   navigate(`/user-master/add-user/${newId}`);
        //   dispatch(getAdminUserSingleById(newId));
        // }

        if (responseData.status === 200 || responseData.status === 201) {
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: responseData.data.message,
            showConfirmButton: true,
            timer: 1500,
          });
        } else {
          toast.error(responseData.data.message);
        }
      }
    } catch (error) {
    }
  };

  return (
    <div>
      <Breadcrumb pageName={id ? 'Update Sub User' : 'Add Sub User'} />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate(-1)}
        />
      </div>
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:bg-gray-900">
        <div className="w-full p-4 sm:p-12.5 xl:p-17.5">
          <Formik
            initialValues={{ ...initialValues }}
            validationSchema={validationSchema}
            onSubmit={(values) => {
              handleRegister(values);
            }}
            enableReinitialize
          >
            {({ values, setFieldValue }) => {
              const selectedState = State.getStatesOfCountry('IN').find(
                (item) => item.name === values.state,
              );
              const cities = City.getCitiesOfState(
                'IN',
                selectedState?.isoCode || '',
              ).map((city) => city.name);

              return (
                <Form>
                  <div className="bg-slate-50 p-3 rounded-md mb-4 dark:bg-slate-700">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                      Personal Details
                    </h1>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Name"
                      name="full_name"
                      type="text"
                      placeholder="Enter your full name"
                    />
                    <TextInput
                      label="Email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Phone"
                      name="phone"
                      placeholder="Enter your phone number"
                      type="tel"
                    />
                    <SelectInput
                      label="Gender"
                      name="gender"
                      options={['Male', 'Female', 'Others']}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <DatePickerInput
                      label="Date of Birth (18+)"
                      name="dob"
                      maxDate={exactly18YearsAgo}
                    />
                    <TextInput
                      label="Pan Number"
                      name="pan_number"
                      placeholder="Enter your pan number"
                      format="pan"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Aadhaar Number"
                      name="aadhaar_number"
                      placeholder="Enter your aadhaar number"
                      format="aadhaar"
                    />
                    {id && (
                      <SelectInput
                        label="Status"
                        name="status"
                        options={['Active', 'Inactive']}
                      />
                    )}
                  </div>
                  <div className="bg-slate-50 p-3 rounded-md mb-5 mt-4 dark:bg-slate-700">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                      Address Details
                    </h1>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Address"
                      name="address"
                      placeholder="Enter your address"
                      format="address"
                    />
                    <SelectInput
                      label="State"
                      name="state"
                      options={allStates}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <SelectInput label="City" name="city" options={cities} />
                    <TextInput
                      label="Pin Code"
                      name="pin_code"
                      type="number"
                      format="pin"
                      placeholder="Enter your pin code"
                    />
                  </div>
                  <div className="bg-slate-50 p-3 rounded-md mb-5 mt-4 dark:bg-slate-700">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                      Document Details
                    </h1>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <FileUploadInput
                      name="profilePic"
                      label="Upload Profile Picture"
                      docUrl={
                        userSingleData?.profile_logo
                          ? `${IMG_URL}/${userSingleData?.profile_logo}`
                          : ''
                      }
                    />
                    <FileUploadInput
                      name="panCard"
                      label="Upload Pan Card"
                      docUrl={
                        userSingleData?.identity_proof
                          ? `${IMG_URL}/${userSingleData?.identity_proof}`
                          : ''
                      }
                    />
                  </div>

                  <FileUploadInput
                    name="aadhaarCard"
                    label="Upload Aadhaar Card"
                    docUrl={
                      userSingleData?.address_proof
                        ? `${IMG_URL}/${userSingleData?.address_proof}`
                        : ''
                    }
                  />

                  {id ? (
                    <>
                      <div className="mb-5 flex flex-col sm:flex-row sm:justify-between gap-3">
                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                          <button
                            type="button"
                            className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                            onClick={() => navigate(-1)}
                          >
                            Cancel
                          </button>
                          <input
                            ref={submitButtonRef}
                            type="submit"
                            value="Save"
                            className="w-full sm:w-auto px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 cursor-pointer"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="mt-6">
                      <input
                        ref={submitButtonRef}
                        type="submit"
                        value="Create account"
                        className="w-full cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90"
                      />
                    </div>
                  )}
                </Form>
              );
            }}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default SubUserAddUpdate;
