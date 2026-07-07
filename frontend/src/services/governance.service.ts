import api from './api';

export const governanceService = {
  getGovernanceKpis: () => api.get('/dashboard/governance-kpis').then(r => r.data),
  getImsPerformance: () => api.get('/dashboard/ims-performance').then(r => r.data),
  getPrivacySummary: () => api.get('/privacy-compliance/summary').then(r => r.data),
  getEsignatureProviders: () => api.get('/digital-signatures/providers').then(r => r.data),
  getBlockchainInfo: () => api.get('/audit-trail/blockchain/info').then(r => r.data),
  getBlockchainAnchors: (params: any) => api.get('/audit-trail/blockchain', { params }).then(r => r.data),
  verifyBlockchainAnchor: (dto: any) => api.post('/audit-trail/blockchain/verify', dto).then(r => r.data),
};
