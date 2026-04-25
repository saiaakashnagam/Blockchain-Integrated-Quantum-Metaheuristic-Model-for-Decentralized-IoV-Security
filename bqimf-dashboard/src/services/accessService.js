import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for Access Control Simulations
 */
export const accessService = {
  /**
   * Check access control rules for a node against a resource
   * @param {Object} checkParams - Subject and Object details
   * @returns {Promise<Object>} Decision result and evaluated parameters
   */
  checkAccess: async (checkParams) => {
    try {
      const response = await api.post(ENDPOINTS.ACCESS.CHECK, checkParams);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        setTimeout(() => {
          const isMalicious = checkParams.requester.toLowerCase().includes('bad');
          const isHighReqWithNoConsent = checkParams.sensitivity === 'High' && checkParams.consent === 'Denied';
          
          let decision = 'Granted';
          let reason = 'Trust score meets policy requirements';
          let trustScoreUsed = '0.94';
          
          if (isMalicious) {
            decision = 'Denied';
            reason = 'Node trust score below threshold for requested resource';
            trustScoreUsed = '0.23';
          } else if (isHighReqWithNoConsent) {
            decision = 'Denied';
            reason = 'Explicit consent required for High sensitivity records';
            trustScoreUsed = '0.88';
          }

          resolve({
            decision,
            reason,
            trustScoreUsed,
            policyUsed: 'P-Auth-04-Strict',
            blockchainRef: `0x${Math.random().toString(16).substr(2, 64)}`
          });
        }, 1500);
      });
    }
  }
};
