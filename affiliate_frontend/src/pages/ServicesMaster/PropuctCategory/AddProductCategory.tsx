import React, { useEffect } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import TextInput from '../../../custom/TextInput';
import SelectInput from '../../../custom/SelectInput';
import { authApi } from '../../Authentication/api';
import siteConfig from '../../../util/siteConfig';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '../../../custom';
import {
  clearCategoryData,
  getCategoryById,
} from '../../../store/slices/Admin/getProductCategorieById';
import Button from '../../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import { deleteProductCategory } from '../../../store/slices/Admin/deleteProductCategory';
import { getRoleTitle } from '../../../util/commonUtilityFunction';

const AddProductCategory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);

  const [isEditing, setIsEditing] = React.useState(!id); // Edit mode by default if no id

  const {
    data: categoryData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getCategoryById);

  // const dataToUpdate =  location.state?.data;

  const roleTitle = getRoleTitle();

  useEffect(() => {
    const categoryId = id;
    if (categoryId) {
      dispatch(getCategoryById(categoryId));
    }
    return () => {
      dispatch(clearCategoryData());
    };
  }, [dispatch, id]);

  const initialValues = {
    category: categoryData ? categoryData.product_category : '',
    categoryCode: categoryData ? categoryData.product_category_code : '',
    status: categoryData
      ? categoryData.status === 1
        ? 'Active'
        : 'Inactive'
      : '',
  };

  const validationSchema = Yup.object().shape({
    category: Yup.string().required('Category is required'),
    categoryCode: Yup.string().required('Category Code is required'),
    status: Yup.string().required('Status is required'),
  });

  const handleSubmit = async (values: any) => {
    const dataToPost = {
      product_category: values.category,
      product_category_code: values.categoryCode,
      status: values.status === 'Active' ? 1 : 0,
    };
    try {
      let response;
      if (!categoryData) {
        response = await authApi.post(
          `${siteConfig.CREATE_PRODUCT_CATEGORY}`,
          dataToPost,
        );
        const newId = response?.data?.data?.id;
        if (newId) {
          // dispatch(getCategoryById(newId));
          // navigate(`/service-master/product-category/${newId}`);
          navigate(`/service-master/product-category-list`, {
            state: { newId },
          });
        }
      } else {
        response = await authApi.post(
          `${siteConfig.UPDATE_PRODUCT_CATEGORY}/${categoryData.id}`,
          dataToPost,
        );
        navigate(`/service-master/product-category/${categoryData.id}`);
        setIsEditing(false);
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
      toast.error(error?.message || 'Something went wrong!');
    }
  };

  const handleDelete = async (id: any) => {
    dispatch(deleteProductCategory(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/service-master/product-category-list');
      })
      .catch((error: any) => {
        toast.error(error);
      });
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb
        pageName={
          categoryData ? 'Product Category Details' : 'Add Product Category'
        }
      />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/service-master/product-category-list')}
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
        <Form>
          <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
              <TextInput
                label="New Product Category"
                name="category"
                type="text"
                placeholder="Enter New Product Category"
              />
              <TextInput
                label="Product Category Code"
                name="categoryCode"
                placeholder="Enter Product Category Code"
                format="alphanumeric"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
              <SelectInput
                label="Status"
                name="status"
                options={['Active', 'Inactive']}
              />
            </div>
            {roleTitle !== 'Accountant' && (
              <>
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
                          onClick={() =>
                            navigate('/service-master/product-category-list')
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
      </Formik>
    </>
  );
};

export default AddProductCategory;
