import { api } from './api';

export const getAttempt = (attemptId, config) => api.get(`/activity-attempts/${attemptId}`, config).then(({ data }) => data);
export const submitStep = (attemptId, stepId, submission) => api.post(`/activity-attempts/${attemptId}/steps/${stepId}`, submission).then(({ data }) => data);
export const completeActivity = (attemptId) => api.post(`/activity-attempts/${attemptId}/complete`).then(({ data }) => data);
export const abandonActivity = (attemptId) => api.post(`/activity-attempts/${attemptId}/abandon`).then(({ data }) => data);
