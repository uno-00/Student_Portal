// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    STUDENT_REGISTER: '/auth/student/register',
    STUDENT_LOGIN: '/auth/student/login',
    ADMIN_LOGIN: '/auth/admin/login',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  
  // Students
  STUDENTS: {
    LIST: '/students',
    GET: (id) => `/students/${id}`,
    UPDATE: (id) => `/students/${id}`,
    APPROVE: (id) => `/students/${id}/approve`,
    REJECT: (id) => `/students/${id}/reject`,
    DELETE: (id) => `/students/${id}`,
    STATS: '/students/stats/overview',
  },
  
  // Grades
  GRADES: {
    LIST: '/grades',
    GET: (id) => `/grades/${id}`,
    CREATE: '/grades',
    UPDATE: (id) => `/grades/${id}`,
    PUBLISH: (id) => `/grades/${id}/publish`,
    DELETE: (id) => `/grades/${id}`,
    STUDENT_GRADES: (studentId) => `/grades/student/${studentId}`,
    STATS: '/grades/stats/overview',
  },
  
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notifications',
    GET: (id) => `/notifications/${id}`,
    CREATE: '/notifications',
    UPDATE: (id) => `/notifications/${id}`,
    SEND: (id) => `/notifications/${id}/send`,
    MARK_READ: (id) => `/notifications/${id}/read`,
    DELETE: (id) => `/notifications/${id}`,
    STATS: '/notifications/stats/overview',
  },
  
  // System
  SYSTEM: {
    HEALTH: '/health',
  },
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

// API Response Types
export const API_RESPONSE_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};
