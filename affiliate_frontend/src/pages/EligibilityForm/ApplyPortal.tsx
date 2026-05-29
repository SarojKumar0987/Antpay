import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';
import Slider from 'react-slick';

import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import BankCardForm from '../../custom/BankCardForm';
import {
  clearProductDetails,
  getProductDetails,
} from '../../store/slices/Admin/getAllProductDetails';
import {
  clearLeadData,
  leadGetById,
} from '../../store/slices/leadGetByIdSlice';
import { AppDispatch, RootState } from '../../store/storeRout';
import { IMG_URL } from '../../util/siteConfig';
import { ArrowButton } from '../../custom/ArrowButton';
import Loader from '../../custom';
import toast from 'react-hot-toast';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import {
  clearUserProductUrlsData,
  getUserProductUrlsByUserId,
} from '../../store/slices/Admin/userProductUrlsSlice';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import ApplyAnotherCat from './ApplyAnotherCat';

type RootSelectorType = {
  productUrl: { success: boolean };
  userProductUrls: { data: any };
};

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

const ProductCard = ({
  data,
  onClick,
  isSelected,
}: {
  data: any;
  onClick: () => void;
  isSelected: boolean;
}) => (
  <div
    className={`bg-white dark:bg-gray-800 w-full h-56 rounded-2xl cursor-pointer shadow-md hover:shadow-lg transition-shadow duration-300 p-4 flex flex-col justify-center items-center text-center ${
      isSelected ? 'ring-2 ring-green-500' : ''
    }`}
    onClick={onClick}
  >
    <div className="w-24 h-24 mb-4 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
      <img
        src={`${IMG_URL}/${data?.product_logo}`}
        alt={data?.product_name}
        className="w-16 h-16 object-contain transition-transform duration-300 hover:scale-110"
      />
    </div>
    <h3 className="text-base font-semibold text-gray-800 dark:text-white">
      {data?.product_name}
    </h3>
  </div>
);

const ApplyPortal: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const selectedService = location.state?.data;

  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [productCategory, setProductCategory] = useState<any>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [isApplyAnotherCatModelOpen, setIsApplyAnotherCatOpen] =
    useState(false);

  const { productDetails, loading } = useSelector(
    (state: RootState) => state.productDetails,
  );

  const { data: leadData } = useSelector(
    (state: RootState) => state.leadGetByIdDetails,
  );

  const { productSubCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productSubCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productSubCategories,
  );

  const {
    productUrl: { success },
    userProductUrls: { data: userProductUrlsData },
  } = useSelector(
    (state: RootState): RootSelectorType => state as RootSelectorType,
  );

  const userDetails = JSON.parse(localStorage.getItem('userDetails') || '{}');
  const loggedInUserId = userDetails?.id || null;

  useEffect(() => {
    dispatch(getProductDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  useEffect(() => {
    if (id) dispatch(leadGetById(id));
    return () => {
      dispatch(clearLeadData());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (loggedInUserId) {
      dispatch(getUserProductUrlsByUserId());
    }
    return () => {
      dispatch(clearUserProductUrlsData());
    };
  }, [loggedInUserId]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cardServices =
    Array.isArray(productDetails) && Array.isArray(userProductUrlsData?.data)
      ? productDetails
          .map((item) => {
            // Try to find a match from userProductUrlsData
            const match = userProductUrlsData?.data?.find(
              (entry: any) => entry.product_id === item.id,
            );

            // If matched, use its fields; else fallback to item's custom_fields
            let customFields: any = {};

            if (match) {
              customFields = {
                url: match.portal_url,
                username: match.portal_username,
                password: match.portal_password,
              };
            } else {
              try {
                customFields = JSON.parse(item?.custom_fields || '{}');
              } catch (e) {
                customFields = {};
              }
            }

            return {
              ...item,
              customFields,
            };
          })
          .filter((item) => {
            const { url, username, password } = item.customFields;

            const isUrlOnly =
              url &&
              (!username || username.trim() === '') &&
              (!password || password.trim() === '');
            const hasAnyField = url || username || password;

            return (
              (item?.product_sub_category_id ===
                leadData?.product_sub_category_id ||
                selectedService?.product_sub_category_id ===
                  item?.product_sub_category_id) &&
              (isUrlOnly || item.application_format == 'form' || hasAnyField)
            );
          })
      : [];

  useEffect(() => {
    if (cardServices.length > 0) {
      setProductCategory(cardServices[0]?.category?.product_category);
    }
    if (
      Array.isArray(productSubCategoriesDetails) &&
      productSubCategoriesDetails.length > 0
    ) {
      const selectedSubCategory = productSubCategoriesDetails.find(
        (item: any) =>
          item.id === selectedCard?.product_sub_category_id ||
          item.id === leadData?.product_sub_category_id,
      );
      if (selectedSubCategory) {
        setProductCategory(selectedSubCategory?.sub_category);
      }
    }
  }, [cardServices, leadData, productSubCategoriesDetails, selectedCard]);

  if (loading) {
    return <Loader />;
  }
  const visibleCards = getVisibleCards(windowWidth);
  const sliderSettings = getSliderSettings(visibleCards, cardServices.length);

  const handleRegister = (values: any) => {
    try {
      const selected = cardServices?.find(
        (item: any) => item.product_name === values.selectedCard,
      );

      if (!selected) {
        toast.error('Selected card not found.');
        return;
      }

      const portalData = userProductUrlsData?.data?.find(
        (item: any) => item.product_id === selected.id,
      );

      const loginUrl = portalData?.portal_url;

      if (loginUrl) {
        window.open(loginUrl, '_blank'); // Open in new tab
      } else {
        toast.error('Login URL not found for this product.');
      }
    } catch (err) {
      console.error('Failed to open login URL:', err);
      toast.error('Something went wrong. Please try again.');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <Breadcrumb
        pageName={`Apply For ${
          selectedService?.sub_category || productCategory
        }`}
      />
      <div className="place-items-end mt-6">
        <Button
          name="Apply Another Category"
          icons={<FaPlusCircle />}
          onClick={() => setIsApplyAnotherCatOpen(true)}
        />
      </div>
      <section className="bg-gray-100 dark:bg-gray-900 py-10">
        <div className="max-w-[90rem] mx-auto px-4 md:px-8">
          {cardServices.length > 0 ? (
            <>
              <Slider {...sliderSettings}>
                {cardServices.map((card) => (
                  <div key={card?.id} className="px-2">
                    <ProductCard
                      data={card}
                      onClick={() => setSelectedCard(card)}
                      isSelected={selectedCard?.id === card?.id}
                    />
                  </div>
                ))}
              </Slider>

              <BankCardForm
                cardServices={cardServices}
                selectedCard={selectedCard}
                initialValues={{ selectedCard: selectedCard?.id || '' }}
                handleRegister={handleRegister}
                userProductUrlsData={userProductUrlsData.data || []}
              />
            </>
          ) : (
            <div className="text-center text-gray-700 dark:text-gray-300 mt-10">
              <p className="text-xl font-semibold">
                Thank you for your interest. Our expert will call you soon.{' '}
              </p>
            </div>
          )}
        </div>
      </section>
      {isApplyAnotherCatModelOpen && (
        <ApplyAnotherCat
          closeModal={() => {
            setIsApplyAnotherCatOpen(false);
            dispatch(getProductDetails());
            dispatch(getProductSubCategoriesDetails());
            if (id) dispatch(leadGetById(id));
          }}
          id={id}
        />
      )}
    </>
  );
};

export default ApplyPortal;
