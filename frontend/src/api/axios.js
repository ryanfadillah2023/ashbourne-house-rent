import axios from "axios";

// All requests go to /api (proxied to the Express server by Vite) and send the login cookie.
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || "Something went wrong";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
export const formatPrice = (amount) => rupiah.format(Number(amount || 0));

export const dashboardPath = (user) => {
  if (!user) return "/login";
  if (user.type === "Admin") return "/admin";
  if (user.type === "Owner") return "/owner";
  return "/renter";
};

export default api;
