import React, { useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import TextInput from '../../../custom/TextInput';
import SelectInput from '../../../custom/SelectInput';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../../store/slices/Admin/getProductCategories';
import { authApi } from '../../Authentication/api';
import siteConfig, { IMG_URL } from '../../../util/siteConfig';
import Swal from 'sweetalert2';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import FileUploadInput from '../../../custom/FileUploadInput';
import {
  clearSubCategoryData,
  getSubCategoryById,
} from '../../../store/slices/Admin/getSubCategoryById';
import Button from '../../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import Loader from '../../../custom';
import { deleteProductSubCategory } from '../../../store/slices/Admin/deleteProductSubCat';
import CustomFieldManager, {
  CustomField,
} from '../../../custom/CustomFieldManager';
import { getRoleTitle } from '../../../util/commonUtilityFunction';

const AddSubCategory: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  const { productCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );

  const {
    data: subCategoryData,
    loading,
    error,
  } = useSelector((state: RootState) => state.productSubCategoriesById);

  // const dataToUpdate = location.state?.data;

  const roleTitle = getRoleTitle();

  useEffect(() => {
    const subCategoryId = id;
    if (subCategoryId) {
      dispatch(getSubCategoryById(subCategoryId));
    }
    return () => {
      dispatch(clearSubCategoryData());
    };
  }, [dispatch]);

  const [isEditing, setIsEditing] = React.useState(!id); // Edit mode by default if no id

  const initialValues = {
    productCategoryId: subCategoryData ? subCategoryData.id : null,
    productCategory: subCategoryData
      ? subCategoryData.parent_category_name
      : '',
    productCategoryCode: subCategoryData
      ? subCategoryData.parent_category_code
      : '',
    productSubCategory: subCategoryData ? subCategoryData.sub_category : '',
    subCategoryCode: subCategoryData ? subCategoryData.sub_category_code : '',
    creditScoreRequirement: subCategoryData
      ? subCategoryData.credit_score_required === 'required'
        ? 'Required'
        : 'Not Required'
      : '',
    childProductExist: subCategoryData ? subCategoryData.has_child_product : '',
    status: subCategoryData ? subCategoryData.status : '',
    logo: subCategoryData ? subCategoryData.logo : null,
  };

  useEffect(() => {
    if (subCategoryData?.lead_fields) {
      try {
        const formattedFields = Object.entries(subCategoryData.lead_fields).map(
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
  }, [subCategoryData]);

  const FILE_SIZE = 50 * 1024; // 50 KB
  const SUPPORTED_FORMATS = ['image/png', 'image/svg'];

  const fileValidation = Yup.mixed()
    .required('Please upload logo before submit')
    .test('fileRequired', 'Please upload logo before submit', (value: any) => {
      if (!value) return false;
      return true;
    })
    .test('fileSize', 'File too large', (value: any) => {
      if (value && typeof value === 'object' && value.size) {
        return value.size <= FILE_SIZE;
      }
      return true; // allow string (URL) or null
    })
    .test('fileFormat', 'Unsupported Format', (value: any) => {
      if (value && typeof value === 'object' && value.type) {
        return SUPPORTED_FORMATS.includes(value.type);
      }
      return true; // allow string (URL) or null
    });

  const validationSchema = Yup.object().shape({
    productCategory: Yup.string().required(' Product Category is required'),
    productCategoryCode: Yup.string().required(
      ' Product Category Code is required',
    ),
    productSubCategory: Yup.string().required(
      'Product Sub Category is required',
    ),
    subCategoryCode: Yup.string().required('Sub Category Code is required'),
    creditScoreRequirement: Yup.string().required(
      'Credit Score Requirement is required',
    ),
    childProductExist: Yup.string().required('Child Product Exist is required'),
    status: Yup.string().required('Status is required'),
    logo: !isEditing
      ? fileValidation
      : Yup.mixed().required('Please upload logo before submit'),
  });

  const productCategories = Array.isArray(productCategoriesDetails)
    ? productCategoriesDetails.map((item: any) => item.product_category)
    : [];

  if (initialValues.productCategory && productCategoriesDetails) {
    const selectedCategory = productCategoriesDetails.find(
      (item: any) => item.product_category === initialValues.productCategory,
    );
    if (selectedCategory) {
      initialValues.productCategoryCode =
        selectedCategory.product_category_code;
    }
  }

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
    };
  }, [dispatch]);

  // submit form logic
  const handleSubmit = async (values: any) => {
    const formData = new FormData();

    formData.append('product_category_id', values.productCategoryId || '');
    formData.append('sub_category', values.productSubCategory || '');
    formData.append('sub_category_code', values.subCategoryCode || '');
    formData.append(
      'credit_score_required',
      values.creditScoreRequirement === 'Required'
        ? 'required'
        : 'not_required',
    );
    formData.append(
      'has_child_product',
      values.childProductExist === 'Exist' ? 'yes' : 'no',
    );
    formData.append('status', values.status);

    if (values.logo && typeof values.logo === 'object') {
      formData.append('logo', values.logo);
    }

    if (customFields && customFields.length > 0) {
      customFields.forEach(({ label, typeOfField }) => {
        if (label && typeOfField) {
          formData.append(`lead_fields[${label}]`, typeOfField);
        }
      });
    }

    try {
      let response;
      if (!subCategoryData) {
        response = await authApi.post(
          `${siteConfig.CREATE_PRODUCT_SUB_CATEGORIES}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
        const newId = response?.data?.data?.id;
        if (newId) {
          // dispatch(getSubCategoryById(newId));
          // navigate(`/service-master/sub-category/${newId}`);
          navigate(`/service-master/sub-category-list`, { state: { newId } });
        }
        setIsEditing(false);
      } else {
        response = await authApi.post(
          // use POST for multipart update if your backend expects it
          `${siteConfig.UPDATE_PRODUCT_SUB_CATEGORIES}/${subCategoryData.id}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
        dispatch(getSubCategoryById(subCategoryData.id));
        navigate(`/service-master/sub-category/${subCategoryData.id}`);
      }
      setIsEditing(false);
      if (response.status === 200 || response.status === 201) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response.data.message,
          showConfirmButton: true,
          timer: 1500,
        });
      }
    } catch (error: any) {
      if (error.response?.status === 422) {
        toast.error(error?.response?.data?.error || 'Validation error!');
      } else if (error.status === 500) {
        toast.error(error?.response?.statusText || 'Network Error!');
      }
      console.error('Error submitting form:', error);
    }
  };

  //Delete function for sub category
  const handleDelete = async (id: any) => {
    dispatch(deleteProductSubCategory(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/service-master/sub-category-list');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb
        pageName={
          subCategoryData
            ? 'Product Sub Category Details'
            : 'Add Product Sub Category'
        }
      />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/service-master/sub-category-list')}
        />
      </div>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleSubmit(values);
        }}
        enableReinitialize
      >
        {({ values, setFieldValue }) => {
          useEffect(() => {
            const selectedCategory = Array.isArray(productCategoriesDetails)
              ? productCategoriesDetails.find(
                  (item: any) =>
                    item.product_category === values.productCategory,
                )
              : null;

            if (selectedCategory) {
              setFieldValue(
                'productCategoryCode',
                selectedCategory.product_category_code,
              );
              setFieldValue('productCategoryId', selectedCategory.id);
            }
          }, [values.productCategory, productCategoriesDetails, setFieldValue]);
          return (
            <Form>
              <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Product Category"
                    name="productCategory"
                    options={productCategories}
                  />
                  <TextInput
                    label="Product Category Code"
                    name="productCategoryCode"
                    placeholder="Category Code will Auto filed"
                    format="alphanumeric"
                    readOnly
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <TextInput
                    label="Product Sub Category"
                    name="productSubCategory"
                    type="text"
                    placeholder="Enter Product Sub Category"
                  />
                  <TextInput
                    label="Sub Category Code"
                    name="subCategoryCode"
                    placeholder="Enter Sub Category Code"
                    format="custom"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Credit Score Requirement"
                    name="creditScoreRequirement"
                    options={['Required', 'Not Required']}
                  />
                  <SelectInput
                    label="Child Product Exist"
                    name="childProductExist"
                    options={['Exist', 'Not Exist']}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Status"
                    name="status"
                    options={['active', 'inactive']}
                  />
                </div>

                <div className="grid gap-3 sm:gap-6 grid-center">
                  <FileUploadInput label="Upload Logo" name="logo" />
                  {subCategoryData && (
                    <div className="h-14 w-30 overflow-hidden object-cover shadow-lg border-2 border-whiter">
                      <img
                        src={
                          typeof values.logo
                            ? `${IMG_URL}/${values.logo}` // existing logo
                            : ''
                        }
                        alt="Admin"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
                <>
                  <CustomFieldManager
                    customFields={customFields}
                    setCustomFields={setCustomFields}
                  />
                </>
                {roleTitle !== 'Accountant' && (
                  <>
                    {id ? (
                      <>
                        <div className="mt-6 mb-5 flex flex-col sm:flex-row sm:justify-between gap-3">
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
                              onClick={() =>
                                navigate('/service-master/sub-category-list')
                              }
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
                      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                        <input
                          ref={submitButtonRef}
                          type="submit"
                          value="Save"
                          className="w-full sm:w-auto px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 cursor-pointer"
                        />
                        <button
                          type="reset"
                          className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                        >
                          Reset
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            </Form>
          );
        }}
      </Formik>
    </>
  );
};

export default AddSubCategory;
