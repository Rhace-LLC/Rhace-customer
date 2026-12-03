import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getRestaurantProfile } from "@/api-services/restaurantProfile";
import { loadDiningSession } from "@/lib/diningSession";

export interface WelcomeRestaurant {
  name: string;
  logoUrl: string | null;
  tableNo: string;
}

/**
 * The restaurant (tenant) the visitor arrived at, for the pre-login welcome
 * dialog. The QR link (`?tid&rid&r&tno`) names it, the same source the
 * SetupProvider uses once signed in, with a saved dining session as fallback.
 * The name from the link shows immediately; the public profile then fills in
 * the canonical name and logo.
 */
export function useWelcomeRestaurant(): WelcomeRestaurant | null {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const saved = loadDiningSession()?.selection;

  const restaurantId = params.get("rid") || saved?.restaurantId || "";
  const linkName = params.get("r") || saved?.restaurantName || "";
  const tableNo = params.get("tno") || saved?.tableNo || "";

  const [profile, setProfile] = useState<{
    id: string;
    name: string;
    logoUrl: string | null;
  } | null>(null);

  useEffect(() => {
    if (!restaurantId) return;
    let cancelled = false;
    getRestaurantProfile(restaurantId)
      .then((res) => {
        if (!cancelled) {
          setProfile({ id: restaurantId, name: res.name, logoUrl: res.logo_url });
        }
      })
      .catch(() => {
        /* Profile is a nice-to-have here; the name from the link still shows. */
      });
    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  const fetched = profile?.id === restaurantId ? profile : null;
  const name = fetched?.name || linkName;
  if (!name) return null;

  return { name, logoUrl: fetched?.logoUrl ?? null, tableNo };
}
