import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import TextInput from '../../custom/TextInput';
import SelectInput from '../../custom/SelectInput';
import { State, City } from 'country-state-city';
import { useEffect, useRef, useState } from 'react';
import OtpVerification from '../Authentication/OtpVerification';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import siteConfig from '../../util/siteConfig';
import { authApi } from '../Authentication/api';
import toast from 'react-hot-toast';
import {
  clearLeadData,
  leadGetById,
} from '../../store/slices/leadGetByIdSlice';
import Loader from '../../custom';
import { deleteLead } from '../../store/slices/deleteLead';
import Button from '../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import CustomFieldManager, {
  CustomField,
} from '../../custom/CustomFieldManager';
import Swal from 'sweetalert2';
import { AiOutlineEye } from 'react-icons/ai';
import { FaEyeSlash } from 'react-icons/fa';
import {
  getRoleTitle,
  maskEmail,
  maskPanNumber,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import {
  EmailRequest,
  PanRequest,
  PhoneRequest,
} from '../../store/slices/Admin/PhoneRequest';

const allStates = State.getStatesOfCountry('IN').map((state) => state.name);

const ServicesEligibilityForm = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = useRef<HTMLInputElement | null>(null);

  const [popupForOtp, setPopupForOtp] = useState<boolean>(false);
  const [phoneNum, setPhoneNum] = useState<string>('');
  const [creditScoreRequied, setCreditScoreRequired] = useState<boolean>(false);
  const [otpVerifyError, setOtpVerifyError] = useState<string>('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [leadFields, setLeadFields] = useState<Record<string, string> | null>(
    null,
  );
  const [phoneRequestStatus, setPhoneRequestStatus] = useState(false);
  const [panRequestStatus, setPanRequestStatus] = useState(false);
  const [emailRequestStatus, setEmailRequestStatus] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [showMaskedPhone, setShowMaskedPhone] = useState(true);
  const [showMaskedPan, setShowMaskedPan] = useState(true);
  const [showMaskedEmail, setShowMaskedEmail] = useState(true);
  const [requestType, setRequestType] = useState<
    'phone' | 'email' | 'pan' | null
  >(null);

  const selectedService = location.state && location.state.data;

  const roleType = getRoleTitle();

  const handleRegister = async (val: any, showOtp: boolean) => {
    console.log('val:', val);
    const categoryId = getCategoryIdFromLabel(val?.category);
    const subCategoryId = getSubCategoryIdFromLabel(val?.subCategory);

    const payload: any = {
      ...(id ? { lead_id: id } : {}),
      phone: val?.contactNo,
      // maskedPhone: maskPhoneNumber(val?.contactNo) || '',
      product_category_id: categoryId,
      product_sub_category_id: subCategoryId,
      email: val?.email,
      name: val.clientName,
      pan_no: val?.panNo,
      company_name: val?.companyName || 'N/A',
      address: val?.address,
      pin_code: val?.pinCode,
      employment_status: val?.employmentType,
      monthly_income: Number(val?.monthlyIncome) || 0,
      city: val?.city,
      state: val?.state,
    };

    if (leadFields && Object.keys(leadFields).length > 0) {
      payload.lead_fields = {};

      Object.keys(leadFields).forEach((label) => {
        payload.lead_fields[label] = val[label] || '';
      });
    }

    setPhoneNum(val?.contactNo);

    try {
      // === CASE 1: CREATE NEW LEAD ===
      if (!id) {
        const response = await authApi.post(
          `${siteConfig.USER_LEAD_STORE}`,
          payload,
        );

        if (response.data.status) {
          // toast.success(response.data.message);

          if (creditScoreRequied) {
            setPopupForOtp(true); // Ask for OTP
          } else {
            navigate(`/services/apply/${response?.data?.data?.lead_id}`, {
              state: { data: selectedService },
            });
          }

          return response.data;
        } else {
          toast.error(response.data.message);
          return null;
        }
      }

      // === CASE 2: UPDATE EXISTING LEAD ===
      // Block update if number is still masked
      if (
        (roleType === 'Support Executive' || roleType === 'Accountant') &&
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
      const response = await authApi.post(
        `${siteConfig.USER_LEAD_UPDATE}`,
        payload,
      );
      if (response.data.status) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response?.data?.message || 'Lead updated successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        return response.data;
      } else {
        toast.error(response.data.message);
        return null;
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error?.response?.data?.message || 'Something went wrong');
      return null;
    }
  };

  const triggerSubmit = () => {
    if (submitButtonRef.current) {
      submitButtonRef.current.click();
    }
  };

  const {
    data: leadData,
    loading: leadLoading,
    error: leadError,
  } = useSelector((state: RootState) => state.leadGetByIdDetails);

  const { productCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );

  const { productSubCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productSubCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productSubCategories,
  );

  const productCategories = Array.isArray(productCategoriesDetails)
    ? productCategoriesDetails.map((item: any) => item.product_category)
    : [];

  // const productSubCategories = Array.isArray(productSubCategoriesDetails)
  //   ? productSubCategoriesDetails.map((item: any) => item.sub_category)
  //   : [];

  const getProductCategoryById = (id: any) => {
    const category = productCategoriesDetails?.find(
      (item: any) => item.id === id,
    );
    return category ? category.product_category : '';
  };

  const getProductSubCategoryById = (id: any) => {
    const category = productSubCategoriesDetails?.find(
      (item: any) => item.id === id,
    );
    return category ? category.sub_category : '';
  };

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  const getCategoryIdFromLabel = (label: any) => {
    const found = productCategoriesDetails?.find(
      (item: any) => item.product_category === label,
    );
    return found ? found.id : '';
  };

  const getSubCategoryIdFromLabel = (label: any) => {
    const found = productSubCategoriesDetails?.find(
      (item: any) => item.sub_category === label,
    );
    return found ? found.id : '';
  };

  const initialValues = {
    category:
      getProductCategoryById(
        leadData?.product_category_id || selectedService?.product_category_id,
      ) || '',
    subCategory:
      getProductSubCategoryById(
        leadData?.product_sub_category_id || selectedService?.id,
      ) || '',
    clientName: leadData?.name || '',
    email: leadData
      ? roleType === 'Support Executive' || roleType === 'Accountant'
        ? emailRequestStatus
          ? leadData?.email || ''
          : maskEmail(leadData?.email)
        : leadData?.email
      : '',
    // contactNo: leadData?.phone || '',
    contactNo: leadData
      ? roleType === 'Support Executive' || roleType === 'Accountant'
        ? phoneRequestStatus //if approved, show unmasked
          ? leadData?.phone
          : maskPhoneNumber(leadData?.phone) || ''
        : leadData?.phone
      : '',
    panNo: leadData
      ? roleType === 'Support Executive' || roleType === 'Accountant'
        ? panRequestStatus
          ? leadData?.pan_no || ''
          : maskPanNumber(leadData?.pan_no)
        : leadData?.pan_no
      : '',
    employmentType: leadData?.employment_status || '',
    companyName: leadData?.company_name || '',
    monthlyIncome: leadData?.monthly_income || '',
    address: leadData?.address || '',
    state: leadData?.state || '',
    city: leadData?.city || '',
    pinCode: leadData?.pin_code || '',
    ...(leadFields !== null
      ? Object.keys(leadFields).reduce((acc: any, field) => {
          acc[field] = leadData?.[field] || ''; // if values are also present at root
          return acc;
        }, {})
      : {}),
  };

  const validationSchema = Yup.object().shape({
    category: Yup.string().required('Category is required'),
    subCategory: Yup.string().required('Sub Category is required'),
    clientName: Yup.string().required('Client name is required'),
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
    contactNo: Yup.string()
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

    panNo: Yup.string()
      .required('PAN number is required')
      .test('pan-unmask-and-format', function (value) {
        const { createError, path } = this;

        const raw = (this.originalValue ?? value ?? '').toString();

        // 1) In update mode, enforce unmask first
        if (id && /[xX*]/.test(raw)) {
          return createError({
            path,
            message: 'Please unmask PAN before update',
          });
        }

        // 2) Format validation (uppercase pattern)
        const pan = raw.toUpperCase();
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
          return createError({
            path,
            message: 'Invalid PAN number format (Accepted: ABCDE1234F)',
          });
        }

        return true;
      }),
    employmentType: Yup.string().required('Employment Type is required'),
    companyName: Yup.string().when('employmentType', {
      is: (val: string) => val === 'Salaried',
      then: (schema) => schema.required('Company name is required'),
      otherwise: (schema) => schema.notRequired(),
    }),

    monthlyIncome: Yup.string().when('employmentType', {
      is: (val: string) => val === 'Salaried' || val === 'Self Employed',
      then: (schema) => schema.required('Monthly Income is required'),
      otherwise: (schema) => schema.notRequired(),
    }),
    address: Yup.string().required('Address is required'),
    state: Yup.string().required('State is required'),
    city: Yup.string().required('City is required'),
    pinCode: Yup.string()
      .matches(/^\d{6}$/, 'Pin code must be 6 digits')
      .required('Pin code is required'),
  });

  useEffect(() => {
    if (leadData?.lead_fields) {
      try {
        const formattedFields = Object.entries(leadData.lead_fields).map(
          ([label, type]) => ({
            label,
            typeOfField: type as string,
            name: label.toLowerCase().replace(/\s+/g, '_'),
          }),
        );
        setCustomFields(formattedFields);
      } catch (error) {
        console.error('Error parsing custom fields:', error);
      }
    }
  }, [leadData]);

  const verifyOtp = async (updatedOtp: any) => {
    const obj = {
      phone: phoneNum,
      otp: updatedOtp,
    };
    try {
      const responseData = await authApi.post(
        `${siteConfig.USER_LEAD_VERFIY}`,
        obj,
      );
      if (responseData.data.status) {
        // toast.success(responseData.data.message);
        navigate(
          `/services/eligibility-check/${responseData?.data?.data?.lead_id}`,
          {
            state: { data: selectedService },
          },
        );
      } else {
        toast.error(responseData.data.message);
      }
    } catch (error: any) {
      if (error?.response?.status === 401 || error?.response?.status === 400) {
        toast.error(error?.response?.data?.message);
        setOtpVerifyError(error?.response?.data?.message);
      } else {
        toast.error('Something went wrong. Please try again.');
        console.error(error);
      }
    }
  };

  const handleReSendOtp = async () => {
    triggerSubmit();
  };

  if (leadLoading) {
    <Loader />;
  }

  useEffect(() => {
    const leadId = id;
    if (leadId) {
      dispatch(leadGetById(leadId));
    }

    return () => {
      dispatch(clearLeadData());
    };
  }, [id]);

  const handleDelete = (id: any) => {
    dispatch(deleteLead(id))
      .unwrap()
      .then((message: any) => {
        // toast.success(message);
        navigate('/lead');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  return (
    <>
      {/* <Loader pleaseWait={true} /> */}
      <Breadcrumb pageName="Lead Entry" />
      <div className="flex justify-end">
        <Button
          name="Back To Services"
          icons={<IoArrowBack />}
          onClick={() => navigate('/lead/listing')}
        />
      </div>
      <Formik
        enableReinitialize={true}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          if (id) {
            // Edit Mode: Save directly, don't show OTP
            handleRegister(values, false);
          } else {
            // Create Mode: Check if credit score is required
            if (creditScoreRequied) {
              handleRegister(values, true); // show OTP popup
            } else {
              handleRegister(values, false); // directly submit
            }
          }
        }}
      >
        {({ values, setFieldValue }) => {
          const selectedCategoryWiseSubCategory = Array.isArray(
            productSubCategoriesDetails,
          )
            ? productSubCategoriesDetails.filter(
                (item: any) => item?.parent_category_name === values?.category,
              )
            : [];

          const productSubCategories = Array.isArray(
            selectedCategoryWiseSubCategory,
          )
            ? selectedCategoryWiseSubCategory.map(
                (item: any) => item.sub_category,
              )
            : [];

          useEffect(() => {
            // Reset subCategory if it doesn't match the new category
            const subCatExists = selectedCategoryWiseSubCategory.some(
              (item: any) => item.sub_category === values.subCategory,
            );
            if (!subCatExists && values.subCategory) {
              setFieldValue('subCategory', '');
            }
          }, [values.category]);

          useEffect(() => {
            const selectedSubCategory = selectedCategoryWiseSubCategory.find(
              (item: any) => item.sub_category === values.subCategory,
            );
            console.log('selected Sub Category', selectedSubCategory);
            if (selectedSubCategory) {
              setCreditScoreRequired(
                selectedSubCategory.credit_score_required === 'required',
              );
            } else {
              setCreditScoreRequired(false);
            }
          }, [values.subCategory]);

          useEffect(() => {
            if (values.category && values.subCategory) {
              const selectedCategoryWiseSubCategory = Array.isArray(
                productSubCategoriesDetails,
              )
                ? productSubCategoriesDetails.filter(
                    (item: any) =>
                      item?.parent_category_name === values?.category,
                  )
                : [];

              const selectedSubCategory = selectedCategoryWiseSubCategory.find(
                (item: any) => item.sub_category === values.subCategory,
              );

              if (selectedSubCategory) {
                setCreditScoreRequired(
                  selectedSubCategory.credit_score_required === 'required',
                );
                if (selectedSubCategory.lead_fields !== null) {
                  setLeadFields(selectedSubCategory.lead_fields);
                } else {
                  setLeadFields(null);
                }
              }
            }
          }, [values.category, values.subCategory]);

          const selectedState = State.getStatesOfCountry('IN').find(
            (item) => item.name === values.state,
          );
          const stateIsoCode = selectedState?.isoCode || '';
          const cities = City.getCitiesOfState('IN', stateIsoCode || '').map(
            (city) => city.name,
          );
          return (
            <Form>
              <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
                <div className="bg-slate-50 p-3 rounded-md mb-4 dark:bg-slate-700">
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Personal Details
                  </h1>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Category"
                    name="category"
                    options={productCategories}
                  />
                  <SelectInput
                    label="Sub Category"
                    name="subCategory"
                    options={productSubCategories}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <TextInput
                    label="Client Name"
                    name="clientName"
                    type="text"
                    placeholder="Enter client name"
                  />
                  <TextInput
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    readOnly={
                      roleType === 'Support Executive' ||
                      roleType === 'Accountant'
                    }
                    icon={
                      (roleType === 'Support Executive' ||
                        roleType === 'Accountant') &&
                      (!emailRequestStatus ? (
                        <AiOutlineEye
                          size={20}
                          className="cursor-pointer"
                          onClick={() => {
                            setRequestType('email');
                            setShowReasonModal(true);
                          }} // request approval
                        />
                      ) : (
                        <AiOutlineEye
                          size={20}
                          className="text-gray-400 cursor-not-allowed"
                          onClick={() => setShowMaskedEmail(!showMaskedEmail)} // toggle mask/unmask
                        />
                      ))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <TextInput
                    label="Phone"
                    name="contactNo"
                    placeholder="Enter your phone number"
                    type="tel"
                    readOnly={
                      roleType === 'Support Executive' ||
                      roleType === 'Accountant'
                    }
                    icon={
                      (roleType === 'Support Executive' ||
                        roleType === 'Accountant') &&
                      (!phoneRequestStatus ? (
                        // Show clickable button before approval
                        <AiOutlineEye
                          size={20}
                          className="cursor-pointer"
                          onClick={() => {
                            setShowReasonModal(true);
                            setRequestType('phone');
                          }}
                        />
                      ) : (
                        // After approval, show disabled eye
                        <AiOutlineEye
                          size={20}
                          className="text-gray-400 cursor-not-allowed"
                          onClick={() => setShowMaskedPhone(!showMaskedPhone)} // toggle mask/unmask
                        />
                      ))
                    }
                  />
                  <TextInput
                    label="PAN Number"
                    name="panNo"
                    placeholder="Enter your PAN number"
                    format='pan'
                    readOnly={
                      roleType === 'Support Executive' ||
                      roleType === 'Accountant'
                    }
                    icon={
                      (roleType === 'Support Executive' ||
                        roleType === 'Accountant') &&
                      (!panRequestStatus ? (
                        <AiOutlineEye
                          size={20}
                          className="cursor-pointer"
                          onClick={() => {
                            setShowReasonModal(true);
                            setRequestType('pan');
                          }} // request approval
                        />
                      ) : (
                        <AiOutlineEye
                          size={20}
                          className="text-gray-400 cursor-not-allowed"
                          onClick={() => setShowMaskedPan(!showMaskedPan)} // toggle mask/unmask
                        />
                      ))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Employment Type"
                    name="employmentType"
                    options={[
                      'Unemployed',
                      'Salaried',
                      'Self Employed',
                      'Student',
                      'House Wife',
                    ]}
                  />
                  {['Self Employed', 'Salaried'].includes(
                    values.employmentType,
                  ) && (
                    <TextInput
                      label="Company Name"
                      name="companyName"
                      type="text"
                      placeholder="Enter Company Name"
                    />
                  )}
                  {['Salaried', 'Self Employed'].includes(
                    values.employmentType,
                  ) && (
                    <TextInput
                      label="Monthly Income / Salary"
                      name="monthlyIncome"
                      type="number"
                      placeholder="Enter Monthly Income / Salary"
                      // disabled={['Unemployed'].includes(values.employmentType)}
                    />
                  )}
                </div>
                <div className="bg-slate-50 p-3 rounded-md mb-5 mt-4 dark:bg-slate-700">
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Address Details
                  </h1>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-6">
                  <TextInput
                    label="Address"
                    name="address"
                    placeholder="Enter client's Address"
                    format="address"
                  />
                  <SelectInput label="State" name="state" options={allStates} />
                  <SelectInput label="City" name="city" options={cities} />
                  <TextInput
                    label="Pin Code"
                    name="pinCode"
                    type="number"
                    format="pin"
                    placeholder="Enter client's Pin Code"
                  />
                </div>

                {leadFields && (
                  <>
                    <div className="bg-slate-50 p-3 rounded-md mb-5 mt-4 dark:bg-slate-700">
                      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Additional Details
                      </h1>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                      {Object.entries(leadFields).map(
                        ([fieldName, fieldType]) => (
                          <TextInput
                            key={fieldName}
                            label={fieldName}
                            name={fieldName}
                            type={fieldType === 'number' ? 'number' : 'text'}
                            placeholder={`Enter ${fieldName}`}
                          />
                        ),
                      )}
                    </div>
                  </>
                )}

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
                          onClick={() => navigate('/lead/listing')}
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
                ) : creditScoreRequied ? (
                  <>
                    <div className="mb-5 mt-4">
                      <input
                        ref={submitButtonRef}
                        type="submit"
                        value="Send OTP"
                        className="w-full cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90"
                      />
                    </div>
                  </>
                ) : (
                  <div className="mb-5 mt-4">
                    <input
                      ref={submitButtonRef}
                      type="submit"
                      value="Submit"
                      className="w-full cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90"
                    />
                  </div>
                )}
              </section>
            </Form>
          );
        }}
      </Formik>

      {/* popupForOtp */}

      {popupForOtp && (
        <OtpVerification
          initialTimer={60}
          loginType={1}
          verificationData={phoneNum}
          onSuccess={(updatedOtp) => {
            verifyOtp(updatedOtp);
          }}
          onFailure={() => {
            // Handle failure case (e.g., show error message)
          }}
          handleReSend={() => handleReSendOtp()}
          wrongOtpValue={otpVerifyError}
          closeModal={() => setPopupForOtp(false)}
        />
      )}
      {showReasonModal && requestType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Enter Reason to View{' '}
              {requestType === 'phone'
                ? 'Phone Number'
                : requestType === 'email'
                ? 'Email Address'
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
                  userDetails: { lead_id: leadData?.id },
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
    </>
  );
};

export default ServicesEligibilityForm;
