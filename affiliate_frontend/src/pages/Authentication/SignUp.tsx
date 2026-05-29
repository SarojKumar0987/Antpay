import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import TextInput from '../../custom/TextInput';
import SelectInput from '../../custom/SelectInput';
import DatePickerInput from '../../custom/DatePickerInput';
import FileUploadInput from '../../custom/FileUploadInput';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import siteConfig, {
  REFRESH_TOKEN,
  USER_TOKEN,
  USER_TYPE,
} from '../../util/siteConfig';
import AntWorksLogo from '../../Assets/AntWorksLogo/ant-works-logo.png';
import { State, City } from 'country-state-city';
import Stepper from '../../custom/Stepper';
import { useState } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import { FaBackward } from 'react-icons/fa6';
import { TbPlayerTrackNextFilled } from 'react-icons/tb';
import { publicApi } from './api';
import Swal from 'sweetalert2';
import { getUserDetails } from '../../store/slices/getUserDetails';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/storeRout';
import { getAdminDetails } from '../../store/slices/Admin/getAdminDetails';

const initialValues = {
  full_name: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  buddy_type: '',
  pan_number: '',
  gst_number: '',
  aadhaar_number: '',
  address: '',
  state: '',
  city: '',
  pin_code: '',
  profilePic: null,
  panCard: null,
  aadhaarCard: null,
  termsAccepted: true,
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
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string()
    .matches(/^[6-9]\d{9}$/, 'Invalid mobile number')
    .min(10, 'Phone must be 10 digits')
    .required('Phone number is required'),
  gender: Yup.string().required('Please select gender'),
  dob: Yup.date().required('Date is required'),
  buddy_type: Yup.string().required('Please select buddy type'),
  pan_number: Yup.string()
    .required('PAN number is required')
    .matches(
      /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      'Invalid PAN number format( Accepted: ABCDE1234F)',
    ),
  gst_number: Yup.string().matches(
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    'Invalid GST Number format(Accepted: 12ABCDE1234F1Z5)',
  ),
  // .required("GST number is required"),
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
    .min(10, 'Address must be at least 10 characters'),
  state: Yup.string().required('State is required'),
  city: Yup.string().required('City is required'),
  pin_code: Yup.string()
    .matches(/^\d{6}$/, 'Pin code must be 6 digits')
    .required('Pin code is required'),
  profilePic: fileValidation,
  panCard: fileValidation,
  aadhaarCard: fileValidation,
});

export default function SignUp() {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const phone = location.state?.phone || '';

  const getDetails = async (role: 2 | 1) => {
    return role === 2
      ? dispatch(getAdminDetails())
      : dispatch(getUserDetails());
  };

  const handleRegister = async (val: any) => {
    if (!val.termsAccepted) {
    Swal.fire({
      icon: "warning",
      title: "Terms & Conditions Required",
      text: "You must accept the Terms & Conditions before submitting.",
    });
    return; // prevent actual submit
  }
    const formData = new FormData();
    const userTypeValue: any =
      val.buddy_type === 'Buddy' ? 1 : val.buddy_type === 'Bizbuddy' ? 2 : '';

    formData.append('full_name', val.full_name);
    formData.append('phone', val.phone);
    formData.append('email', val.email);
    formData.append('gender', val.gender);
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

    if (val.gst_number) formData.append('gst_details', val.gst_number);
    if (val.profilePic) formData.append('profile_logo', val.profilePic);
    if (val.panCard) formData.append('identity_proof', val.panCard);
    if (val.aadhaarCard) formData.append('address_proof', val.aadhaarCard);

    try {
      const responseData = await publicApi.post(siteConfig.REGISTER, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (responseData.data.status) {
        localStorage.setItem(USER_TOKEN, responseData.data.data.access_token);
        localStorage.setItem(
          REFRESH_TOKEN,
          responseData.data.data.refresh_token,
        );
        localStorage.setItem(USER_TYPE, responseData.data.data.user_type);
        await getDetails(responseData.data.data.user_type);
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: responseData.data.message,
          showConfirmButton: true,
          timer: 1500,
        });
        return navigate('/services');
      } else {
        toast.error(responseData.data.message || 'Oops Something went wrong"');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      if (error?.status === 422) {
        toast.error(
          error?.response?.data?.message ||
            'Validation failed. Please check your input.',
        );
      }
    }
  };

  const handleNext = async (
    validateForm: any,
    setTouched: any,
    currentFields: any,
  ) => {
    const errors = await validateForm();
    const touchedFields = currentFields.reduce((acc: any, field: any) => {
      acc[field] = true;
      return acc;
    }, {});
    setTouched(touchedFields);
    const stepHasErrors = currentFields.some((field: any) =>
      errors.hasOwnProperty(field),
    );

    if (!stepHasErrors) {
      setCurrentStep((prev) => prev + 1);
    } else {
      toast.error('Please fill all required fields correctly.');
    }
  };

  const today = new Date();
  const exactly18YearsAgo = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  return (
    <div className="rounded-sm border border-stroke bg-white shadow-default">
      <div className="flex flex-wrap items-center">
        <div className="w-full">
          <div className="w-full p-4 sm:p-12.5 xl:p-17.5">
            <div className="flex justify-center mb-2">
              <img
                className="w-8 h-8 sm:w-12 sm:h-12"
                src={AntWorksLogo}
                alt="Antworks Logo"
              />
              <h2 className="mb-9 text-2xl font-bold text-black sm:text-title-xl2 uppercase flex gap-1">
                <span className="text-[#304255]">Sign</span>
                <span className="text-[#DC3545]">Up</span>
              </h2>
            </div>

            <div className="mb-4 mt-4">
              <Stepper currentStep={currentStep} />
            </div>

            <Formik
              initialValues={{ ...initialValues, phone }}
              validationSchema={validationSchema}
              onSubmit={handleRegister}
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
                  <Form>
                    {currentStep === 1 && (
                      <div>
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
                            disabled={true}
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
                          <SelectInput
                            label="Buddy Type"
                            name="buddy_type"
                            options={['Buddy', 'Bizbuddy']}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                          <TextInput
                            label="Pan Number"
                            name="pan_number"
                            placeholder="Enter your PAN number"
                            format="pan"
                          />
                          <TextInput
                            label="GST Number"
                            name="gst_number"
                            placeholder="Enter your GST number"
                            format="gst"
                          />
                        </div>
                        <TextInput
                          label="Aadhaar Number"
                          name="aadhaar_number"
                          placeholder="Enter your Aadhaar number"
                          format="aadhaar"
                        />

                        <div className="mt-6">
                          <button
                            type="button"
                            onClick={() =>
                              handleNext(validateForm, setTouched, [
                                'full_name',
                                'email',
                                'phone',
                                'gender',
                                'dob',
                                'buddy_type',
                                'pan_number',
                                'gst_number',
                                'aadhaar_number',
                              ])
                            }
                            className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-6 font-medium border border-primary text-primary hover:bg-primary hover:text-white"
                          >
                            Next <TbPlayerTrackNextFilled />
                          </button>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div>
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
                          <SelectInput
                            label="City"
                            name="city"
                            options={cities}
                          />
                          <TextInput
                            label="Pin Code"
                            name="pin_code"
                            type="number"
                            placeholder="Enter your pin code"
                          />
                        </div>

                        <div className="flex justify-between mt-6">
                          <button
                            type="button"
                            onClick={() => setCurrentStep(1)}
                            className="inline-flex items-center gap-2 border border-primary text-primary px-6 py-3 hover:bg-primary hover:text-white"
                          >
                            <FaBackward /> Back
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleNext(validateForm, setTouched, [
                                'address',
                                'state',
                                'city',
                                'pin_code',
                              ])
                            }
                            className="inline-flex items-center gap-2 border border-primary text-primary px-6 py-3 hover:bg-primary hover:text-white"
                          >
                            Next <TbPlayerTrackNextFilled />
                          </button>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                          <FileUploadInput
                            name="profilePic"
                            label="Upload Profile Picture"
                          />
                          <FileUploadInput
                            name="panCard"
                            label="Upload Pan Card"
                          />
                        </div>

                        <FileUploadInput
                          name="aadhaarCard"
                          label="Upload Aadhaar Card"
                        />

                        <div className="flex items-center mt-4">
                          <Field
                            type="checkbox"
                            name="termsAccepted"
                            className="mr-2 h-4 w-4 cursor-pointer"
                          />
                          <label htmlFor="termsAccepted" className="text-sm">
                            I agree to the{' '}
                            <Link to="/affiliate-index/terms-and-conditions" className="text-primary">
                              Terms & Conditions
                            </Link>
                          </label>
                        </div>

                        <div className="mt-6">
                          <input
                            type="submit"
                            value="Create account"
                            className="w-full cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90"
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-6 text-center">
                      <p>
                        Already have an account?{' '}
                        <Link to="/auth/signin" className="text-primary">
                          Sign in
                        </Link>
                      </p>
                    </div>
                  </Form>
                );
              }}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
}
