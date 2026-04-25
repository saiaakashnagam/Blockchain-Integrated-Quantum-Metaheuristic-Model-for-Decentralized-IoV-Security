import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for Privacy Agreements
 */
export const privacyService = {
  /**
   * Submit a new privacy agreement request
   * @param {Object} agreementData - Data defining the agreement constraints
   * @returns {Promise<Object>} Evaluation result and generated contract parameters
   */
  createAgreement: async (agreementData) => {
    try {
      const response = await api.post(ENDPOINTS.PRIVACY.AGREEMENT, agreementData);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        setTimeout(() => {
          const result = {
            accessLevel: agreementData.sensitivity === 'High' && agreementData.consentLevel !== 'Explicit' ? 'Denied' : 'Granted',
            expiry: '24 Hours',
            encryptionStrength: agreementData.sensitivity === 'High' ? 'AES-256' : 'AES-128',
            conditions: agreementData.urgency === 'High' ? 'Emergency Protocol Active' : 'Standard Restrictions',
          };
          resolve(result);
        }, 1200);
      });
    }
  },

  /**
   * Get all privacy agreements history
   * @returns {Promise<Array>} List of historical agreements
   */
  getAgreements: async () => {
    try {
      const response = await api.get(ENDPOINTS.PRIVACY.AGREEMENTS);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        resolve([
          { id: 'PA-8041', requester: 'V-1002', resource: 'Location_Trace', sensitivity: 'High', access: 'Granted', expiry: '2024-10-10 14:00' },
          { id: 'PA-8042', requester: 'R-100', resource: 'Traffic_Volume', sensitivity: 'Low', access: 'Granted', expiry: '2024-10-10 23:59' },
          { id: 'PA-8043', requester: 'V-045', resource: 'Speed_Cam', sensitivity: 'Medium', access: 'Denied', expiry: 'N/A' },
        ]);
      });
    }
  }
};
