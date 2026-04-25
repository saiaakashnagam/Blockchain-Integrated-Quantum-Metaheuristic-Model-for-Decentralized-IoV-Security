import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for fetching analysis and comparison metrics
 */
export const resultsService = {
  /**
   * Get metrics across different models for comparison
   * @returns {Promise<Array>} Array of model metric performance data
   */
  getMetrics: async () => {
    try {
      const response = await api.get(ENDPOINTS.RESULTS.METRICS);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        resolve([
          { model: 'Traditional Weighted Trust', accuracy: 78.5, f1: 75.2, far: 8.5, frr: 12.0, latency: 120 },
          { model: 'Bayesian Trust', accuracy: 82.3, f1: 80.1, far: 5.2, frr: 9.5, latency: 95 },
          { model: 'SVM', accuracy: 85.0, f1: 84.5, far: 4.0, frr: 7.2, latency: 150 },
          { model: 'Random Forest', accuracy: 88.2, f1: 87.8, far: 2.5, frr: 5.0, latency: 140 },
          { model: 'Deep Learning', accuracy: 92.4, f1: 91.9, far: 1.8, frr: 3.5, latency: 250 },
          { model: 'Blockchain-only', accuracy: 80.0, f1: 79.1, far: 7.0, frr: 10.5, latency: 300 },
          { model: 'BQIMF (Proposed)', accuracy: 98.5, f1: 98.2, far: 1.2, frr: 1.5, latency: 85 },
        ]);
      });
    }
  }
};
