import { api } from './api';

export const getCompetencies = (config) => api.get('/competencies', config).then(({ data }) => data);
