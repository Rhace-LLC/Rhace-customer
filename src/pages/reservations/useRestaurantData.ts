import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "@/contexts/AuthContext";
import { parseError } from "@/api-services/utils/parseError";
import {
  updateRestaurantData,
  updateRestaurantTotal,
} from "@/store/restaurants_slice";
import { listRestaurantProfiles } from "@/api-services/restaurantProfile";

/**
 * Store key for the FULL restaurant list. `/restaurants/list/` isn't
 * paginated (it ignores page params and returns everything), so the list is
 * fetched once and pages are cut client-side.
 */
export const RESTAURANT_LIST_KEY = "all";

export function useRestaurantData() {
  const dispatch = useDispatch();
  const auth = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch all restaurants for this user's first restaurant or account
      const res = await listRestaurantProfiles(auth.token);

      const list = Array.isArray(res) ? res : [];
      dispatch(updateRestaurantData({ key: RESTAURANT_LIST_KEY, data: list }));
      dispatch(updateRestaurantTotal({ total: list.length }));
    } catch (err) {
      console.error(err);
      setError(parseError(err) || "Failed to fetch restaurants.");
    } finally {
      setLoading(false);
    }
  }, [auth, dispatch]);

  return {
    loading,
    error,
    fetchAllData,
  };
}
