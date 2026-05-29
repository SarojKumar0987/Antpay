import React from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearCompletedLearningList,
  getCompletedLearning,
} from '../../store/slices/Admin/Learnings/getCompletedLearning';
import Loader from '../../custom';
import CustomTable from '../../custom/CustomTable';
import { getRoleTitle, maskEmail } from '../../util/commonUtilityFunction';

const LearningStatus: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { completedLearnings, loading, error } = useSelector(
    (state: RootState) => state.getCompletedLearning,
  );

  const roleTitle = getRoleTitle();

  React.useEffect(() => {
    dispatch(getCompletedLearning());
    return () => {
      dispatch(clearCompletedLearningList());
    };
  }, [dispatch]);

  const renderMobileCard = (data: any, idx: number) => {
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-500"
      >
        {[
          { label: 'Full Name', value: data?.user?.full_name || 'N/A' },
          {
            label: 'Buddy Type',
            value:
              data?.user?.buddy_type === '1'
                ? 'Buddy'
                : data?.user?.buddy_type === '2'
                ? 'Bizbuddy'
                : data?.user?.buddy_type === '3'
                ? 'Bizbuddy executive'
                : 'N/A',
          },
          { label: 'Email', value: roleTitle === 'Admin' ? data?.user?.email || "N/A" : maskEmail(data?.user?.email) || "N/A" },
          { label: 'Title', value: data?.timing_title || "N/A" },
          { label: 'Category', value: data?.product_category_name || "N/A" },
          { label: 'Status', value: data?.status || "N/A" },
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

  const columns = [
    {
      header: 'Full Name',
      accessor: 'full_name',
      render: (_: any, row: any) => row?.user?.full_name || '',
    },
    {
      header: 'Buddy Type',
      accessor: 'buddy_type',
      render: (_: any, row: any) =>
        row?.user?.buddy_type === '1'
          ? 'Buddy'
          : row?.user?.buddy_type === '2'
          ? 'Bizbuddy'
          : row?.user?.buddy_type === '3'
          ? 'Bizbuddy Executive'
          : 'N/A',
    },
    {
      header: 'Email',
      accessor: 'email',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row?.user?.email || '' : maskEmail(row?.user?.email) || '',
    },
    {
      header: 'Title',
      accessor: 'timing_title',
    },
    {
      header: 'Category',
      accessor: 'product_category_name',
    },
    {
      header: 'Status',
      accessor: 'status',
    },
  ];

  if (loading) {
    return <Loader />;
  }

  console.log('completed Learning: ', completedLearnings);
  return (
    <>
      <Breadcrumb pageName="Completed Learning" />
      <div className="flex flex-col gap-10">
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {completedLearnings && completedLearnings.length > 0 ? (
            <CustomTable columns={columns} data={completedLearnings} />
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>

        <div className="sm:hidden">
                {completedLearnings && completedLearnings.length > 0 ? (
                  completedLearnings.map(renderMobileCard)
                ) : (
                  <div className="text-center text-gray-500 py-8">No data found</div>
                )}
              </div>
      </div>
    </>
  );
};

export default LearningStatus;
