import React, { useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { PlusCircle } from 'lucide-react';
import Button from '../../custom/Button';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import CustomPagination from '../../custom/CustomPagination';
import CustomTable from '../../custom/CustomTable';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearLearningList,
  getLearningList,
} from '../../store/slices/Admin/Learnings/getAllLearnings';
import { deleteLMSLearning } from '../../store/slices/Admin/Learnings/deleteLMSLearning';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import Loader from '../../custom';
import FileViewer from '../../custom/CustomVideoPlayer';
import { getIsAdmin, getRoleTitle } from '../../util/commonUtilityFunction';
import { getLearningById } from '../../store/slices/Admin/Learnings/getLearningById';

const AllLearnings: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [previewVideoPath, setPreviewVideoPath] = React.useState<string | null>(
    null,
  );
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const { videos, loading, error } = useSelector(
    (state: RootState) => state.getLMSdataAdmin,
  );

  const { data: learningDetails } = useSelector(
      (state: RootState) => state.getLearningById,
    );

  const isAdmin = getIsAdmin();

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getLearningList({currentPage, pageSize}));
    return () => {
      dispatch(clearLearningList());
    };
  }, [dispatch, currentPage, pageSize]);

  const learningData: any = videos?.data || [];
  const totalPages: number = videos?.last_page ? Number(videos.last_page) : 1;

  const handleEdit = (id: number) => {
    console.log('Edit video with ID:', id);
    navigate(`/learning/update/${id}`);
  };

  const handleDelete = (id: number) => {
    dispatch(deleteLMSLearning(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        dispatch(getLearningList({currentPage, pageSize}));
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
    // Dispatch delete action here
  };

  const handlePreview = (filePath: string) => {
    console.log('file path', filePath);
    setPreviewVideoPath(filePath);
  };

  const handleUserPreview = (id: number) => {
    dispatch(getLearningById(id));
    const filePath = learningDetails?.file;
    if(filePath){
      setPreviewVideoPath(filePath);
    }
  };

 const renderActions = (id: number) => {
  const actions = roleTitle === 'Admin' || roleTitle === 'Support Executive' ? ['edit', 'delete', 'preview'] : ['preview'];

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
            } else if (action === 'preview') {
              if (isAdmin) {
                const file = learningData.find((v: any) => v.id.toString() === id.toString())?.file;
                if (file) {
                  handlePreview(file);
                } else {
                  console.warn('No video file found for this ID');
                }
              } else {
                handleUserPreview(id);
              }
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
          { label: 'Video Name', value: data.title },
          { label: 'Duration', value: data.duration },
          { label: 'Category', value: data.product_category_name },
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
      header: 'Video Name',
      accessor: 'title',
    },
    {
      header: 'Duration',
      accessor: 'duration',
    },
    {
      header: 'Category',
      accessor: 'product_category_name',
    },
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb pageName="All Learnings" />
      {isAdmin && (
        <div className="flex justify-end">
          <Button
            name="Add New Learning"
            icons={<PlusCircle />}
            onClick={() => navigate('/learning/add')}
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
          {learningData && learningData.length > 0 ? (
            <CustomTable columns={columns} data={learningData} />
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>

        <div className="sm:hidden">
          {learningData && learningData.length > 0 ? (
            learningData.map(renderMobileCard)
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>
      </div>
      {previewVideoPath && (
        <FileViewer
          filePath={previewVideoPath}
          onClose={() => setPreviewVideoPath(null)}
        />
      )}
    </>
  );
};

export default AllLearnings;
