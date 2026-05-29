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
  clearTicketPriorities,
  getTicketPriorities,
} from '../../../store/slices/Admin/AdminTicketPriority/getAllTicketPriority';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import Loader from '../../../custom';
import { getIsAdmin } from '../../../util/commonUtilityFunction';
import { deleteTicketPriority } from '../../../store/slices/Admin/AdminTicketPriority/deleteTicketPriority';
// import { deleteTicketPriority } from '../../../store/slices/Admin/AdminTicketPriority/deleteTicketPriority'; // create this similar to deleteMarquee if needed

const TicketPriorityList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { priorities, loading, error } = useSelector(
    (state: RootState) => state.getAllTicketPriority,
  );

  const isAdmin = getIsAdmin();

  useEffect(() => {
    dispatch(getTicketPriorities({currentPage, pageSize}));
    return () => {
      dispatch(clearTicketPriorities());
    };
  }, [dispatch, currentPage, pageSize]);

  const ticketPriorityData: any = priorities?.data || [];
  const totalPages = ticketPriorityData?.last_page ? ticketPriorityData?.last_page : 1;

  const handleEdit = (id: number) => {
    navigate(`/support/ticket-priority-update/${id}`);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the ticket priority.',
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
        dispatch(deleteTicketPriority(id))
          .unwrap()
          .then(() => {
            Swal.fire({
              position: 'center',
              icon: 'success',
              title: 'Ticket Priority deleted successfully',
              showConfirmButton: false,
              timer: 1500,
            });
            dispatch(getTicketPriorities({currentPage, pageSize})); // refresh list
            navigate('/support/ticket-priority');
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
          { label: 'Priority', value: data.priority },
          { label: 'Active', value: data.active ? 'Yes' : 'No' },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
        <div className="flex justify-end">{renderActions(data.id)}</div>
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
      header: 'Priority',
      accessor: 'priority',
    },
    {
      header: 'Active',
      accessor: 'active',
      render: (value: number) => (value ? 'Yes' : 'No'),
    },
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb pageName="Ticket Priority List" />
      {isAdmin && (
        <div className="flex justify-end">
          <Button
            name="Add New Ticket Priority"
            icons={<PlusCircle />}
            onClick={() => navigate('/support/ticket-priority-create')}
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
          {ticketPriorityData && ticketPriorityData.length > 0 ? (
            <CustomTable columns={columns} data={ticketPriorityData} />
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>

        <div className="sm:hidden">
          {ticketPriorityData && ticketPriorityData.length > 0 ? (
            ticketPriorityData.map(renderMobileCard)
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>
      </div>
    </>
  );
};

export default TicketPriorityList;
