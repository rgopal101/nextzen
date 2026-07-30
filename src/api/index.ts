/**
 * PHP API base URL.
 * Set VITE_API_BASE_URL in .env to your hosted API, e.g.
 *   VITE_API_BASE_URL="https://yourdomain.com/api"
 */
export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api";

export const endpoints = {
  login: `${API_BASE}/auth/login`,
  register: `${API_BASE}/auth/register`,
  me: `${API_BASE}/auth/me`,
  forgotPassword: `${API_BASE}/auth/forgot-password`,
  resetPassword: `${API_BASE}/auth/reset-password`,
  changePassword: `${API_BASE}/auth/change-password`,
  users: `${API_BASE}/users`,
  upload: `${API_BASE}/upload`,
  backup: `${API_BASE}/backup`,
  contact: `${API_BASE}/contact`,
  sendInvoice: `${API_BASE}/invoices/send`,
  settings: `${API_BASE}/settings`,
  health: `${API_BASE}/health`,
  dashboardStats: `${API_BASE}/dashboard/stats`,
  table: (name: string) => `${API_BASE}/table/${name}`,
};

export default endpoints;
