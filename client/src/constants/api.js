export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
  },
  USER: {
    PROFILE: '/users/profile',
  },
  CASES: {
    GET_ALL: '/cases',
    CREATE: '/cases',
    GET_BY_ID: (id) => `/cases/${id}`,
  }
};
