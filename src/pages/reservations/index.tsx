import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAuth } from "@/contexts/AuthContext";
import { getReservations } from "@/api-services/order.service";
//import { updateReservationData } from "@/store/reservation.slice";
import { parseError } from "@/api-services/utils/parseError";
import { ContentHOC } from "@/components/nocontent";
import CreateReservationPrompt from "./createReservationPrompt";
import { Pagination } from "@/components/pagination";
import { pageCount, slicePage } from "@/components/pagination/paginate";
import {
  updateReservationData,
  updateReservationTotal,
} from "@/store/reservation.slice";
import RenderReservationCards from "./RenderReservationTable";
import { useNavigate } from "react-router-dom";

/** `/orders/reservations/` returns everything; the list lives under one key. */
const RESERVATION_LIST_KEY = "all";
const PAGE_SIZE = 8;

export function ReservationsPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const dispatch = useDispatch();
  const [page, setPage] = useState(1);

  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const dataStore = useSelector((state: RootState) => state.reservations);
  const allData = dataStore.data;

  // ========== API Calls ==========
  const fetchAllData = async () => {
    try {
      setFetchLoading(true);
      setFetchError("");
      // `/orders/reservations/` returns every reservation (a plain array), so
      // keep the full list under one key and page it locally.
      const res = await getReservations(auth.token);
      const list = Array.isArray(res) ? res : [];
      dispatch(updateReservationData({ key: RESERVATION_LIST_KEY, data: list }));
      dispatch(updateReservationTotal({ data_total: list.length }));
    } catch (error) {
      setFetchError(parseError(error) || "Failed to fetch ");
    } finally {
      setFetchLoading(false);
    }
  };

  // Normal Mode
  const allReservations = allData[RESERVATION_LIST_KEY];
  const totalPages = pageCount(allReservations?.length ?? 0, PAGE_SIZE);
  const toShow = useMemo(
    () => slicePage(allReservations ?? [], page, PAGE_SIZE),
    [allReservations, page]
  );

  // Keep the page valid if the list shrinks (e.g. a cancelled reservation).
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchAllData();
    }
  }, [auth]);

  const handleStartNewReservation = () => {
    navigate("/all-restaurants");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className={`space-y-6 p-4 pt-10`}>
        <section>
          <CreateReservationPrompt onStart={handleStartNewReservation} />
          <div className="py-2" />

          {/* Upcoming Reservations */}
          <h3 className="text-lg font-semibold tracking-tighter">
            My Reservations
          </h3>

          <ContentHOC
            loading={fetchLoading}
            error={!!fetchError}
            noContent={toShow.length === 0}
            loadingText="Fetching Your Reservations. Please wait..."
            noContentMessage="No Reservations Found"
            noContentBtnText="Reload"
            noContentAction={fetchAllData}
            errMessage={fetchError}
            actionFn={fetchAllData}
          >
            <RenderReservationCards data={toShow} />
          </ContentHOC>
          <Pagination
            totalPages={totalPages}
            currentPage={page}
            onPageChange={(p) => {
              setPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </section>
      </div>
    </div>
  );
}
