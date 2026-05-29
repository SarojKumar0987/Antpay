import { useEffect, useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import CustomTable from '../../custom/CustomTable';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import Loader from '../../custom';


const Enquiry = () => {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchEnquiries = async () => {
            try {
                const data = await authApi.get(siteConfig.GET_ENQUIRIES);
                const enquiries = data?.data?.data?.data;
                setEnquiries(enquiries);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch enquiries:", err);
            }
        };
        fetchEnquiries();
    }, []);
    const handleDelete = async (id: number) => {
        try {
            await authApi.delete(`${siteConfig.DELETE_ENQUIRIES}/${id}`);
            setEnquiries(enquiries.filter((enquiry: any) => enquiry.id !== id));
        } catch (err) {
            console.error("Failed to delete enquiry:", err);
        }
    };
    const renderActions = (id: number) => {
        const actions = ['delete'];
    
        return (
          <div className="flex items-center space-x-3.5">
            {actions.map((action) => (
              <ActionIconWithTooltip
                key={action}
                id={id}
                action={action}
                onClick={() =>
                  handleDelete(id) 
                }
                icon={actionIcons[action]}
              />
            ))}
          </div>
        );
      };
    const columns = [
        {
            header: 'Actions',
            accessor: 'id',
            render: (_: any, row: any) => renderActions(row.id),
        },
        {
            header: 'Name',
            accessor: 'name',
        },
        {
            header: 'phone',
            accessor: 'phone',
        },
        {
            header: 'email',
            accessor: 'email',
        },
        {
            header: 'pincode',
            accessor: 'pincode',
        }
    ]
    return (
        <div>
            <Breadcrumb pageName='Enquiry' />
            <div className='hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark'>
                {loading ?  <Loader /> :
                (enquiries.length > 0 ? (<CustomTable data={enquiries} columns={columns} />) : (
                    <div className='text-center text-gray-500'>No enquiries found.</div>
                ))
                }
            </div>
        </div>
    )
}

export default Enquiry;