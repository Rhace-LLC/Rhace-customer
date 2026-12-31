import { bookies_baseurl } from "./baseUrl";

/** `https://host` -> `wss://host`, `http://host` -> `ws://host`. */
export const socketUrl = (path: string) => `${bookies_baseurl.replace(/^http/, "ws")}${path}`;

/**
 * The live-update sockets authenticate with a Django session cookie, while REST
 * calls use a JWT. Set VITE_SESSION_COOKIES=true to have login, guest login and
 * logout send credentials so the browser keeps that cookie.
 *
 * Only turn it on once the API allows credentialed requests from this origin:
 * without that, the browser blocks those calls and nobody can sign in.
 */
export const sessionCookiesEnabled = import.meta.env.VITE_SESSION_COOKIES === "true";
