export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
  },
  DATASET: {
    UPLOAD: '/dataset/upload',
    RAW: '/dataset/raw',
  },
  NODES: {
    LIST: '/dataset/raw',
    DETAILS: (id) => `/dataset/raw/${id}`,
  },
  PREPROCESSING: {
    RUN: '/preprocess/run',
    RESULTS: '/preprocess/results',
  },
  TRUST: {
    OPTIMIZE: '/trust/run-qito',
    SCORES: '/trust/scores',
  },
  PRIVACY: {
    AGREEMENT: '/privacy/agreement',
    AGREEMENTS: '/privacy/agreements',
  },
  ACCESS: {
    CHECK: '/access/check',
  },
  BLOCKCHAIN: {
    VERIFY: '/blockchain/verify',
  },
  RESULTS: {
    METRICS: '/metrics/comparison',
  }
};
