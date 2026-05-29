import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import { PlusCircle } from 'lucide-react';
import Button from '../../../custom/Button';
import ActionIconWithTooltip from '../../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../../custom/CustomAction';
import CustomPagination from '../../../custom/CustomPagination';
import CustomTable from '../../../custom/CustomTable';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearMarqueeList,
  getMarqueeList,
} from '../../../store/slices/Admin/MarqueeApis/getAllMarquee';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import Loader from '../../../custom';
import { getIsAdmin } from '../../../util/commonUtilityFunction';
import { deleteMarquee } from '../../../store/slices/Admin/MarqueeApis/deleteMarquee';
import 'sweetalert2/dist/sweetalert2.min.css';

const MarqueeList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
 

  const { marquees, loading, error } = useSelector(
    (state: RootState) => state.getAllMarquee,
  );

  

  const marqueeData: any = marquees?.data || [];
   const totalPages = marquees ? marquees?.last_page : 1;

  const isAdmin = getIsAdmin();

  useEffect(() => {
    dispatch(getMarqueeList({ currentPage, pageSize }));
    return () => {
      dispatch(clearMarqueeList());
    };
  }, [dispatch, currentPage, pageSize]);

  const handleEdit = (id: number) => {
    console.log('Edit marquee with ID:', id);
    navigate(`/notification/marquee-update/${id}`);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the marquee message.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'custom-swal-confirm',
        cancelButton: 'custom-swal-cancel',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(deleteMarquee(id))
          .unwrap()
          .then(() => {
            Swal.fire({
              position: 'center',
              icon: 'success',
              title: 'Marquee deleted successfully',
              showConfirmButton: false,
              timer: 1500,
            });
            dispatch(getMarqueeList({currentPage, pageSize})); // refresh list
            navigate('/notification/marquee-list');
          })
          .catch((error: any) => {
            toast.error(error || 'Something went wrong!');
          });
      }
    });
  };

  const renderActions = (id: number) => {
    const actions = isAdmin ? ['edit', 'delete'] : [];

    return (
      <div className="flex items-center space-x-3.5">
        {actions.map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={id}
            action={action}
            onClick={() => {
              if (action === 'delete') {
                handleDelete(id);
              } else if (action === 'edit') {
                handleEdit(id);
              }
            }}
            icon={actionIcons[action]}
          />
        ))}
      </div>
    );
  };

  const renderMobileCard = (data: any, idx: number) => {
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-500"
      >
        {[
          { label: 'Message', value: data.message },
          { label: 'Active', value: data.is_active ? 'Yes' : 'No' },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
        <div className="flex justify-end">{renderActions(idx)}</div>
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
      header: 'Message',
      accessor: 'message',
    },
    {
      header: 'Active',
      accessor: 'is_active',
      render: (value: boolean) => (value ? 'Yes' : 'No'),
    },
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb pageName="Marquee List" />
      {isAdmin && (
        <div className="flex justify-end">
          <Button
            name="Add New Marquee"
            icons={<PlusCircle />}
            onClick={() => navigate('/notification/marquee-create')}
          />
        </div>
      )}

      <div className="mb-4">
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      </div>
      <div className="flex flex-col gap-10">
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {marqueeData && marqueeData.length > 0 ? (
            <CustomTable columns={columns} data={marqueeData} />
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>

        <div className="sm:hidden">
          {marqueeData && marqueeData.length > 0 ? (
            marqueeData.map(renderMobileCard)
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>
      </div>
    </>
  );
};

export default MarqueeList;
