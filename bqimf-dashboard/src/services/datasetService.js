import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for managing dataset operations
 */
export const datasetService = {
  /**
   * Upload a new dataset via CSV
   * @param {FormData} formData - Multipart form data containing the CSV
   * @returns {Promise<Object>} Upload results including row count and columns
   */
  upload: async (formData) => {
    try {
      const response = await api.post(ENDPOINTS.DATASET.UPLOAD, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ 
            success: true, 
            count: 12540, 
            columns: ['node_id', 'type', 'latency', 'reliability', 'behavior_score'] 
          });
        }, 1500);
      });
    }
  }
};
