import { IoArrowBack } from "react-icons/io5";
import Button from "../../custom/Button";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/storeRout";
import { clearMISDetailsDetails, getMISDetails } from "../../store/slices/Admin/getMISDetails";
import { FaLink, FaUnlink } from "react-icons/fa";
import { VscDiscard } from "react-icons/vsc";
import { useLocation, useNavigate } from "react-router-dom";
import Notice from "../../custom/Notice";
import CustomTable from "../../custom/CustomTable";
import Badge from "../../custom/Badge";
import { getLeadStatusCode } from "../../util/commonUtilityFunction";
import moment from "moment";
import ActionIconWithTooltip from "../../custom/ActionIconWithTooltip";
import siteConfig from "../../util/siteConfig";
import { authApi } from "../Authentication/api";
import { actionIcons } from "../../custom/CustomAction";
import CustomPagination from "../../custom/CustomPagination";
import toast from "react-hot-toast";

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

const SingleMIS: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const MISpayload = location?.state?.payload;

    useEffect(() => {
        if (!MISpayload) {
            navigate("/reports/txn-mis");
        }
    }, [MISpayload, navigate]);

    const [viewdata, setviewdata] = useState<any[]>([]);
    const [mapdata, setmapdata] = useState<any[]>([]);
    const [Id, setId] = useState<any>(null);
    const [showMapping, setshowMapping] = useState<boolean>(false);
    const [per_page, setPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const { data, loading } = useSelector((state: RootState) => state.MISDetails);
    const totalPages = data?.last_page || 1;

    useEffect(() => {
        if (MISpayload) {
            const payload = {
                id: MISpayload.id,
                product_id: MISpayload.product_id,
                product_category_id: MISpayload.product_category_id,
                product_sub_category_id: MISpayload.product_sub_category_id,
                name: MISpayload.name,
                city: MISpayload.city,
                created_date: MISpayload.created_date,
                currentPage: currentPage,
                per_page: per_page,
            };
            dispatch(getMISDetails(payload));
        }
        return () => {
            dispatch(clearMISDetailsDetails());
        };
    }, [MISpayload, dispatch, currentPage, per_page]);

    const productName = MISpayload.product_name || '';
    const productCategoryName = MISpayload.product_category || '';
    const productSubCategoryName = MISpayload.product_sub_category || '';
    useEffect(() => {

        if (Array.isArray(data?.data)) {
            const mappedRes = data?.data.map((item: any) => ({
                ...item,
                sub_category: productSubCategoryName,
                product_category: productCategoryName,
                product_name: productName,
            }));
            setviewdata(mappedRes);
        }
    }, [data, MISpayload]);

    const handleMapClick = async (row: any) => {
        try {
            const url = siteConfig.POST_MIS_MANNUAL_MAP;
            const payload = {
                id: row.id,
                product_id: row.product_id,
                product_category_id: row.product_category_id,
                product_sub_category_id: row.product_sub_category_id,
                name: row.lead_name,
                city: row.city,
            };

            const response = await authApi.post(url, payload);
            const res = response?.data?.data;

            if (response.data?.status === false) {
                toast.error(response.data?.message || 'Mapping failed');
                return;
            }

            const productName = MISpayload.product_name || '';
            const productCategoryName = MISpayload.product_category || '';
            const productSubCategoryName = MISpayload.product_sub_category || '';

            setId(response?.data?.id);

            const mappedRes = res.map((item: any) => ({
                ...item,
                sub_category: productSubCategoryName,
                product_category: productCategoryName,
                product_name: productName,
            }));

            setmapdata(mappedRes);
            setshowMapping(true);

        } catch (error) {
            toast.error('An error occurred during mapping');
        }
    };

    const handleDiscard = async (row: any) => {
        const url = siteConfig.POST_MIS_DISCARD;
        const payload = {
            id: row.id
        };
        const response = await authApi.post(url, payload);
        const res = response?.data;
        if (res.status === true) {
            if (MISpayload) {
                const payload = {
                    id: MISpayload.id,
                    product_id: MISpayload.product_id,
                    product_category_id: MISpayload.product_category_id,
                    product_sub_category_id: MISpayload.product_sub_category_id,
                    name: MISpayload.name,
                    city: MISpayload.city,
                    created_date: MISpayload.created_date,
                    currentPage: currentPage,
                    per_page: per_page,
                };
                dispatch(getMISDetails(payload));
            }
        }
    }

    const handleSelect = (row: any) => async () => {
        try {
            const url = siteConfig.POST_MIS_UPDATE;
            const payload = {
                id: Id || '',
                lead_additional_id: row.lead_additional_id || '',
                transaction_number: row.transaction_number || '',
                transaction_status: row.transaction_status || '',
                transaction_remark: row.transaction_remark || '',
                amount: row.amount || '',
            };

            const MISpayloads = {
                id: MISpayload?.id,
                product_id: MISpayload?.product_id,
                product_category_id: MISpayload?.product_category_id,
                product_sub_category_id: MISpayload?.product_sub_category_id,
                name: MISpayload?.name,
                city: MISpayload?.city,
                created_date: MISpayload?.created_date,
                currentPage: currentPage,
                per_page: per_page,
            };

            const response = await authApi.post(url, payload);
            if (response?.data?.status === true) {
                dispatch(getMISDetails(MISpayloads));
                setshowMapping(false);
            }
        } catch (error) {
            toast.error("Error in handleSelect: " + error);
        }
    };

    const handleUnMap = async (row: any) => {
        const url = siteConfig.POST_MIS_UNMAP;
        const payload = {
            id: row.id,
            lead_additional_id: row.mapped_id || ''
        };
        const response = await authApi.post(url, payload);
        const res = response?.data;
        if (res.status === true) {
            if (MISpayload) {
                const payload = {
                    id: MISpayload.id,
                    product_id: MISpayload.product_id,
                    product_category_id: MISpayload.product_category_id,
                    product_sub_category_id: MISpayload.product_sub_category_id,
                    name: MISpayload.name,
                    city: MISpayload.city,
                    created_date: MISpayload.created_date,
                    currentPage: currentPage,
                    per_page: per_page,
                };
                dispatch(getMISDetails(payload));
            }
        }
    }

    const formatDate = (isoDate: string): string => {
        return moment(isoDate).format("DD-MM-YYYY");
    };

    const renderActions = (row: any) => {
        return (
            <div className="flex items-center space-x-3.5">
                <ActionIconWithTooltip
                    id={row.id}
                    action="Select"
                    onClick={handleSelect(row)}
                    icon={actionIcons["view"]}
                />
            </div>
        );
    };



    const columns = [
        {
            header: "Action",
            accessor: "action",
            render: (_: any, row: any) =>
                row.mapped_id ? (
                    <div className="flex gap-3">
                        <div className="relative group hover:cursor-pointer" onClick={() => handleUnMap(row)}>
                            <FaUnlink />
                            <span className="absolute -top-8 left-1/3 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                UnMap
                            </span>
                        </div>
                        <div className="relative group hover:cursor-pointer" onClick={() => handleDiscard(row)}>
                            <VscDiscard />
                            <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                Discard
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-3">
                        <div className="relative group hover:cursor-pointer" onClick={() => handleMapClick(row)}>
                            <FaLink />
                            <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                Map
                            </span>
                        </div>
                        <div className="relative group hover:cursor-pointer" onClick={() => handleDiscard(row)}>
                            <VscDiscard />
                            <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                Discard
                            </span>
                        </div>
                    </div>
                ),
        },
        { header: "Mapped ID", accessor: "mapped_id", render: (value: any) => value || "--" },
        { header: "Lead Name", accessor: "lead_name" },
        { header: "Category", accessor: "product_category" },
        { header: "Sub Category", accessor: "sub_category" },
        { header: "Product Name", accessor: "product_name" },
        { header: "City", accessor: "city" },
        { header: "Transaction Number", accessor: "transaction_number" },
        { header: "Transaction Status", accessor: "transaction_status" },
        { header: "Transaction Remark", accessor: "transaction_remark" },
        { header: "Amount", accessor: "amount" },
        { header: "Date", accessor: "date" },
    ];

    const Mappingcolumns = [
        {
            header: "Actions",
            accessor: "id",
            render: (_: any, row: any) => renderActions(row),
        },
        {
            header: "Date",
            accessor: "created_at",
            render: (_: any, row: any) => formatDate(row.created_at),
        },
        { header: "Name", accessor: "lead_name" },
        { header: "Phone", accessor: "phone" },
        { header: "Product Category", accessor: "product_category" },
        { header: "Amount", accessor: "amount" },
        { header: "City", accessor: "city" },
        { header: "Sub Product Category", accessor: "sub_category" },
        { header: "Product", accessor: "product_name" },
        { header: "Transaction Number", accessor: "transaction_number" },
        { header: "Transaction Remark", accessor: "transaction_remarks" },
        {
            header: "Transaction Status",
            accessor: "transaction_status",
            render: (_: any, row: any) => (
                <Badge status={getLeadStatusCode(row?.transaction_status)} type="application" />
            ),
        },
    ];

    const renderMobileCard = (row: any, idx: number) => {

        return (
            <div
                key={idx}
                className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
            >
                <div className="flex justify-between ">
                    <div>
                        Action:
                    </div>
                    <div>
                        {row.mapped_id ? (
                            <div className="flex gap-3">
                                <div className="relative group hover:cursor-pointer" onClick={() => handleUnMap(row)}>
                                    <FaUnlink />
                                    <span className="absolute -top-8 left-1/3 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                        UnMap
                                    </span>
                                </div>
                                <div className="relative group hover:cursor-pointer" onClick={() => handleDiscard(row)}>
                                    <VscDiscard />
                                    <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                        Discard
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex gap-3">
                                <div className="relative group hover:cursor-pointer" onClick={() => handleMapClick(row)}>
                                    <FaLink />
                                    <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                        Map
                                    </span>
                                </div>
                                <div className="relative group hover:cursor-pointer" onClick={() => handleDiscard(row)}>
                                    <VscDiscard />
                                    <span className="absolute -top-8 left-1/2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-70 transition-all duration-500">
                                        Discard
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                {[
                    { label: 'Name', value: row.lead_name },
                    { label: 'Mapped ID', value: row.mapped_id || '--' },
                    { label: 'Category', value: row.product_category },
                    { label: 'Sub Category', value: row.sub_category },
                    { label: 'Product', value: row.product_name },
                    {
                        label: 'City',
                        value: row?.city || '--',
                    },
                    {
                        label: 'Transaction Number',
                        value: row?.transaction_number || '--',
                    },
                    {
                        label: 'Transaction Status',
                        value: row?.transaction_status || '',
                    },
                    {
                        label: 'Transaction Remark',
                        value: row?.transaction_remark || '',
                    },
                    {
                        label: 'Amount',
                        value: row?.amount || '',
                    },
                    {
                        label: 'Transaction Status',
                        value: row?.transaction_status || '',
                    },
                    { label: 'Date', value: formatDate(row.created_at) },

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
            {showMapping && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-boxdark p-6 rounded-lg w-11/12 max-w-6xl max-h-[90vh] overflow-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Map Transaction</h2>
                            <div
                                onClick={() => setshowMapping(false)}
                                className="text-gray-500 hover:text-gray-700 cursor-pointer"
                            >
                                ×
                            </div>
                        </div>
                        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
                            <CustomTable columns={Mappingcolumns} data={mapdata} />
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-end mb-4">
                <Button name="Back To List" icons={<IoArrowBack />} onClick={() => navigate(-1)} />
            </div>
            <div className="mb-4">
                <CustomPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={per_page}
                    onPageChange={(page) => setCurrentPage(page)}
                    onPageSizeChange={(size) => {
                        setPerPage(size);
                        setCurrentPage(1);
                    }}
                />
            </div>

            <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
                {loading ? <Notice type="info" message="Loading" /> : <div ><CustomTable columns={columns} data={viewdata} /></div>}
            </div>

            <div className="sm:hidden">
                {viewdata.length > 0 ? (
                    viewdata.map(renderMobileCard)
                ) : (
                    <div className="text-center text-gray-500 py-8">
                        No transactions found
                    </div>
                )}
            </div>
        </div>


    );
};

export default SingleMIS;