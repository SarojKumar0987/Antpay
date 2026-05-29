import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import * as Yup from 'yup';
import { State, City } from 'country-state-city';
// import Stepper from '../../custom/Stepper';
import { Formik, Form } from 'formik';
import TextInput from '../../custom/TextInput';
import SelectInput from '../../custom/SelectInput';
import DatePickerInput from '../../custom/DatePickerInput';
import FileUploadInput from '../../custom/FileUploadInput';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import moment from 'moment';
import { authApi } from '../Authentication/api';
import siteConfig, { IMG_URL } from '../../util/siteConfig';
import Swal from 'sweetalert2';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearBizBuddyData,
  getBizBuddyByEx,
} from '../../store/slices/Admin/getBizBuddyByExecutive';
import Loader from '../../custom';
import Button from '../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import {
  clearAdminUserSingleByIdData,
  getAdminUserSingleById,
} from '../../store/slices/Admin/getAdminUserSingleById';
import {
  EmailRequest,
  PanRequest,
  PhoneRequest,
} from '../../store/slices/Admin/PhoneRequest';
import { deleteAdminBuddyUser } from '../../store/slices/Admin/deleteAdminBuddyUser';
import {
  getRoleTitle,
  maskAadhaar,
  maskEmail,
  maskPanNumber,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import { AiOutlineEye } from 'react-icons/ai';
import { FaEyeSlash } from 'react-icons/fa';

const UserMasterAddUpdate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);

  const { data: bizBuddyData } = useSelector(
    (state: RootState): { data: any } => state.bizBuddyByBBExecutive,
  );

  const {
    data: adminUserSingleData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getAdminUserSingleById);

  const [bizBuddyOptions, setBizBuddyOptions] = useState<string[]>([]);
  const [phoneRequestStatus, setPhoneRequestStatus] = useState(false);
  const [panRequestStatus, setPanRequestStatus] = useState(false);
  const [emailRequestStatus, setEmailRequestStatus] = useState(false);
  const [aadhaarRequestStatus, setAadhaarRequestStatus] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [showMaskedPhone, setShowMaskedPhone] = useState(true);
  const [showMaskedPan, setShowMaskedPan] = useState(true);
  const [showMaskedEmail, setShowMaskedEmail] = useState(true);
  const [showMaskedAadhaar, setShowMaskedAadhaar] = useState(true);
  const [requestType, setRequestType] = useState<
    'phone' | 'email' | 'pan' | 'aadhaar' | null
  >(null);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getBizBuddyByEx());

    return () => {
      dispatch(clearBizBuddyData());
    };
  }, [dispatch]);

  useEffect(() => {
    const userId = id;
    if (userId) {
      dispatch(getAdminUserSingleById(userId));
    }
    return () => {
      dispatch(clearAdminUserSingleByIdData());
    };
  }, [dispatch]);

  const initialValues = {
    full_name: adminUserSingleData?.full_name || '',
    email: adminUserSingleData
      ? roleTitle === 'Support Executive' || roleTitle === 'Accountant'
        ? emailRequestStatus
          ? adminUserSingleData?.email
          : maskEmail(adminUserSingleData?.email)
        : adminUserSingleData?.email
      : '',
    phone: adminUserSingleData
      ? roleTitle === 'Support Executive' || roleTitle === 'Accountant'
        ? phoneRequestStatus
          ? adminUserSingleData?.phone
          : maskPhoneNumber(adminUserSingleData?.phone)
        : adminUserSingleData?.phone
      : '',
    // maskedPhone: roleTitle === 'Admin' ? adminUserSingleData?.phone : maskPhoneNumber(adminUserSingleData?.phone) || '',
    gender: adminUserSingleData?.gender || '',
    dob: adminUserSingleData?.dob_or_incorporation || '',
    buddy_type: adminUserSingleData?.buddy_type || '',
    pan_number: adminUserSingleData?.pan_number
      ? roleTitle === 'Support Executive' || roleTitle === 'Accountant'
        ? panRequestStatus
          ? adminUserSingleData.pan_number
          : maskPanNumber(adminUserSingleData.pan_number)
        : adminUserSingleData.pan_number
      : '',
    gst_number: adminUserSingleData?.gst_details || '',
    aadhaar_number: adminUserSingleData?.aadhaar_number
      ? roleTitle === 'Support Executive' || roleTitle === 'Accountant'
        ? aadhaarRequestStatus
          ? adminUserSingleData?.aadhaar_number
          : maskAadhaar(adminUserSingleData?.aadhaar_number)
        : adminUserSingleData?.aadhaar_number
      : '',
    address: adminUserSingleData?.address_line || '',
    state: adminUserSingleData?.state || '',
    city: adminUserSingleData?.city || '',
    pin_code: adminUserSingleData?.pincode || '',
    executiveParent: '',
    executiveParentId: parseInt(adminUserSingleData?.parent_id) || '',
    profilePic: adminUserSingleData?.profile_logo || null,
    panCard: adminUserSingleData?.identity_proof || null,
    aadhaarCard: adminUserSingleData?.address_proof || null,
    parent_id: adminUserSingleData?.parent_id || '',
    is_verified: adminUserSingleData?.is_verified || true,
    ...(id && { status: adminUserSingleData?.status || '' }),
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
      .required('Email is required')
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Invalid email format',
      )
      .when([], {
        is: () => !!id,
        then: (schema) =>
          schema.test(
            'unmask-email',
            'Please unmask Email before update',
            (value) => {
              if (!value) return false;
              return !/[*xX]/.test(value);
            },
          ),
      }),
    phone: Yup.string()
      .required('Phone number is required')
      .test('phone-unmask-and-format', function (value) {
        const { createError, path } = this;

        // raw value as typed/shown (before any casting/transform)
        const raw = (this.originalValue ?? value ?? '').toString();

        // 1) In update mode, enforce unmask first
        if (id && /[xX*]/.test(raw)) {
          return createError({
            path,
            message: 'Please unmask Phone before update',
          });
        }

        // 2) Format validation on visible digits
        const digits = raw.replace(/\D/g, '');
        if (!/^\d+$/.test(digits)) {
          return createError({ path, message: 'Only digits allowed' });
        }
        if (digits.length !== 10) {
          return createError({
            path,
            message: 'Phone must be exactly 10 digits',
          });
        }

        return true;
      }),
    gender: Yup.string().required('Please select gender'),
    dob: Yup.date().required('Date is required'),
    buddy_type: Yup.string().required('Please select buddy type'),
    pan_number: Yup.string()
      .required('PAN number is required')
      .test('pan-unmask-and-format', function (value) {
        const { createError, path } = this;

        const raw = (this.originalValue ?? value ?? '').toString();

        // Skip validation if the value is empty/null/undefined
        if (!raw || raw.trim() === '' || raw === 'null' || raw === 'undefined') {
          return createError({
            path,
            message: 'PAN number is required',
          });
        }

        // 1) In update mode, enforce unmask first
        if (id && /[xX*]/.test(raw)) {
          return createError({
            path,
            message: 'Please unmask PAN before update',
          });
        }

        // 2) Format validation (uppercase pattern) - only if value exists
        const pan = raw.toUpperCase();
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
          return createError({
            path,
            message: 'Invalid PAN number format (Accepted: ABCDE1234F)',
          });
        }

        return true;
      }),
    gst_number: Yup.string().matches(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      'Invalid GST Number format(Accepted: 12ABCDE1234F1Z5)',
    ),
    aadhaar_number: Yup.string()
      .required('Aadhaar number is required')
      .test('aadhaar-unmask-and-format', function (value) {
        const { createError, path } = this;

        const raw = (this.originalValue ?? value ?? '').toString();

        // 1) In update mode, enforce unmask first
        if (id && /[xX*]/.test(raw)) {
          return createError({
            path,
            message: 'Please unmask Aadhaar before update',
          });
        }

        // 2) Format validation - must be 12 digits
        const digits = raw.replace(/\s/g, '');
        if (!/^\d{12}$/.test(digits)) {
          return createError({
            path,
            message: 'Aadhaar number must be exactly 12 digits',
          });
        }

        return true;
      }),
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

  dispatch(PhoneRequest());
  function getExecutiveId(input: string) {
    const match = input.match(/^(.*?)\s*\((\d+)\)$/);
    if (!match) return undefined;

    const name = match[1].trim().toLowerCase();
    const phone = match[2];

    const executive = bizBuddyData.find(
      (e: any) => e.full_name.toLowerCase() === name && e.phone === phone,
    );

    return executive?.id;
  }

  const handleRegister = async (val: any) => {
    try {
      const formData = new FormData();
      const userTypeValue: any =
        val.buddy_type === 'Buddy'
          ? 1
          : val.buddy_type === 'Bizbuddy'
            ? 2
            : val.buddy_type === 'Bizbuddy Executive'
              ? 3
              : '';

      formData.append('full_name', val.full_name);
      formData.append('phone', val.phone);
      formData.append('email', val.email);
      formData.append(
        'gender',
        val.gender === 'Male'
          ? 'male'
          : val.gender === 'Female'
            ? 'female'
            : 'other',
      );
      formData.append('aadhaar_number', val.aadhaar_number.replace(/\s/g, ''));
      formData.append('buddy_type', userTypeValue);
      formData.append(
        'dob_or_incorporation',
        moment(val.dob).format('MM/DD/YYYY'),
      );
      formData.append('pan_number', val.pan_number);
      formData.append('address_line', val.address);
      formData.append('state', val.state);
      formData.append('city', val.city);
      formData.append('pincode', val.pin_code);
      if (userTypeValue == 3)
        formData.append('parent_id', getExecutiveId(val?.executiveParent));
      id && formData.append('status', val.status);

      if (val.gst_number) formData.append('gst_details', val.gst_number);
      if (val.profilePic) formData.append('profile_logo', val.profilePic);
      if (val.panCard) formData.append('identity_proof', val.panCard);
      if (val.aadhaarCard) formData.append('address_proof', val.aadhaarCard);

      // Block update if number is still masked
      if (
        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
        val?.contactNo?.includes('x')
      ) {
        await Swal.fire({
          icon: 'warning',
          title: 'Unmask Required',
          text: 'Please unmask the phone number before updating.',
          showConfirmButton: true,
          timer: 1500,
        });
        return null; // stop here
      }

      let responseData;
      if (id) {
        formData.append('user_id', id);
        responseData = await authApi.post(
          `${siteConfig.UPDATE_USER_DETAILS}`,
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
          navigate(`/user-master/add-user/${id}`);
          dispatch(getAdminUserSingleById(id));
        } else {
          toast.error(responseData.data.message);
        }
      } else {
        responseData = await authApi.post(
          siteConfig.POST_USER_DETAILS,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          },
        );

        const newId = responseData?.data?.data?.id;
        if (newId) {
          navigate(`/user-master/add-user/${newId}`);
          dispatch(getAdminUserSingleById(newId));
        }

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
    } catch (error: any) {
      toast.error(error.response.data.message || 'Oops Something went wrong"');
    }
  };

  const handleDelete = async (userId: any) => {
    dispatch(deleteAdminBuddyUser(userId))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/user-master/listing');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const renderStatusSelect = () => (
    <SelectInput
      label="Status"
      name="status"
      options={['Active', 'Inactive']}
    />
  );

  return (
    <div>
      <Breadcrumb
        pageName={adminUserSingleData ? 'User Details' : 'Add User'}
      />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/user-master/listing')}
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

              useEffect(() => {
                if (
                  values.buddy_type === 'Bizbuddy Executive' &&
                  Array.isArray(bizBuddyData) &&
                  bizBuddyData.length > 0
                ) {
                  const options = bizBuddyData.map(
                    (item: any) => `${item.full_name} (${item.phone})`,
                  );
                  setBizBuddyOptions(options);

                  // Match executive from parent_id if executiveParent not already set
                  if (!values.executiveParent && values.parent_id) {
                    const matchedParent = bizBuddyData.find(
                      (item: any) =>
                        item.id.toString() === values.parent_id.toString(),
                    );

                    if (matchedParent) {
                      const displayName = `${matchedParent.full_name} (${matchedParent.phone})`;
                      setFieldValue('executiveParent', displayName);
                      setFieldValue('executiveParentId', matchedParent.id);
                    }
                  }
                }
              }, [
                values.buddy_type,
                values.executiveParent, // only run if not set yet
                values.parent_id,
                bizBuddyData,
                setFieldValue,
              ]);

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
                      readOnly={
                        adminUserSingleData?.email &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        !emailRequestStatus
                      }
                      icon={
                        id &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        (!emailRequestStatus ? (
                          <AiOutlineEye
                            size={20}
                            className="cursor-pointer"
                            onClick={() => {
                              setRequestType('email');
                              setShowReasonModal(true);
                            }}
                          />
                        ) : (
                          <AiOutlineEye
                            size={20}
                            className="text-gray-400 cursor-not-allowed"
                            onClick={() => setShowMaskedEmail(!showMaskedEmail)}
                          />
                        ))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Phone"
                      name="phone"
                      placeholder="Enter your phone number"
                      type="tel"
                      readOnly={
                        adminUserSingleData?.phone &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        !phoneRequestStatus
                      }
                      icon={
                        id &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        (!phoneRequestStatus ? (
                          <AiOutlineEye
                            size={20}
                            className="cursor-pointer"
                            onClick={() => {
                              setRequestType('phone');
                              setShowReasonModal(true);
                            }}
                          />
                        ) : (
                          <AiOutlineEye
                            size={20}
                            className="text-gray-400 cursor-not-allowed"
                            onClick={() => setShowMaskedPhone(!showMaskedPhone)}
                          />
                        ))
                      }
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
                      label="PAN Number"
                      name="pan_number"
                      placeholder="Enter your PAN number"
                      format='pan'
                      readOnly={
                        // Only make it readOnly if there's an existing PAN number AND user needs permission
                        adminUserSingleData?.pan_number &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        !panRequestStatus
                      }
                      icon={
                        id &&
                        adminUserSingleData?.pan_number && // Only show icon if PAN exists
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        (!panRequestStatus ? (
                          <AiOutlineEye
                            size={20}
                            className="cursor-pointer"
                            onClick={() => {
                              setShowReasonModal(true);
                              setRequestType('pan');
                            }}
                          />
                        ) : (
                          <AiOutlineEye
                            size={20}
                            className="text-gray-400 cursor-not-allowed"
                            onClick={() => setShowMaskedPan(!showMaskedPan)}
                          />
                        ))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <TextInput
                      label="Aadhaar Number"
                      name="aadhaar_number"
                      placeholder="Enter your aadhaar number"
                      format="aadhaar"
                      readOnly={
                        adminUserSingleData?.aadhaar_number &&
                        (roleTitle === 'Support Executive' || roleTitle === 'Accountant') &&
                        !aadhaarRequestStatus
                      }
                      icon={
                        id && (roleTitle === 'Support Executive' ||
                          roleTitle === 'Accountant') &&
                        (!aadhaarRequestStatus ? (
                          <AiOutlineEye
                            size={20}
                            className="cursor-pointer"
                            onClick={() => {
                              setShowReasonModal(true);
                              setRequestType('aadhaar');
                            }} // request approval
                          />
                        ) : (
                          <AiOutlineEye
                            size={20}
                            className="text-gray-400 cursor-not-allowed"
                            onClick={() => setShowMaskedAadhaar(!showMaskedAadhaar)}
                          />
                        ))
                      }
                    />
                    <TextInput
                      label="GST Number"
                      name="gst_number"
                      placeholder="Enter your gst number"
                      format="gst"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <SelectInput
                      label="User Type"
                      name="buddy_type"
                      options={['Buddy', 'Bizbuddy', 'Bizbuddy Executive']}
                    />
                    {values.buddy_type === 'Bizbuddy Executive' ? (
                      <SelectInput
                        label="Executive Parent"
                        name="executiveParent"
                        options={bizBuddyOptions}
                      />
                    ) : (
                      id && renderStatusSelect()
                    )}
                  </div>

                  {values.buddy_type === 'Bizbuddy Executive' && id && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                      {renderStatusSelect()}
                    </div>
                  )}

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
                        adminUserSingleData?.profile_logo
                          ? `${IMG_URL}/${adminUserSingleData?.profile_logo}`
                          : ''
                      }
                    />
                    <FileUploadInput
                      name="panCard"
                      label="Upload Pan Card"
                      docUrl={
                        adminUserSingleData?.identity_proof
                          ? `${IMG_URL}/${adminUserSingleData?.identity_proof}`
                          : ''
                      }
                    />
                  </div>

                  <FileUploadInput
                    name="aadhaarCard"
                    label="Upload Aadhaar Card"
                    docUrl={
                      adminUserSingleData?.address_proof
                        ? `${IMG_URL}/${adminUserSingleData?.address_proof}`
                        : ''
                    }
                  />

                  {id ? (
                    <>
                      <div className="mb-5 flex flex-col sm:flex-row sm:justify-between gap-3">
                        <button
                          type="button"
                          className="w-full sm:w-auto px-6 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
                          onClick={() => {
                            handleDelete(id);
                          }}
                        >
                          Delete
                        </button>

                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                          <button
                            type="button"
                            className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                            onClick={() => navigate('/user-master/listing')}
                          >
                            Cancel
                          </button>
                          <input
                            ref={submitButtonRef}
                            type="submit"
                            value="Update"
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
      {showReasonModal && requestType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Enter Reason to View{' '}
              {requestType === 'phone'
                ? 'Phone Number'
                : requestType === 'email'
                  ? 'Email Address'
                  : requestType === 'aadhaar'
                    ? 'Aadhaar Number'
                    : 'PAN Number'}
            </h2>

            <Formik
              initialValues={{ reason: '' }}
              validationSchema={Yup.object({
                reason: Yup.string()
                  .required('Reason is required')
                  .min(5, 'Reason must be at least 5 characters'),
              })}
              onSubmit={async (values, { setSubmitting }) => {
                console.log('Reason:', values.reason);
                const payload = {
                  reason: values.reason,
                  userDetails: {
                    user_id: adminUserSingleData?.id,
                    role_id: adminUserSingleData?.role_id,
                  },
                };

                try {
                  if (requestType === 'phone') {
                    await dispatch(PhoneRequest(payload));
                    setPhoneRequestStatus(true);
                  } else if (requestType === 'email') {
                    await dispatch(EmailRequest(payload));
                    setEmailRequestStatus(true);
                  } else if (requestType === 'pan') {
                    await dispatch(PanRequest(payload));
                    setPanRequestStatus(true);
                  } else if (requestType === 'aadhaar') {
                    // Add dispatch for Aadhaar request here once API is available
                    setAadhaarRequestStatus(true);
                  }
                } finally {
                  setShowReasonModal(false);
                  setRequestType(null);
                  setSubmitting(false);
                }
              }}
            >
              {() => (
                <Form>
                  <TextInput
                    label="Reason"
                    name="reason"
                    placeholder="Enter reason"
                    type="text"
                  />

                  <div className="flex justify-end mt-4 gap-2">
                    <button
                      type="button"
                      className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                      onClick={() => setShowReasonModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Submit
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMasterAddUpdate;
