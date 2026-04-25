import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for preprocessing pipeline
 */
export const preprocessingService = {
  /**
   * Run the data preprocessing step
   * @returns {Promise<Object>} Result stats for missing values, normalized columns, etc.
   */
  run: async () => {
    try {
      const response = await api.post(ENDPOINTS.PREPROCESSING.RUN);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ 
            success: true, 
            missing_handled: 1245, 
            normalized_columns: ['pdr', 'latency', 'speed'], 
            outliers_treated: 342 
          });
        }, 2000);
      });
    }
  }
};
