import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik, Form } from 'formik';
import { AppDispatch, RootState } from '../../../store/storeRout';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import TextInput from '../../../custom/TextInput';
import SelectInput from '../../../custom/SelectInput';
import DatePickerInput from '../../../custom/DatePickerInput';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { authApi } from '../../Authentication/api';
import siteConfig from '../../../util/siteConfig';
import Loader from '../../../custom';
import {
  clearOrgUserByIdData,
  getOrgUserById,
} from '../../../store/slices/Admin/getOrgUserById';
import Button from '../../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import { deleteOrgUser } from '../../../store/slices/Admin/deleteOrgUser';

const departmentDesignations: Record<string, string[]> = {
  Accounts: ['Accountant'],
  Support: ['Support Executive'],
};

const OrgUserAddUpdate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);

  const [designationOptions, setDesignationOptions] = React.useState<string[]>(
    [],
  );

  const {
    data: orgUserData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getOrgUserById);

  useEffect(() => {
    const orgUserId = id;
    if (orgUserId) {
      dispatch(getOrgUserById(orgUserId));
    }
    return () => {
      dispatch(clearOrgUserByIdData());
    };
  }, [dispatch]);
  console.log("error", error);

  const initialValues = {
    full_name: orgUserData ? orgUserData.full_name : '',
    email: orgUserData ? orgUserData.email : '',
    phone: orgUserData ? orgUserData.phone : '',
    gender: orgUserData ? orgUserData.gender : '',
    date_of_joining: orgUserData ? orgUserData.date_of_joining : '',
    employee_id: orgUserData ? orgUserData.employee_id : '',
    department: orgUserData ? orgUserData.department : '',
    designation: orgUserData ? orgUserData.designation : '',
    role: null,
    state: '',
    city: '',
    is_verified: true,
  };

  const validationSchema = Yup.object().shape({
    full_name: Yup.string().required('Full name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phone: Yup.string()
      .matches(/^[0-9]+$/, 'Only digits allowed')
      .min(10, 'Phone must be 10 digits')
      .required('Phone number is required'),
    gender: Yup.string().required('Please select gender'),
    date_of_joining: Yup.date().required('Date of Joining is required'),
    employee_id: Yup.string().required('Employee ID is required'),
    department: Yup.string().required('Department is required'),
    designation: Yup.string().required('Designation is required'),
  });

  if (loading) {
    return <Loader />;
  }

  const handleRegister = async (val: any) => {
    try {
      const formData = new FormData();
      const userRole: any =
        val.designation === 'Accountant'
          ? '3'
          : val.designation === 'Support Executive'
          ? '2'
          : '';

      formData.append('full_name', val.full_name);
      formData.append('phone', val.phone);
      formData.append('email', val.email);
      formData.append('gender', val.gender);
      formData.append('aadhaar_number', val.aadhaar_number);
      formData.append('date_of_joining', val.date_of_joining);
      formData.append('employee_id', val.employee_id);
      formData.append('department', val.department);
      formData.append('designation', val.designation);
      formData.append('role', userRole);

      let responseData;
      if (id) {
        responseData = await authApi.post(
          `${siteConfig.UPDATE_ADMIN_ORG_USER}/${id}`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          },
        );
        navigate(`/org-master/add-user/${id}`);
        if (responseData.status === 200 || responseData.status === 201) {
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: responseData.data.message || 'User Updated Successfully',
            showConfirmButton: true,
            timer: 1500,
          });
        } else {
          toast.error(responseData.data.message);
        }
      } else {
        responseData = await authApi.post(
          siteConfig.POST_ADMIN_STORE,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          },
        );

        const newId = responseData?.data?.data?.admin_id;
        if (newId) {
          navigate(`/org-master/add-user/${newId}`);
          dispatch(getOrgUserById(newId));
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
    } catch (error:any) {
      console.log("failed to create org user", error);
      if(error.status === 422){
        toast.error(error?.response?.data?.message);
      }
    }
  };

  const handleDelete = (id: any) => {
    dispatch(deleteOrgUser(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/user-master/org-master-listing');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  return (
    <div>
      <Breadcrumb
        pageName={
          orgUserData ? 'Organization User Details' : 'Add Organization User'
        }
      />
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
          >
            {({ values, setFieldValue }) => {
              useEffect(() => {
                const selectedDept = values.department;
                if (selectedDept) {
                  const newOptions = departmentDesignations[selectedDept] || [];
                  setDesignationOptions(newOptions);

                  // Reset designation if it doesn't match current department
                  if (!newOptions.includes(values.designation)) {
                    setFieldValue('designation', '');
                  }
                }
              }, [values.department]);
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
                      label="Date of Joining"
                      name="date_of_joining"
                    />
                    <TextInput
                      label="Employee ID"
                      name="employee_id"
                      placeholder="Enter Employee ID"
                      format="alphanumeric"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                    <SelectInput
                      label="Department"
                      name="department"
                      options={Object.keys(departmentDesignations)}
                    />
                    <SelectInput
                      label="Designation"
                      name="designation"
                      options={designationOptions}
                    />
                  </div>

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
                            onClick={() => navigate(-1)}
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
    </div>
  );
};

export default OrgUserAddUpdate;
