import { api } from './api';

export const getActiveAssessment = () => api.get('/assessments/active').then(({ data }) => data);
export const startAssessment = () => api.post('/assessments/start').then(({ data }) => data);
export const getAssessment = (sessionId) => api.get(`/assessments/${sessionId}`).then(({ data }) => data);
export const submitResponses = (sessionId, responses) => api.post(`/assessments/${sessionId}/responses`, { responses }).then(({ data }) => data);
export const completeAssessment = (sessionId) => api.post(`/assessments/${sessionId}/complete`).then(({ data }) => requireResult(data));
export const getResult = (sessionId) => api.get(`/assessments/${sessionId}/result`).then(({ data }) => requireResult(data));

function requireResult(data) {
  if (!Array.isArray(data?.trait_scores) || !data.trait_scores.length || !Array.isArray(data.scores) || !data.scores.some((score) => score.competency_id === data.focus_competency_id)) {
    const error = new Error('Incompatible assessment result');
    error.userMessage = 'O resultado recebido não contém os traços, competências e foco esperados. O responsável pelo ambiente precisa verificar a integração.';
    throw error;
  }
  return data;
}
