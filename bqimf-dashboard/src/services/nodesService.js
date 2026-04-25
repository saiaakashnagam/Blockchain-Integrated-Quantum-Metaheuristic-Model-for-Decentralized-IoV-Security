import api from './api';
import { ENDPOINTS } from './endpoints';

/**
 * Service for retrieving network nodes
 */
export const nodesService = {
  /**
   * Get all registered IoV nodes
   * @returns {Promise<Array>} List of nodes
   */
  getNodes: async () => {
    try {
      const response = await api.get(ENDPOINTS.NODES.LIST);
      return response.data;
    } catch (error) {
      console.warn("API unavailable, using mock response", error);
      return new Promise((resolve) => {
        resolve([
          { node_id: 'V-001', type: 'Vehicle', latency: 12, reliability: 0.98, behavior_score: 0.95, trust_score: 0.96, label: 'Benign', status: 'Trusted' },
          { node_id: 'V-002', type: 'Vehicle', latency: 45, reliability: 0.72, behavior_score: 0.65, trust_score: 0.68, label: 'Suspicious', status: 'Suspicious' },
          { node_id: 'R-105', type: 'RSU', latency: 2, reliability: 0.99, behavior_score: 0.99, trust_score: 0.99, label: 'Benign', status: 'Trusted' },
          { node_id: 'V-088', type: 'Vehicle', latency: 120, reliability: 0.45, behavior_score: 0.23, trust_score: 0.34, label: 'Malicious', status: 'Malicious' },
          { node_id: 'E-031', type: 'Edge Server', latency: 5, reliability: 0.99, behavior_score: 0.95, trust_score: 0.97, label: 'Benign', status: 'Trusted' },
          { node_id: 'V-112', type: 'Vehicle', latency: 85, reliability: 0.88, behavior_score: 0.52, trust_score: 0.70, label: 'Suspicious', status: 'Pending' },
          { node_id: 'V-205', type: 'Vehicle', latency: 15, reliability: 0.94, behavior_score: 0.92, trust_score: 0.93, label: 'Benign', status: 'Trusted' },
          { node_id: 'R-106', type: 'RSU', latency: 3, reliability: 0.98, behavior_score: 0.97, trust_score: 0.98, label: 'Benign', status: 'Trusted' },
        ]);
      });
    }
  }
};
