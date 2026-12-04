import { api } from './api';

export const getProgress = (config) => api.get('/activity-attempts', config).then(({ data }) => data);
