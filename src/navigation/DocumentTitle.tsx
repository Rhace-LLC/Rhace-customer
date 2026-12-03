import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

/**
 * Keeps the browser tab title in sync with the current route,
 * e.g. "Menu | Rhace".
 */

const APP_NAME = "Rhace";

const TITLES: [pattern: string, title: string][] = [
  ["/", "Home"],
  ["/login", "Login"],
  ["/signup", "Sign Up"],
  ["/forgot-password", "Forgot Password"],
  ["/resetpassword", "Reset Password"],
  ["/verify-email", "Verify Email"],
  ["/menu", "Menu"],
  ["/entertainment", "Entertainment"],
  ["/orders", "My Order"],
  ["/orders/active", "Active Orders"],
  ["/order-history", "Past Orders"],
  ["/bill-settlement", "Bill Summary"],
  ["/reservations", "Reservations"],
  ["/all-restaurants", "All Restaurants"],
  ["/view-restaurant/:id", "Restaurant"],
  ["/payments", "Payments"],
  ["/notifications", "Notifications"],
  ["/profile", "Profile"],
];

export function titleForPath(pathname: string): string {
  const hit = TITLES.find(([pattern]) =>
    matchPath({ path: pattern, end: true }, pathname)
  );
  return `${hit ? hit[1] : "Page Not Found"} | ${APP_NAME}`;
}

export function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = titleForPath(pathname);
  }, [pathname]);

  return null;
}

export default DocumentTitle;
