import React, { useEffect, useRef } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

import { AppDispatch, RootState } from '../../store/storeRout';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import SelectInput from '../../custom/SelectInput';
import TextInput from '../../custom/TextInput';
import Button from '../../custom/Button';
import { IoArrowBack } from 'react-icons/io5';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';

import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import {
  clearProductDetails,
  getProductDetails,
} from '../../store/slices/Admin/getAllProductDetails';
import {
  clearCommissionData,
  getCommissionById,
} from '../../store/slices/Admin/getCommissionById';
import { getRoleTitle } from '../../util/commonUtilityFunction';
import { deleteCommission } from '../../store/slices/Admin/deleteCommission';

const CommissionAddUpdate: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const submitButtonRef = useRef<HTMLInputElement | null>(null);

  const {
    productCategoriesDetails,
    productSubCategoriesDetails,
    productDetails,
  }: {
    productCategoriesDetails: any;
    productSubCategoriesDetails: any;
    productDetails: any;
  } = useSelector((state: RootState) => ({
    productCategoriesDetails: state.productCategories.productCategoriesDetails,
    productSubCategoriesDetails:
      state.productSubCategories.productSubCategoriesDetails,
    productDetails: state.productDetails.productDetails,
  }));

  const {
    data: commissionData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getCommissionById);

  useEffect(() => {
    if (id) dispatch(getCommissionById(id));
    return () => {
      dispatch(clearCommissionData());
    };
  }, [dispatch, id]);

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    dispatch(getProductDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
      dispatch(clearProductDetails());
    };
  }, [dispatch]);

  if (loading) return <Loader />;

  const initialValues = {
    productCategoryId: commissionData?.product_category_id || '',
    productSubCategoryId: commissionData?.product_sub_category_id || '',
    productId: commissionData?.product_id || '',
    transactionRangeFrom: commissionData?.txn_range_from || '',
    transactionRangeTo: commissionData?.txn_range_to || '',
    commissionType: commissionData?.commission_type || '',
    commissionValue: commissionData?.commission_value || '',
  };

  const validationSchema = Yup.object().shape({
    productCategoryId: Yup.string().required('Product Category is required'),
    productSubCategoryId: Yup.string().required(
      'Product Sub Category is required',
    ),
    productId: Yup.string().required('Product Name is required'),
    transactionRangeFrom: Yup.string().required(
      'Transaction Range from is required',
    ),
    transactionRangeTo: Yup.string().required(
      'Transaction Range to is required',
    ),
    commissionType: Yup.string().required('Commission Type is required'),
    commissionValue: Yup.string().required('Commission Value is required'),
  });

  const handleSubmit = async (values: any) => {
    const dataToSend = {
      product_category_id: values.productCategoryId,
      product_sub_category_id: values.productSubCategoryId,
      product_id: values.productId,
      txn_range_from: parseFloat(values.transactionRangeFrom),
      txn_range_to: parseFloat(values.transactionRangeTo),
      commission_type: values.commissionType,
      commission_value: parseFloat(values.commissionValue),
    };

    try {
      let response;
      if (commissionData?.id) {
        response = await authApi.put(
          `${siteConfig.UPDATE_PRODUCT_COMMISSION_DETAILS}/${commissionData.id}`,
          dataToSend,
        );
        dispatch(getCommissionById(commissionData.id));
        navigate(`/commission-master/commission/${commissionData.id}`);
      } else {
        response = await authApi.post(
          `${siteConfig.CREATE_PRODUCT_COMMISSION_DETAILS}`,
          dataToSend,
        );
        navigate(`/commission-master/commission`);
      }

      if ([200, 201].includes(response.status)) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response.data.message,
          showConfirmButton: true,
          timer: 1500,
        });
      }
    } catch (err: any) {
      if (err.response?.status === 422) {
        toast.error(err.response.data?.error || 'Validation error!');
      } else {
        toast.error(err?.response?.statusText || 'Something went wrong!');
      }
    }
  };

  const handleDelete = async (id: any) => {
    dispatch(deleteCommission(id))
      .unwrap()
      .then((msg: any) => {
        // toast.success(msg);
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: msg,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/commission-master/commission-slab');
      })
      .catch((err: any) => toast.error(err || 'Something went wrong!'));
  };

  return (
    <>
      <Breadcrumb pageName={id ? 'Commission Details' : 'Add Commission'} />
      <div className="flex justify-end px-4">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/commission-master/commission-slab')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue }) => {
          const previousCategoryRef = useRef(values.productCategoryId);
          const previousSubCategoryRef = useRef(values.productSubCategoryId);

          useEffect(() => {
            if (previousCategoryRef.current !== values.productCategoryId) {
              setFieldValue('productSubCategoryId', '');
              setFieldValue('productId', '');
              previousCategoryRef.current = values.productCategoryId;
            }
          }, [values.productCategoryId, setFieldValue]);

          useEffect(() => {
            if (
              previousSubCategoryRef.current !== values.productSubCategoryId
            ) {
              setFieldValue('productId', '');
              previousSubCategoryRef.current = values.productSubCategoryId;
            }
          }, [values.productSubCategoryId, setFieldValue]);

          const categoryOptions =
            productCategoriesDetails?.map((cat: any) => ({
              label: cat.product_category,
              value: cat.id,
            })) || [];

          const subCategoryOptions =
            productSubCategoriesDetails
              ?.filter(
                (sub: any) =>
                  sub.product_category_id == values.productCategoryId,
              )
              .map((sub: any) => ({
                label: sub.sub_category,
                value: sub.id,
              })) || [];

          const productOptions =
            productDetails
              ?.filter(
                (p: any) =>
                  p.product_category_id == values.productCategoryId &&
                  p.product_sub_category_id == values.productSubCategoryId,
              )
              .map((p: any) => ({
                label: p.product_name,
                value: p.id,
              })) || [];

          return (
            <Form>
              <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SelectInput
                    label="Product Category"
                    name="productCategoryId"
                    options={categoryOptions}
                    placeholder="Select Category"
                  />
                  <SelectInput
                    label="Product Sub Category"
                    name="productSubCategoryId"
                    options={subCategoryOptions}
                    placeholder="Select Sub Category"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <SelectInput
                    label="Product Name"
                    name="productId"
                    options={productOptions}
                    placeholder="Select Product"
                  />
                  <TextInput
                    label="Transaction Range From"
                    name="transactionRangeFrom"
                    type="number"
                    placeholder="Enter From Amount"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <TextInput
                    label="Transaction Range To"
                    name="transactionRangeTo"
                    type="number"
                    placeholder="Enter To Amount"
                  />
                  <SelectInput
                    label="Commission Type"
                    name="commissionType"
                    options={[
                      { label: 'Percentage', value: 'Percentage' },
                      { label: 'Fixed', value: 'Fixed' },
                    ]}
                    placeholder="Select Type"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <TextInput
                    label="Commission Value"
                    name="commissionValue"
                    type="number"
                    format="decimal"
                    placeholder="Enter Commission"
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
                          onClick={() =>
                            navigate('/commission-master/commission-slab')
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
              </section>
            </Form>
          );
        }}
      </Formik>
    </>
  );
};

export default CommissionAddUpdate;
