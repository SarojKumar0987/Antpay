import { useNavigate } from "react-router-dom";
import CustomTable from "../../custom/CustomTable";
import React, { useEffect, useState } from "react";
import siteConfig from "../../util/siteConfig";
import { authApi } from "../Authentication/api";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import Notice from "../../custom/Notice";
import { getProductCategoriesDetails } from "../../store/slices/Admin/getProductCategories";
import { getProductSubCategoriesDetails } from "../../store/slices/Admin/getProductSubCategories";
import { getProductDetails } from "../../store/slices/Admin/getAllProductDetails";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/storeRout";
import moment from "moment";
import ActionIconWithTooltip from "../../custom/ActionIconWithTooltip";
import { actionIcons } from "../../custom/CustomAction";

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


const ImportMIS: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [res, setres] = useState<any[]>();
    const [loading, setloading] = useState<boolean>(true);

    const productDetails = useSelector((state: RootState) => state.productDetails);
    const productCategoriesState = useSelector((state: RootState) => state.productCategories);
    const productSubCategoriesState = useSelector((state: RootState) => state.productSubCategories);
    const allProducts: any = productDetails?.productDetails || [];
    const product_category = productCategoriesState.productCategoriesDetails || [];
    const product_sub_category: any = productSubCategoriesState.productSubCategoriesDetails || [];

    useEffect(() => {
        const loadInitialData = async () => {
            await Promise.all([
                dispatch(getProductCategoriesDetails()),
                dispatch(getProductSubCategoriesDetails()),
                dispatch(getProductDetails())
            ]);
            const url = siteConfig.GET_MIS_TRANSACTION; 
            const response = await authApi.get(url);
            const resdata = response?.data?.data;
            if (resdata) {
                setloading(false);
                const mappedRes = Array.isArray(resdata)
                    ? resdata.map((item: any) => ({
                        ...item,
                        sub_category: (
                            (product_sub_category as ProductSubCategory[]) || []
                        ).find((sub) => sub.id === item.product_sub_category_id)?.sub_category || '',
                        product_category: (
                            (product_category as ProductCategory[]) || []
                        ).find((cat) => cat.id === item.product_category_id)?.product_category || '',
                        product_name: (
                            allProducts as Product[]
                        ).find((cat) => cat.id == item.product_id)?.product_name || '',
                    }))
                    : [];
                setres(mappedRes);
            }
        };
        loadInitialData();
    }, []);

    const handleView = async (row: any) => {
        const payload = {
            id: row.id || '',
            product_id: row.product_id || '',
            product_category_id: row.product_category_id || '',
            product_sub_category_id: row.product_sub_category_id || '',
            name: row.lead_name || '',
            city: row.city || '',
            created_date: row.created_date || '',
            product_name: row.product_name || '',
            product_category: row.product_category || '',
            product_sub_category: row.sub_category || '',
        };
        navigate('/reports/single-txn-mis', { state: { payload } });
    }


    const columns = [
        {
            header: 'Action',
            accessor: 'action',
            render: (_: any, row: any) => (
                <div className="text-sm text-gray-600 font-semibold cursor-pointer" onClick={() => handleView(row)}>
                    View
                </div>

            ),
        },
        { header: 'Imported Date', accessor: 'created_date' },
        { header: 'Sub Category', accessor: 'sub_category' },
        { header: 'Category', accessor: 'product_category' },
        { header: 'Product', accessor: 'product_name' },
        { header: 'No. of Record Imported', accessor: 'no_of_records_imported' },
        { header: 'No. of Mapped Records', accessor: 'no_of_mapped_records' },
    ];

    const formatDate = (isoDate: string): string => {
        return moment(isoDate).format("DD-MM-YYYY");
    };

    const renderActions = (row: any) => {
        return (
            <div className="flex items-center space-x-3.5">
                {['view'].map((action) => (
                    <ActionIconWithTooltip
                        key={action}
                        id={row.id}
                        action={action}
                        onClick={() => handleView(row)}
                        icon={actionIcons[action]}
                    />
                ))}
            </div>
        );
    };

    const renderMobileCard = (row: any, idx: number) => {

        return (

            <div
                key={idx}
                className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
            >
                <div className="flex justify-between">Action<div>{renderActions(row)}</div></div>
                {[
                    { label: 'Imported Date', value: formatDate(row.created_at) || '--' },
                    { label: 'Category', value: row.product_category },
                    { label: 'Sub Category', value: row.sub_category },
                    { label: 'Product', value: row.product_name },
                    {
                        label: 'No. of Record Imported',
                        value: row?.no_of_records_imported || '--',
                    },
                    {
                        label: 'No. of Mapped Records',
                        value: row?.no_of_mapped_records || '0',
                    }

                ].map(({ label, value }) => (
                    <div
                        key={label}
                        className="flex justify-between text-sm text-black dark:text-white mb-2"
                    >
                        <span className="text-gray-500">{label}:</span>
                        <span>{value}</span>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div>
            <Breadcrumb pageName="Transaction MIS" />
            {loading ? (
                <Notice type="info" message="Loading" />
            ) : (
                <div>
                    <div className="flex justify-end mb-4">
                        <div
                            className="rounded px-4 py-2 text-sm text-white transition-all bg-green-500 hover:bg-green-600 hover:cursor-pointer"
                            onClick={() => navigate('/reports/import-txn-mis')}
                        >
                            Import Records
                        </div>
                    </div>
                    <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
                        <CustomTable columns={columns} data={res as any[]} />
                    </div>
                    <div className="sm:hidden">
                        {res && res.length > 0 ? (
                            res.map(renderMobileCard)
                        ) : (
                            <div className="text-center text-gray-500 py-8">
                                No transactions found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}


export default ImportMIS;