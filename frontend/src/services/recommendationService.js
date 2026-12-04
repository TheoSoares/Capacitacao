import { api } from './api';

export const generateRecommendations = (resultId, config) => api.post(`/assessment-results/${resultId}/recommendations`, null, config).then(({ data }) => data);
export const startActivity = (itemId) => api.post(`/recommendation-items/${itemId}/start`).then(({ data }) => data);
