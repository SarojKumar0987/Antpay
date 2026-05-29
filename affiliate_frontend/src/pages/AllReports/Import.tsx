import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/storeRout';
import { getProductCategoriesDetails } from '../../store/slices/Admin/getProductCategories';
import { getProductSubCategoriesDetails } from '../../store/slices/Admin/getProductSubCategories';
import { getProductDetails } from '../../store/slices/Admin/getAllProductDetails';
import * as XLSX from 'xlsx';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import siteConfig from '../../util/siteConfig';
import { authApi } from '../Authentication/api';
import { useNavigate } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';
import Button from '../../custom/Button';
import toast from 'react-hot-toast';
import FileUploadInput from '../../custom/FileUploadInput';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';

type FieldType = {
  lead_name: string;
  city: string;
  date: string;
  application_reference: string;
  status: string;
  remarks: string;
  amount: string;
  status_mapped?: [];
};

const initialField: FieldType = {
  lead_name: '',
  city: '',
  date: '',
  application_reference: '',
  remarks: '',
  amount: '',
  status: '',
  status_mapped: [],
};

// Fixed initial values to match validation schema
const initialValues = {
  file: null,
  product_id: '',
  product_name: '',
  product_sub_category_name: '',
  product_category_name: '',
  product_category_id: '',
  product_sub_category_id: '',
  columns: initialField,
  status_mapped: {
    Progress: '',
    'Successfully Completed': '',
    Rejected: '',
  },
};

const statusMapping = {
  Progress: 2,
  'Successfully Completed': 4,
  Rejected: 5,
};

export interface ProductCategory {
  id: string | number;
  product_category: string;
}
export interface Product {
  id: string | number;
  product_name: string;
}

export interface ProductSubCategory {
  id: string | number;
  sub_category: string;
}

const statusoptions = ['Progress', 'Successfully Completed', 'Rejected'];

// Fixed validation schema
const validationSchema = Yup.object().shape({
  file: Yup.mixed(),
  product_id: Yup.string(),
  product_name: Yup.string(),
  product_sub_category_name: Yup.string(),
  product_category_name: Yup.string(),
  product_category_id: Yup.string(),
  product_sub_category_id: Yup.string(),
  columns: Yup.object().shape({
    lead_name: Yup.string(),
    city: Yup.string(),
    date: Yup.string(),
    application_reference: Yup.string(),
    status: Yup.string(),
    remarks: Yup.string(),
    amount: Yup.string(),
  }),
});

const Import: React.FC = () => {
  const dispatch = useDispatch();
  const [columns, setColumns] = useState<string[]>([]);
  const [excelData, setExcelData] = useState<any[][]>([]);
  const [statusOptions, setStatusOptions] = useState<string[]>([]);
  const [selectedStatusColumn, setSelectedStatusColumn] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    dispatch(getProductDetails());
  }, [dispatch]);
  const navigate = useNavigate();

  const productDetails = useSelector(
    (state: RootState) => state.productDetails,
  );
  const productCategoriesState = useSelector(
    (state: RootState) => state.productCategories,
  );
  const productSubCategoriesState = useSelector(
    (state: RootState) => state.productSubCategories,
  );
  const allProducts: any[] = Array.isArray(productDetails?.productDetails)
    ? productDetails.productDetails
    : [];

  const product_category =
    productCategoriesState.productCategoriesDetails || [];
  const product_sub_category =
    productSubCategoriesState.productSubCategoriesDetails || [];

  const getUniqueValuesFromColumn = (
    data: any[][],
    columnName: string,
    headers: string[],
  ): string[] => {
    const columnIndex = headers.findIndex((header) => header === columnName);
    if (columnIndex === -1) return [];

    const uniqueValues = new Set<string>();

    // Skip header row (index 0) and extract values from the specific column
    for (let i = 1; i < data.length; i++) {
      const cellValue = data[i][columnIndex];
      if (cellValue && cellValue.toString().trim() !== '') {
        uniqueValues.add(cellValue.toString().trim());
      }
    }

    return Array.from(uniqueValues).sort();
  };

  // Function to handle status column selection
  const handleStatusColumnChange = (
    columnName: string,
    data: any[][],
    headers: string[],
  ) => {
    setSelectedStatusColumn(columnName);
    if (columnName) {
      const uniqueStatusValues = getUniqueValuesFromColumn(
        data,
        columnName,
        headers,
      );
      setStatusOptions(uniqueStatusValues);
    } else {
      setStatusOptions([]);
    }
  };

  const handleFileUpload = (e: any, setFieldValue: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();

    reader.onload = (evt) => {
      if (!evt.target) return;
      try {
        const arrayBuffer = evt.target.result as ArrayBuffer;
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        const headers = jsonData[0];
        const columnHeaders = Array.isArray(headers) ? headers.map(String) : [];

        setColumns(columnHeaders);
        setExcelData(jsonData as any[]);
        setFieldValue('file', file);

        setStatusOptions([]);
        setSelectedStatusColumn('');
      } catch (error) {
        toast.error(
          'Error processing file. Please ensure it is a valid Excel file.',
        );
      }
    };

    reader.onerror = (error: any) => {
      toast.error('Error reading file. ' + error.message);
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div>
      <Breadcrumb pageName='Import Transaction MIS' />
      <div className='flex justify-end'>
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/reports/txn-mis')}
        />
      </div>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={async (values, { setSubmitting, resetForm }) => {
          try {
            const formData = new FormData();
            Object.entries(values.status_mapped).forEach(
              ([statusKey, excelValue]) => {
                if (excelValue) {
                  const statusId =
                    statusMapping[statusKey as keyof typeof statusMapping];
                  formData.append(`status_mapping[${statusId}]`, excelValue);
                }
              },
            );
            formData.append(
              'mapped_columns[lead_name]',
              values.columns.lead_name ?? '',
            );
            formData.append('mapped_columns[city]', values.columns.city ?? '');
            formData.append(
              'mapped_columns[transaction_status]',
              values.columns?.status ?? '',
            );
            formData.append(
              'mapped_columns[amount]',
              values.columns?.amount ?? '',
            );
            formData.append(
              'mapped_columns[transaction_number]',
              values.columns?.application_reference ?? '',
            );
            formData.append('mapped_columns[date]', values.columns?.date ?? '');
            formData.append(
              'mapped_columns[transaction_remark]',
              values.columns?.remarks ?? '',
            );
            formData.append('product_id', values?.product_id ?? '');
            formData.append(
              'product_category_id',
              values?.product_category_id ?? '',
            );
            formData.append(
              'product_sub_category_id',
              values?.product_sub_category_id ?? '',
            );
            formData.append('file', values?.file ?? '');
            const url = siteConfig.POST_MIS_TRANSACTION;
            const response = await authApi.post(url, formData, {
              headers: {
                'Content-Type': 'multipart/form-data',
              },
            });
            const resdata = response?.data?.data;
            if (resdata) {
              navigate('/reports/txn-mis');
            }

            resetForm();
            if (fileInputRef.current) fileInputRef.current.value = '';
            setStatusOptions([]);
            setSelectedStatusColumn('');
            setExcelData([]);
            setColumns([]);
          } catch (error: any) {
            toast.error('Error occurred: ' + error.message);
          } finally {
            setSubmitting(false);
          }
        }}
        enableReinitialize
      >
        {({ values, setFieldValue, isSubmitting }) => {
          return (
            <Form className='p-4 sm:p-12.5 xl:p-17.5 bg-white rounded shadow mt-1 dark:bg-slate-800 text-base text-black'>
              <div className="bg-slate-50 p-3 rounded-md mb-4 dark:bg-slate-700">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Product Mapping
                </h1>
              </div>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6'>
                <div>
                  {/* Product */}
                  <div className='p-4'>
                    <label className="block font-medium mb-1">Product</label>
                    <Field
                      as="select"
                      name="product_id"
                      className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                      onChange={(e: any) => {
                        const selectedId = e.target.value;
                        setFieldValue('product_id', selectedId);
                        const selectedProduct = allProducts.find(
                          (p: any) => String(p.id) === String(selectedId),
                        );
                        setFieldValue(
                          'product_name',
                          selectedProduct ? selectedProduct.product_name : '',
                        );
                      }}
                    >
                      <option value="">Select product</option>
                      {allProducts.map((product: any) => (
                        <option key={product.id} value={product.id}>
                          {product.product_name}
                        </option>
                      ))}
                    </Field>
                    <ErrorMessage
                      name="product_id"
                      component="div"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  {/* Product Category */}
                  <div className='p-4'>
                    <label className="block font-medium mb-1">Product Category</label>
                    <Field
                      as="select"
                      name="product_category_id"
                      className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                      onChange={(e: any) => {
                        const selectedId = e.target.value;
                        setFieldValue('product_category_id', selectedId);
                        const selectedProductCategory = product_category.find(
                          (cat: any) => String(cat.id) === String(selectedId),
                        );
                        setFieldValue(
                          'product_category_name',
                          selectedProductCategory ? selectedProductCategory.product_category : '',
                        );
                      }}
                    >
                      <option value="">Select product category</option>
                      {product_category.map((cat: any) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.product_category}
                        </option>
                      ))}
                    </Field>
                    <ErrorMessage
                      name="product_category_id"
                      component="div"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  {/* Product Sub Category */}
                  <div className='p-4 '>
                    <label className="block font-medium mb-1">Product Sub Category</label>
                    <Field
                      as="select"
                      name="product_sub_category_id"
                      className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                      onChange={(e: any) => {
                        const selectedId = e.target.value;
                        setFieldValue('product_sub_category_id', selectedId);
                        let selectedSubCategory: any = null;
                        if (Array.isArray(product_sub_category)) {
                          selectedSubCategory = product_sub_category.find(
                            (cat: any) => String(cat.id) === String(selectedId),
                          );
                        }
                        setFieldValue(
                          'product_sub_category_name',
                          selectedSubCategory ? selectedSubCategory.sub_category : '',
                        );
                      }}
                    >
                      <option value="">Select sub category</option>
                      {Array.isArray(product_sub_category) &&
                        product_sub_category.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.sub_category}
                          </option>
                        ))}
                    </Field>
                    <ErrorMessage
                      name="product_sub_category_id"
                      component="div"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>
                </div>
                <div className='flex items-center justify-center w-full'>
                  <div className=' w-full'>
                    <div className=''>
                      {!values.file && (
                        <FileUploadInput
                          name="csvSelect"
                          label="Select File"
                          onFileSelected={(file, ff) =>
                            handleFileUpload({ target: { files: [file] } } as any, ff)
                          }
                        />
                      )}
                    </div>
                    <ErrorMessage
                      name="file"
                      component="div"
                      className="text-red-500 text-xs mb-2"
                    />
                    <div className='flex justify-center items-center gap-4 text-lg'>
                      <div>
                        {values.file && (
                          <span className="ml-2 text-gray-700 dark:text-white">
                            {(values.file as File).name}
                          </span>
                        )}
                      </div>
                      <div>
                        {values.file && (
                          <button
                            type="button"
                            onClick={() => {
                              setColumns([]);
                              setExcelData([]);
                              setStatusOptions([]);
                              setSelectedStatusColumn('');
                              setFieldValue('file', null);
                              setFieldValue('columns', initialField);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="rounded text-base bg-red-500 text-white hover:bg-red-600 transition-all duration-200 p-2"
                          >
                            Deselect File
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

              </div>


              {values.file && (
                <>
                  <div className="space-y-4 mt-4">
                    <div className="bg-slate-50 p-3 rounded-md mb-4 dark:bg-slate-700">
                      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Lead Mapping
                      </h1>
                    </div>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6'>
                      {/* Lead Name */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">Lead Name</label>
                        <Field
                          as="select"
                          name="columns.lead_name"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>

                      {/* City */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">City</label>
                        <Field
                          as="select"
                          name="columns.city"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>
                    </div>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6'>
                      {/* Date */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">Date</label>
                        <Field
                          as="select"
                          name="columns.date"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>

                      {/* Application Reference */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">Application Reference</label>
                        <Field
                          as="select"
                          name="columns.application_reference"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>
                    </div>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6'>
                      {/* Remarks */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">Remarks</label>
                        <Field
                          as="select"
                          name="columns.remarks"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>

                      {/* Amount */}
                      <div className='px-4 py-1'>
                        <label className="block font-medium mb-1">Amount</label>
                        <Field
                          as="select"
                          name="columns.amount"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>
                    </div>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6'>

                    </div>

                    <div className="bg-slate-50 p-3 rounded-md mb-4 dark:bg-slate-700">
                      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Status Mapping
                      </h1>
                    </div>
                    {/* Status */}
                    <div className={`px-4 py-1 ${statusoptions.length > 0 ? 'grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6' : ''}`}>
                      <div>
                        <label className="block font-medium mb-1">Status</label>
                        <Field
                          as="select"
                          name="columns.status"
                          className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                          disabled={columns.length === 0}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                            const selectedColumn = e.target.value;
                            setFieldValue('columns.status', selectedColumn);
                            if (selectedColumn && excelData.length > 0) {
                              handleStatusColumnChange(selectedColumn, excelData, columns);
                            }
                          }}
                        >
                          <option value="">Select column</option>
                          {columns.map((col, idx) => (
                            <option key={idx} value={col}>
                              {col}
                            </option>
                          ))}
                        </Field>
                      </div>

                      {/* Status mapping dropdowns */}
                      {selectedStatusColumn && statusOptions.length > 0 ? (
                        <>
                          {statusoptions.map((data, i) => (
                            <div key={i}>
                              <label className="block font-medium mb-1">
                                {data} Mapping
                              </label>
                              <Field
                                as="select"
                                name={`status_mapped.${data}`}
                                className="w-full border rounded px-2 py-1 text-base h-9 dark:bg-slate-800"
                              >
                                <option value="">Select...</option>
                                {statusOptions
                                  .filter(
                                    (status) =>
                                      !Object.entries(values.status_mapped).some(
                                        ([k, v]) => v === status && k !== data,
                                      ),
                                  )
                                  .map((status, index) => (
                                    <option key={index} value={status}>
                                      {status}
                                    </option>
                                  ))}
                              </Field>
                            </div>
                          ))}
                        </>
                      ) : (<></>)}
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      type="submit"
                      className={`rounded px-4 py-2 text-sm text-white transition-all ${isSubmitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-500 hover:bg-green-600'
                        }`}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </>
              )}
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default Import;