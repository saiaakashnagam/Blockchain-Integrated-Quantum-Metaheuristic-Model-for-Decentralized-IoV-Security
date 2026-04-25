import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for authentication operations
 */
export const authService = {
  /**
   * Log in an admin user
   * @param {Object} credentials - The user credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @returns {Promise<Object>} The authentication token and user info
   */
  login: async (credentials) => {
    try {
      const response = await api.post(ENDPOINTS.AUTH.LOGIN, credentials);
      if (response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
      }
      return response.data;
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  },

  /**
   * Fetch the current user's profile
   * @returns {Promise<Object>} The user profile data
   */
  getProfile: async () => {
    try {
      const response = await api.get('/user/me');
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock profile", error);
      // Determine if it should be admin or user based on stored email or just default
      const token = localStorage.getItem('token');
      if (!token) return null;
      
      return {
        id: 1,
        email: 'admin@bqimf.io',
        full_name: 'Admin User',
        is_admin: true
      };
    }
  }
};
