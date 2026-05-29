import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Slider from 'react-slick';
import { useDispatch, useSelector } from 'react-redux';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import { AppDispatch, RootState } from '../../store/storeRout';
import { IMG_URL } from '../../util/siteConfig';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { ArrowButton } from '../../custom/ArrowButton';
import {
  clearCommonCategoryAllocation,
  getCommonCategoryAllocationById,
} from '../../store/slices/getCommonCategoryAllocations';
import Notice from '../../custom/Notice';
import Loader from '../../custom';

const getVisibleCards = (width: number) =>
  width >= 1024 ? 5 : width >= 768 ? 3 : 1;

const getSliderSettings = (visibleCards: number, itemLength: number) => ({
  dots: false,
  infinite: itemLength > visibleCards,
  speed: 600,
  slidesToShow: Math.min(visibleCards, itemLength),
  slidesToScroll: 1,
  autoplay: itemLength > 1,
  autoplaySpeed: 3000,
  pauseOnHover: true,
  nextArrow: <ArrowButton direction="right" />,
  prevArrow: <ArrowButton direction="left" />,
  responsive: [
    { breakpoint: 1280, settings: { slidesToShow: Math.min(5, itemLength) } },
    { breakpoint: 1024, settings: { slidesToShow: Math.min(3, itemLength) } },
    { breakpoint: 768, settings: { slidesToShow: Math.min(2, itemLength) } },
    { breakpoint: 480, settings: { slidesToShow: 1 } },
  ],
});

const Card = ({ data, onClick }: { data: any; onClick: () => void }) => (
  <div
    className="bg-white dark:bg-gray-800 w-full h-56 rounded-2xl cursor-pointer shadow-md hover:shadow-lg transition-shadow duration-300 p-4 flex flex-col justify-center items-center text-center"
    onClick={onClick}
  >
    <div className="w-24 h-24 mb-4 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
      <img
        src={`${IMG_URL}/${data?.logo}`}
        alt={data.sub_category}
        className="w-16 h-16 object-contain transition-transform duration-300 hover:scale-110"
      />
    </div>
    <h3 className="text-base font-semibold text-gray-800 dark:text-white">
      {data.sub_category}
    </h3>
  </div>
);

const Services = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const { productCategoriesDetails, loading: loadingCategories } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );
  const { productSubCategoriesDetails, loading: loadingSubCategories } =
    useSelector(
      (
        state: RootState,
      ): {
        productSubCategoriesDetails: any;
        loading: boolean;
        error: string | null;
      } => state.productSubCategories,
    );

  const { allocation, loading: loadingAllocations } = useSelector(
    (
      state: RootState,
    ): {
      allocation: any;
      loading: boolean;
      error: string | null;
    } => state.categoryAllocationsCommon,
  );

  const filteredAllocatedData =
    Array.isArray(productCategoriesDetails) &&
    allocation?.allocated_product_categories
      ? productCategoriesDetails.filter((item: any) =>
          allocation.allocated_product_categories.includes(item.id),
        )
      : [];

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  const buddyType = localStorage.getItem('buddy_type');

  let userId: string | null = null;

  if (buddyType == '3') {
    userId = localStorage.getItem('parent_id');
  } else if (buddyType == '1' || buddyType == '2') {
    userId = localStorage.getItem('id');
  }

  useEffect(() => {
    if (userId) {
      dispatch(getCommonCategoryAllocationById(userId));
    }
    return () => {
      dispatch(clearCommonCategoryAllocation());
    };
  }, [userId]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleClick = (data: any) =>
    navigate('/services/lead-entry', { state: { data } });

  const visibleCards = getVisibleCards(windowWidth);

  return (
    <>
      <Breadcrumb pageName="Services" />

      {loadingCategories || loadingSubCategories || loadingAllocations ? (
        <Loader />
      ) : filteredAllocatedData && filteredAllocatedData.length > 0 ? (
        filteredAllocatedData?.map((category: any) => {
          const subCategories =
            (productSubCategoriesDetails &&
              productSubCategoriesDetails?.filter(
                (sub: any) => sub.product_category_id === category?.id,
              )) ||
            [];

          const showSlider = subCategories.length > visibleCards;

          return (
            <section
              key={category?.id}
              className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900"
            >
              <h2 className="text-title-md2 font-semibold text-black dark:text-white mb-6">
                {category?.product_category}
              </h2>

              {showSlider ? (
                <Slider
                  {...getSliderSettings(visibleCards, subCategories.length)}
                >
                  {subCategories.map((data: any) => (
                    <div key={data.id} className="px-2">
                      <Card data={data} onClick={() => handleClick(data)} />
                    </div>
                  ))}
                </Slider>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {subCategories.map((data: any) => (
                    <Card
                      key={data.id}
                      data={data}
                      onClick={() => handleClick(data)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      ) : (
        <Notice
          type="warning"
          message="Service not allocated to current user. Please request allocation from
          admin via the Support section."
        />
      )}
    </>
  );
};

export default Services;
