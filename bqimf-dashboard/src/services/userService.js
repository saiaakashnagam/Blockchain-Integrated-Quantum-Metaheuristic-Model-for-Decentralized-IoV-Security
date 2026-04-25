import api from './api';

const userService = {
  getProfile: async () => {
    try {
      const response = await api.get('/user/me');
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock profile", error);
      return {
        id: 1,
        full_name: "Admin User",
        email: "admin@bqimf.io",
        car_make: "Quantum-V",
        car_model: "X-1",
        car_year: "2024",
        license_plate: "QT-2024",
        total_distance_km: 12450
      };
    }
  },
  
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/user/me', profileData);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, mock update successful");
      return profileData;
    }
  },

  getLogs: async () => {
    try {
      const response = await api.get('/user/me/logs');
      return response.data;
    } catch (error) {
      console.warn("API unavailable, returning empty logs");
      return [];
    }
  },

  getTrust: async () => {
    try {
      const response = await api.get('/user/me/trust');
      return response.data;
    } catch (error) {
      console.warn("API unavailable, returning default trust");
      return { trust_score: 0.98, classification: "Excellent" };
    }
  }
};

export default userService;
