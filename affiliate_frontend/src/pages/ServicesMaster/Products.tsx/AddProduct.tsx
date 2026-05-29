import React, { useEffect } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import SelectInput from '../../../custom/SelectInput';
import TextInput from '../../../custom/TextInput';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../../store/slices/Admin/getProductSubCategories';
import siteConfig, { IMG_URL } from '../../../util/siteConfig';
import { authApi } from '../../Authentication/api';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../../store/slices/Admin/getProductCategories';
import FileUploadInput from '../../../custom/FileUploadInput';
import Loader from '../../../custom';
import {
  clearProductData,
  getProductById,
} from '../../../store/slices/Admin/getProductById';
import Button from '../../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import { deleteProduct } from '../../../store/slices/Admin/deleteProduct';
import CustomFieldManager from '../../../custom/CustomFieldManager';
import { getRoleTitle } from '../../../util/commonUtilityFunction';

const AddProduct: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);

  const [customFields, setCustomFields] = React.useState<
    { label: string; typeOfField: string; name: string }[]
  >([]);
  const [newFieldLabel, setNewFieldLabel] = React.useState('');
  const [typeOfField, setTypeOfField] = React.useState('');
  const [editIndex, setEditIndex] = React.useState(null);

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

  const {
    data: productData,
    loading,
    error,
  } = useSelector((state: RootState) => state.productDetailsById);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    const productId = id;
    if (productId) {
      dispatch(getProductById(productId));
    }
    return () => {
      dispatch(clearProductData());
    };
  }, [dispatch, id]);

  const initialValues = {
    productCategory: productData ? productData.category.product_category : '',
    productSubCategory: productData
      ? productData.sub_category.sub_category
      : '',
    productCategoryId: productData ? productData.product_category_id : null,
    productSubCategoryId: productData
      ? productData.product_sub_category_id
      : null,
    productName: productData ? productData.product_name : '',
    productCode: productData ? productData.category_code : '',
    applicationFormat: productData
      ? productData.application_format === 'url'
        ? 'Link'
        : 'Form'
      : 'Link',
    publishedStatus: productData
      ? productData.status === 'active'
        ? 'Active'
        : 'Inactive'
      : 'Inactive',
    logo: productData ? productData.product_logo : null,
  };

  useEffect(() => {
    if (productData?.custom_fields) {
      try {
        const parsedFields = JSON.parse(productData.custom_fields);
        const formattedFields = Object.entries(parsedFields).map(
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
  }, [productData]);

  const FILE_SIZE = 50 * 1024; // 50 KB
  const SUPPORTED_FORMATS = ['image/png', 'image/svg'];

  const fileValidation = Yup.mixed()
    .required('File is required')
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
    productSubCategory: Yup.string().required(
      'Product Sub Category is required',
    ),
    productName: Yup.string().required('Product Name is required'),
    productCode: Yup.string().required('Product Code is required'),
    applicationFormat: Yup.string().required('Application Format is required'),
    publishedStatus: Yup.string().required('Published Status is required'),
    logo: !id ? fileValidation : Yup.mixed(),
  });

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  //Delete Product Function
  const handleDelete = async (id: any) => {
    dispatch(deleteProduct(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/service-master/product-list');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  if (loading) {
    return <Loader />;
  }

  //Getting product Categories from redux store
  const productCategories = Array.isArray(productCategoriesDetails)
    ? productCategoriesDetails.map((item: any) => item.product_category)
    : [];

  const handleSubmit = async (values: any) => {
    const formData = new FormData();

    formData.append('product_category_id', values.productCategoryId || '');
    formData.append(
      'product_sub_category_id',
      values.productSubCategoryId || '',
    );
    formData.append('category_code', values.productCode);
    formData.append('product_name', values.productName);
    formData.append(
      'application_format',
      values.applicationFormat === 'Link' ? 'url' : 'form',
    );
    formData.append(
      'status',
      values.publishedStatus === 'Active' ? 'active' : 'inactive',
    );

    if (values.logo && typeof values.logo === 'object') {
      formData.append('product_logo', values.logo);
    }

    if (values.applicationFormat === 'Link') {
      formData.append('custom_fields[url]', '');
      formData.append('custom_fields[username]', '');
      formData.append('custom_fields[password]', '');
    } else {
      customFields.forEach(({ label, typeOfField }) => {
        if (label && typeOfField) {
          formData.append(`custom_fields[${label}]`, typeOfField);
        }
      });
    }
    try {
      let response;
      if (productData) {
        response = await authApi.post(
          `${siteConfig.UPDATE_PRODUCT_DETAILS}/${productData.id}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
        dispatch(getProductById(productData.id));
        navigate(`/service-master/product/${productData.id}`);
      } else {
        response = await authApi.post(
          `${siteConfig.CREATE_PRODUCT_DETAILS}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
        const newId = response?.data?.data?.id;
        if (newId) {
          // dispatch(getProductById(newId));
          // navigate(`/service-master/product/${newId}`);
          navigate(`/service-master/product-list`, { state: { newId } });
        }
      }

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
        toast.error(error.response.data?.error || 'Validation error!');
      } else if (error.status === 500) {
        toast.error(error?.response?.statusText || 'Network Error!');
      }
      console.error('Error submitting form:', error);
    }
  };

  return (
    <>
      <Breadcrumb pageName={productData ? 'Product Details' : 'Add Product'} />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/service-master/product-list')}
        />
      </div>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleSubmit(values);
        }}
      >
        {({ values, setFieldValue }) => {
          let subCategories: Array<any> = [];
          if (productCategories.length > 0) {
            // Step 1: Find selected product category object
            const selectedCategory = productCategoriesDetails.find(
              (item: any) => item.product_category === values.productCategory,
            );
            // Step 2: Set the productCategoryId from selected category
            if (
              selectedCategory &&
              values.productCategoryId !== selectedCategory.id
            ) {
              setFieldValue('productCategoryId', selectedCategory.id);
            }

            // Step 3: Filter subcategories belonging to selected category
            if (selectedCategory) {
              subCategories = (productSubCategoriesDetails || [])
                .filter(
                  (sub: any) =>
                    sub.parent_category_name ===
                    selectedCategory.product_category,
                )
                .map((sub: any) => sub.sub_category);
            }
            // Step 4: Match selected subcategory and set its ID
            if (subCategories.length > 0) {
              const selectedSubCategory = (
                productSubCategoriesDetails || []
              ).find(
                (sub: any) => sub.sub_category === values.productSubCategory,
              );

              if (
                selectedSubCategory &&
                values.productSubCategoryId !== selectedSubCategory.id
              ) {
                setFieldValue('productSubCategoryId', selectedSubCategory.id);
              }
            }
          }
          return (
            <Form>
              <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Product Category"
                    name="productCategory"
                    options={
                      productCategories.length > 0 ? productCategories : []
                    }
                  />
                  <SelectInput
                    label="Product Sub Category"
                    name="productSubCategory"
                    options={subCategories}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <TextInput
                    label="Product Name"
                    name="productName"
                    type="text"
                    format="custom"
                    placeholder="Enter Product Name"
                  />
                  <TextInput
                    label="Product Code"
                    name="productCode"
                    format="custom"
                    placeholder="Enter Product Code"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Application Format"
                    name="applicationFormat"
                    options={['Link', 'Form']}
                  />
                  <SelectInput
                    label="Published status"
                    name="publishedStatus"
                    options={['Active', 'Inactive']}
                  />
                </div>
                <div className="grid gap-3 sm:gap-6 grid-center">
                  <FileUploadInput label="Upload Logo" name="logo" />
                  {productData && (
                    <div className="h-16 w-28 p-1 rounded-xl bg-white shadow-md border border-gray-200">
                      <img
                        src={
                          typeof values.logo
                            ? // ? URL.createObjectURL(values.logo) // preview new upload
                              // : values.logo && String(values.logo).trim() !== ''
                              `${IMG_URL}/${values.logo}` // existing logo
                            : ''
                        }
                        alt="Admin"
                        className="h-full w-full object-contain rounded-md"
                      />
                    </div>
                  )}
                </div>

                {values.applicationFormat === 'Form' && (
                  <>
                    <CustomFieldManager
                      customFields={customFields}
                      setCustomFields={setCustomFields}
                    />
                  </>
                )}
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
                                navigate('/service-master/product-list')
                              }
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

export default AddProduct;
