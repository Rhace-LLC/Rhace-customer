import { getConfig } from "./utils/reqConfig";
import { bookiesAxiosInstance } from "./utils/baseUrl";

export interface CreateOrderPayload {
  customer_id: string;
  order_type: string;
  table_id?: string;
  items: OrderItem[];
  status: string;
  waiter_id?: string;
  customer_name?: string;
  address?: string;
  customer_phone?: string;
  driver?: string;
}

export interface UpdateOrderPayload {
  customer?: string;
  order_type?: string;
  table?: string;
  items?: number[];
  total_price?: string;
  status?: string;
  waiter?: string;
  customer_name?: string;
  address?: string;
  customer_phone?: string;
  driver?: string;
  delay_reason?: string;
}

export interface BulkStatusPayload {
  order_ids: number[];
  status: string;
}

export interface MenuCategory {
  id: number;
  restaurant: string;
  restaurant_name: string;
  name: string;
  description: string;
  image: string;
  image_url: string;
  items_count: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant: string;
  restaurant_name: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: string;
  ingredients: {
    inventory_item: number;
    quantity: number;
  }[];
  display_ingredients: string[];
  allergens: string[];
  image_url: string;
  prep_time: string;
  created: string;
  updated: string;
  available: boolean;
  is_special: boolean;
}

export interface OrderItem {
  id: number;
  menu_item_name: string;
  quantity: number;
  price: string;
  menu_item_id: string;
}

export type PaymentStatus = "pending" | "paid" | "failed";

export type OrderStatus =
  | "received"
  | "paid"
  | "preparing"
  | "ready"
  | "served"
  | "delivered"
  | "completed"
  | "cancelled";

export interface Order {
  id: number;
  customer: string;
  customer_name_display: string;
  restaurant_name: string;
  restaurant_id: string;
  paid_by: string | null;
  paid_by_name: string | null;
  group: string | null;
  order_type: "dine-in" | "takeaway" | "delivery";
  table: string;
  table_number: string;
  items: OrderItem[];
  total_price: string;
  status: OrderStatus;
  waiter: string | null;
  waiter_name: string | null;
  /** Set by the back office when a waiter confirms the order. Payment is only
   * offered once this is true (see pages/orders/waiterConfirmation.ts). */
  waiter_confirmed?: boolean;
  customer_name: string;
  address: string;
  customer_phone: string;
  driver: string | null;
  driver_name: string | null;
  delay_reason: string | null;
  created_at: string;
  payment: PaymentStatus;
  payment_reference: string | null;
  estimated_wait_minutes: number;
  ready_at: string | null;
  paid_at: string | null;
  is_paid: boolean;
}

// ---------------- Reservations ----------------
export type GetReservationResponse = ReservationItem[];

export interface Customer {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  restaurant: string | null;
  restaurant_name: string | null;
  is_verified: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  owner: string;
  owner_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  description: string;
  logo: string | null;
  cuisine_type: string;
  subscription_plan: string;
  is_active: boolean;
  trial_ends_at: string;
  subscription_ends_at: string | null;
  access_url: string;
  access_token_url: string;
  is_subscription_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CancelledBy {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  restaurant: string | null;
  restaurant_name: string | null;
  is_verified: boolean;
}

export interface ReservationItem {
  id: number;
  order: any | null;
  customer: Customer;
  party_size: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm:ss
  restaurant: Restaurant;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  cancellation_reason?: string | null;
  cancelled_by?: CancelledBy | null;
}

export interface ReservationCreationResponse {
  id: number;
  order: any | null;
  customer: Customer;
  party_size: number;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm:ss"
  restaurant: Restaurant;
  status: string;
}

export interface Diner {
  customer_id: string;
  customer_name: string;
  order_count: number;
  total_amount: number;
  order_ids: number[];
}

export interface OrderItem {
  id: number;
  menu_item_name: string;
  menu_item_id: string;
  quantity: number;
  price: string;
}

export interface TableOrderData {
  table_id: string;
  table_number: string;
  orders: Order[];
  total_amount: number;
  diners: Diner[];
}

export interface GetActiveTableOrderResponse {
  status: "success";
  data: TableOrderData;
}

export interface ActiveOrderResponse {
  status: "success";
  count: number;
  orders: Order[];
}

export interface UnpaidOrdersResponse {
  count: number;
  total_pending_amount: string;
  orders: Order[];
}

// ---------------- Orders ----------------

// GET /orders/
const getOrders = async (token?: string): Promise<Order[]> => {
  const config = getConfig(`/orders/`, "GET", token);
  return bookiesAxiosInstance(config);
};

const assignTable = async (
  order_id: number,
  data: UpdateOrderPayload,
  token?: string
) => {
  const config = getConfig(
    `/orders/${order_id}/assign-table/`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// POST /orders/{order_id}/cancel/
const cancelOrder = async (
  order_id: number,
  data: UpdateOrderPayload,
  token?: string
) => {
  const config = getConfig(`/orders/${order_id}/cancel/`, "POST", token, data);
  return bookiesAxiosInstance(config);
};

// GET /orders/order/{id}/

// POST /orders/{order_id}/cancel/
const getOrdersById = async (
  order_id: number,
  token?: string
): Promise<Order> => {
  const config = getConfig(
    `/orders/order/${order_id}/`,
    "GET",
    token,
    undefined
  );
  return bookiesAxiosInstance(config);
};

// GET /orders/{order_id}/queue/
const getOrderQueue = async (order_id: number, token?: string) => {
  const config = getConfig(`/orders/${order_id}/queue/`, "GET", token);
  return bookiesAxiosInstance(config);
};

// POST /orders/{order_id}/update-status/
const updateOrderStatus = async (
  order_id: number,
  data: UpdateOrderPayload,
  token?: string
) => {
  const config = getConfig(
    `/orders/${order_id}/update-status/`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// POST /orders/bulk-status-update/
const bulkUpdateStatus = async (data: BulkStatusPayload, token?: string) => {
  const config = getConfig(`/orders/bulk-status-update/`, "POST", token, data);
  return bookiesAxiosInstance(config);
};

// POST /orders/create/
const createOrder = async (
  data: CreateOrderPayload,
  token?: string
): Promise<any> => {
  const config = getConfig(`/orders/create/`, "POST", token, data);
  return bookiesAxiosInstance(config);
};

// ---------------- Delivery Confirmation ----------------

// GET /orders/order/{order_id}/confirm-delivery/token={token}
const confirmDeliveryGet = async (
  order_id: number,
  confirmation_token: string,
  token?: string
) => {
  const config = getConfig(
    `/orders/order/${order_id}/confirm-delivery/token=${confirmation_token}`,
    "GET",
    token
  );
  return bookiesAxiosInstance(config);
};

// POST /orders/order/{order_id}/confirm-delivery/token={token}
const confirmDeliveryPost = async (
  order_id: number,
  confirmation_token: string,
  data: UpdateOrderPayload,
  token?: string
) => {
  const config = getConfig(
    `/orders/order/${order_id}/confirm-delivery/token=${confirmation_token}`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// ---------------- Newly Added Delivery Endpoints ----------------

// GET /orders/orders/{order_id}/confirm-delivery/
const confirmDeliveryGetNoToken = async (order_id: number, token?: string) => {
  const config = getConfig(
    `/orders/orders/${order_id}/confirm-delivery/`,
    "GET",
    token
  );
  return bookiesAxiosInstance(config);
};

// POST /orders/orders/{order_id}/confirm-delivery/
const confirmDeliveryPostNoToken = async (
  order_id: number,
  data: UpdateOrderPayload,
  token?: string
) => {
  const config = getConfig(
    `/orders/orders/${order_id}/confirm-delivery/`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// GET /orders/orders/{order_id}/wait-time/
const getOrderWaitTime = async (order_id: number, token?: string) => {
  const config = getConfig(
    `/orders/orders/${order_id}/wait-time/`,
    "GET",
    token
  );
  return bookiesAxiosInstance(config);
};

// POST /orders/orders/bulk-confirm-delivery/
const bulkConfirmDelivery = async (
  data: { order_ids: number[] },
  token?: string
) => {
  const config = getConfig(
    `/orders/orders/bulk-confirm-delivery/`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// ---------------- Assignment Endpoints ----------------

// POST /orders/assign-driver/
const assignDriver = async (data: UpdateOrderPayload, token?: string) => {
  const config = getConfig(`/orders/assign-driver/`, "POST", token, data);
  return bookiesAxiosInstance(config);
};

// POST /orders/assign-waiter/
const assignWaiter = async (data: UpdateOrderPayload, token?: string) => {
  const config = getConfig(`/orders/assign-waiter/`, "POST", token, data);
  return bookiesAxiosInstance(config);
};

// GET /orders/reservations/
const getReservations = async (
  token?: string
): Promise<GetReservationResponse> => {
  const config = getConfig(`/orders/reservations/`, "GET", token);
  return bookiesAxiosInstance(config);
};

// GET /orders/reservations/{id}/
const getReservationById = async (id: number, token?: string) => {
  const config = getConfig(`/orders/reservations/${id}/`, "GET", token);
  return bookiesAxiosInstance(config);
};

// PUT /orders/reservations/{id}/
const updateReservationPut = async (id: number, data: any, token?: string) => {
  const config = getConfig(`/orders/reservations/${id}/`, "PUT", token, data);
  return bookiesAxiosInstance(config);
};

// PATCH /orders/reservations/{id}/
const updateReservationPatch = async (
  id: number,
  data: any,
  token?: string
) => {
  const config = getConfig(`/orders/reservations/${id}/`, "PATCH", token, data);
  return bookiesAxiosInstance(config);
};

// DELETE /orders/reservations/{id}/
const deleteReservation = async (id: number, token?: string) => {
  const config = getConfig(`/orders/reservations/${id}/`, "DELETE", token);
  return bookiesAxiosInstance(config);
};

// PUT /orders/reservations/{id}/cancel/
const cancelReservation = async (id: number, token?: string) => {
  const config = getConfig(`/orders/reservations/${id}/cancel/`, "PUT", token);
  return bookiesAxiosInstance(config);
};

// PUT /orders/reservations/{id}/status-update/
const updateReservationStatus = async (
  id: number,
  data: any,
  token?: string
) => {
  const config = getConfig(
    `/orders/reservations/${id}/status-update/`,
    "PUT",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// PUT /orders/reservations/{id}/update
const reservationUpdatePut = async (id: number, data: any, token?: string) => {
  const config = getConfig(
    `/orders/reservations/${id}/update`,
    "PUT",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// PATCH /orders/reservations/{id}/update
const reservationUpdatePatch = async (
  id: number,
  data: any,
  token?: string
) => {
  const config = getConfig(
    `/orders/reservations/${id}/update`,
    "PATCH",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};
// POST /orders/reservations/create/
const createReservation = async (
  restaurant_id: string,
  data: any,
  token?: string
): Promise<ReservationCreationResponse> => {
  const config = getConfig(
    `/orders/reservations/create/${restaurant_id}/`,
    "POST",
    token,
    data
  );
  return bookiesAxiosInstance(config);
};

// GET /orders/table-reservation/{table_id}/
const getTableReservation = async (table_id: number, token?: string) => {
  const config = getConfig(
    `/orders/table-reservation/${table_id}/`,
    "GET",
    token
  );
  return bookiesAxiosInstance(config);
};

export interface GetAllRestaurantsResponse {
  data: Restaurant[];
}
// GET /orders/reservations/all-restaurant
const getAllRestaurants = async (
  token?: string
): Promise<GetAllRestaurantsResponse> => {
  const config = getConfig(`/orders/reservations/all-restaurant`, "GET", token);
  return bookiesAxiosInstance(config);
};

// GET /orders/reservations/all-restaurant
const getTableOrder = async (
  table_id: string,
  token?: string
): Promise<any> => {
  const config = getConfig(`/orders/table/${table_id}/`, "GET", token);
  return bookiesAxiosInstance(config);
};

// GET /orders/reservations/all-restaurant
const getActiveOrder = async (token?: string): Promise<ActiveOrderResponse> => {
  const config = getConfig(`/orders/active/`, "GET", token);
  return bookiesAxiosInstance(config);
};

// GET /orders/reservations/all-restaurant
const getUnpaidOrder = async (
  token?: string
): Promise<UnpaidOrdersResponse> => {
  const config = getConfig(`/orders/pending-payment/`, "GET", token);
  return bookiesAxiosInstance(config);
};
// PUT /orders/{order_id}/add-items/
interface AddItemsBody {
  items: {
    menu_item_id: string;
    quantity: number;
  }[];
}

const addItemsToOrder = async (
  orderId: number,
  body: AddItemsBody,
  token?: string
) => {
  const config = getConfig(`/orders/${orderId}/add-items/`, "PUT", token, body);
  return bookiesAxiosInstance(config);
};
// PUT /orders/{order_id}/remove-items/
interface RemoveItemsBody {
  items: number[]; // IDs of the items to remove
}

const removeItemsFromOrder = async (
  orderId: number,
  body: RemoveItemsBody,
  token?: string
) => {
  const config = getConfig(
    `/orders/${orderId}/remove-items/`,
    "PUT",
    token,
    body
  );
  return bookiesAxiosInstance(config);
};

// ---------------- Export ----------------
export {
  getOrdersById,
  getOrders,
  assignTable,
  cancelOrder,
  getOrderQueue,
  updateOrderStatus,
  bulkUpdateStatus,
  createOrder,
  confirmDeliveryGet,
  confirmDeliveryPost,
  confirmDeliveryGetNoToken,
  confirmDeliveryPostNoToken,
  getOrderWaitTime,
  bulkConfirmDelivery,
  assignDriver,
  assignWaiter,
  getReservations,
  getReservationById,
  updateReservationPut,
  updateReservationPatch,
  deleteReservation,
  cancelReservation,
  updateReservationStatus,
  reservationUpdatePut,
  reservationUpdatePatch,
  createReservation,
  getTableReservation,
  getAllRestaurants,
  getTableOrder,
  getActiveOrder,
  getUnpaidOrder,
  addItemsToOrder,
  removeItemsFromOrder,
};
