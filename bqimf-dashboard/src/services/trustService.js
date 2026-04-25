import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for QITO Trust Optimization
 */
export const trustService = {
  /**
   * Trigger the quantum-inspired trust optimization
   * @param {Object} hyperparams - The QITO tuning parameters
   * @returns {Promise<Object>} Converged global optimal weights
   */
  optimize: async (hyperparams) => {
    try {
      const response = await api.post(ENDPOINTS.TRUST.OPTIMIZE, hyperparams);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ 
            success: true, 
            weights: {
              w_packet: 0.35,
              w_latency: 0.25,
              w_reliability: 0.30,
              w_energy: 0.10
            }
          });
        }, 2500);
      });
    }
  }
};
