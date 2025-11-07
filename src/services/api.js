// API service for connecting frontend to backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('token');
  }

  // Set authentication token
  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // Remove authentication token
  removeToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Get headers with authentication
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // Check if response is JSON
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (!response.ok) {
        // Create error with response data
        const error = new Error(data.message || `Request failed with status ${response.status}`);
        error.response = { data, status: response.status };
        throw error;
      }

      return data;
    } catch (error) {
      console.error('API request error:', {
        url,
        error: error.message,
        endpoint,
        baseURL: this.baseURL
      });
      
      // Provide more helpful error messages
      if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
        throw new Error(`Cannot connect to server. Please make sure the backend is running on ${this.baseURL}`);
      }
      
      throw error;
    }
  }

  // GET request
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url);
  }

  // POST request
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // Authentication endpoints
  async studentRegister(userData) {
    return this.post('/auth/student/register', userData);
  }

  async studentLogin(credentials) {
    return this.post('/auth/student/login', credentials);
  }

  async adminLogin(credentials) {
    return this.post('/auth/admin/login', credentials);
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  async logout() {
    return this.post('/auth/logout');
  }

  // Student endpoints
  async getStudents(params = {}) {
    return this.get('/students', params);
  }

  async getStudent(id) {
    return this.get(`/students/${id}`);
  }

  async updateStudent(id, data) {
    return this.put(`/students/${id}`, data);
  }

  async approveStudent(id) {
    return this.put(`/students/${id}/approve`);
  }

  async rejectStudent(id, reason) {
    return this.put(`/students/${id}/reject`, { reason });
  }

  async deleteStudent(id) {
    return this.delete(`/students/${id}`);
  }

  async getStudentStats() {
    return this.get('/students/stats/overview');
  }

  // Grade endpoints
  async getGrades(params = {}) {
    return this.get('/grades', params);
  }

  async getGrade(id) {
    return this.get(`/grades/${id}`);
  }

  async createGrade(gradeData) {
    return this.post('/grades', gradeData);
  }

  async updateGrade(id, gradeData) {
    return this.put(`/grades/${id}`, gradeData);
  }

  async publishGrade(id) {
    return this.put(`/grades/${id}/publish`);
  }

  async deleteGrade(id) {
    return this.delete(`/grades/${id}`);
  }

  async getStudentGrades(studentId, params = {}) {
    return this.get(`/grades/student/${studentId}`, params);
  }

  async getGradeStats() {
    return this.get('/grades/stats/overview');
  }

  // Notification endpoints
  async getNotifications(params = {}) {
    return this.get('/notifications', params);
  }

  async getNotification(id) {
    return this.get(`/notifications/${id}`);
  }

  async createNotification(notificationData) {
    return this.post('/notifications', notificationData);
  }

  async updateNotification(id, notificationData) {
    return this.put(`/notifications/${id}`, notificationData);
  }

  async sendNotification(id) {
    return this.put(`/notifications/${id}/send`);
  }

  async markNotificationAsRead(id) {
    return this.put(`/notifications/${id}/read`);
  }

  async deleteNotification(id) {
    return this.delete(`/notifications/${id}`);
  }

  async getNotificationStats() {
    return this.get('/notifications/stats/overview');
  }

  // Health check
  async healthCheck() {
    return this.get('/health');
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;
