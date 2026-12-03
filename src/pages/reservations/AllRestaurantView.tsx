import { RootState } from "@/store/store";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RESTAURANT_LIST_KEY, useRestaurantData } from "./useRestaurantData";
import { ContentHOC } from "@/components/nocontent";
import { Pagination } from "@/components/pagination";
import { pageCount, slicePage } from "@/components/pagination/paginate";
import RestaurantCard from "./RestaurantView";
import { useNavigate } from "react-router-dom";

/** Divisible by 1, 2, 3 and 4 so every grid row stays full. */
const PAGE_SIZE = 12;

export const AllRestaurantsView: React.FC = () => {
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  const dataStore = useSelector((state: RootState) => state.restaurants);
  const allData = dataStore.data;

  const { fetchAllData, loading, error } = useRestaurantData();

  // The API returns every restaurant in one go: fetch once, page locally.
  const allRestaurants = allData[RESTAURANT_LIST_KEY];
  useEffect(() => {
    if (!allRestaurants) fetchAllData();
  }, [allRestaurants, fetchAllData]);

  const totalPages = pageCount(allRestaurants?.length ?? 0, PAGE_SIZE);
  const toShow = slicePage(allRestaurants ?? [], page, PAGE_SIZE);

  // Keep the page valid if the list shrinks after a refresh.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const goToPage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="p-4 pt-10">
        <h1 className="text-2xl font-bold text-gray-900">
          Discover Amazing Restaurants
        </h1>
        <p className="mt-1 text-sm text-gray-600 sm:text-base">
          Browse curated dining spots, explore menus, and find the perfect place
          to enjoy your next meal.
        </p>
      </div>
      <div className="p-4">
        <ContentHOC
          loading={loading}
          error={!!error}
          noContent={toShow.length === 0}
          loadingText="Fetching Restaurants..."
          noContentMessage="No Restaurants Found"
          noContentBtnText="Reload"
          noContentAction={fetchAllData}
          errMessage={error || undefined}
          actionFn={fetchAllData}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {toShow.map((restaurant, index) => (
              <div key={index}>
                <RestaurantCard
                  restaurant={restaurant}
                  onRestaurantView={() =>
                    navigate(`/view-restaurant/${restaurant.id}`)
                  }
                />
              </div>
            ))}
          </div>
        </ContentHOC>
      </div>

      <div className="py-[15px]" />
      {/* Pagination */}
      <div className="px-5">
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={goToPage}
        />
      </div>
      <div className="py-[60px]" />
    </>
  );
};
