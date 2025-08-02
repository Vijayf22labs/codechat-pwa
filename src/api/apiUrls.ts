// Base URLs
export const BASE_API_URL = import.meta.env.VITE_REACT_APP_API_URL;

// Auth endpoints
export const AUTH_ENDPOINTS = {
  VERIFY_TOKEN: `${BASE_API_URL}/whatsapp/login/verify`,
  INTANCE_STATUS: `${BASE_API_URL}/whatsapp/init/status`,
};

// Message endpoints
export const MESSAGE_ENDPOINTS = {
  GET_MESSAGES: (status: string) =>
    `${BASE_API_URL}/whatsapp/schedules?status=${status}`,

  GET_MESSAGES_BY_RECEIVER: (receiver: string) =>
    `${BASE_API_URL}/whatsapp/schedules?status=pending&receiver=${receiver}`,
  DELETE_MESSAGE: (id: string) => `${BASE_API_URL}/whatsapp/schedule/${id}`,
  DELIVER_MESSAGE: `${BASE_API_URL}/whatsapp/deliver`,
  SCHEDULE_MESSAGE: `${BASE_API_URL}/whatsapp/schedule`,
  RESCHEDULE_MESSAGE: (id: string) => `${BASE_API_URL}/whatsapp/schedule/${id}`,
  VERIFY_USER: `${BASE_API_URL}/whatsapp/otp/verify`,
  ADD_USER_TO_LABEL: `${BASE_API_URL}/tags`,
  REMOVE_USER_FROM_LABEL: `${BASE_API_URL}/whatsapp/label`,
  GET_LABELS: `${BASE_API_URL}/whatsapp/labels`,
  GET_USERS_BY_LABEL: (label: string) =>
    `${BASE_API_URL}/whatsapp/label/${label}`,
};

// Cache names
export const CACHE_NAMES = {
  TOKEN_CACHE: "token-cache",
  MAIN_CACHE: "my-cache-v1",
};
