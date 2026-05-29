import { useNavigate } from "react-router-dom";
import CustomTable from "../../custom/CustomTable";
import { useEffect, useState } from "react";
import siteConfig from "../../util/siteConfig";
import { authApi } from "../Authentication/api";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import Notice from "../../custom/Notice";

const PhoneRequest: React.FC = () => {
    const navigate = useNavigate();
    const [res, setres] = useState<any[]>();
    const [loading, setloading] = useState<boolean>(true);
    console.log(res)

    useEffect(() => {
        const loadInitialData = async () => {
            const data = await authApi.get(`${siteConfig.GET_PHONE_REQUEST}`);
            if (data.status === 200) {
                setres(data.data.data);
                setloading(false);
            }
        }
        loadInitialData();
    }, []);

    const columns = [
        {
            header: `Request By`,
            accessor: 'admin',
            render: (value: any) => value?.full_name || 'N/A'
        },
        {
            header: 'Role',
            accessor: 'admin',
            render: (value: any) =>
                <div>
                    {value?.role == 2 ? 'Support Executive' : 'Account'}
                </div>
        },
        {
            header: 'User',
            accessor: 'lead_user',
            render: (_: any, row: any) => (
                <div>
                    {
                        row.lead != null ? (
                            <span
                                onClick={() => navigate(`/services/lead-entry/${row.lead?.id}`)}
                                className="hover:text-blue-500 cursor-pointer"
                            >
                                {row.lead?.name || 'N/A'}
                            </span>) : (
                            <span
                                onClick={() => navigate(`/user-master/add-user/${row.user?.id}`)}
                                className="hover:text-blue-500 cursor-pointer"
                            >
                                {row.user?.full_name || 'N/A'}
                            </span>)
                    }
                </div>
            )
        },
        {
            header: 'User Type',
            accessor: 'user',
            render: (value: any) => {
                if (!value) return 'Lead User';
                switch (Number(value.buddy_type)) {
                    case 1: return 'Buddy';
                    case 2: return 'BizBuddy';
                    case 3: return 'BizBuddy Executive';
                    default: return 'N/A';
                }
            }
        },
        {
            header: 'Reason',
            accessor: 'reason',
        }
    ];

    const renderMobileCard = (row: any, idx: number) => {
        const getUserType = (user: any) => {
            if (!user) return 'Lead User';
            switch (Number(user.buddy_type)) {
                case 1: return 'Buddy';
                case 2: return 'BizBuddy';
                case 3: return 'BizBuddy Executive';
                default: return 'N/A';
            }
        };

        return (

            <div
                key={idx}
                className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
            >
                <div className="flex justify-between text-sm text-black dark:text-white mb-2">
                    <span className="text-gray-500">Request By:</span>
                    <span>{row.admin?.full_name || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm text-black dark:text-white mb-2">
                    <span className="text-gray-500">Role:</span>
                    <span>{row.admin?.role == 2 ? 'Support Executive' : 'Account'}</span>
                </div>
                <div className="flex justify-between text-sm text-black dark:text-white mb-2">
                    <span className="text-gray-500">User:</span>
                    <span>
                        {row.lead != null ? (
                            <span
                                onClick={() => navigate(`/services/lead-entry/${row.lead?.id}`)}
                                className="hover:text-blue-500 cursor-pointer"
                            >
                                {row.lead?.name || 'N/A'}
                            </span>
                        ) : (
                            <span
                                onClick={() => navigate(`/user-master/add-user/${row.user?.id}`)}
                                className="hover:text-blue-500 cursor-pointer"
                            >
                                {row.user?.full_name || 'N/A'}
                            </span>
                        )}
                    </span>
                </div>
                <div className="flex justify-between text-sm text-black dark:text-white mb-2">
                    <span className="text-gray-500">User Type:</span>
                    <span>{getUserType(row.user)}</span>
                </div>
                <div className="flex justify-between text-sm text-black dark:text-white mb-2">
                    <span className="text-gray-500">Reason:</span>
                    <span>{row.reason || 'N/A'}</span>
                </div>
            </div>
        );
    };

    return (
        <div>
            <Breadcrumb pageName="Phone Request" />
            {loading ? (
                <Notice type="info" message="Loading" />
            ) : (
                <div>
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


export default PhoneRequest;