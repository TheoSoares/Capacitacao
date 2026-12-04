import axios from 'axios';

const TOKEN_KEY = 'softskills-access-token';

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function storeToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/') && error.config?.headers?.Authorization === `Bearer ${getToken()}`) {
    clearToken();
    window.dispatchEvent(new Event('softskills-auth-expired'));
  }
  return Promise.reject(error);
});

export function apiErrorMessage(error) {
  if (error.userMessage) return error.userMessage;
  if (!error.response) return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
  const status = error.response.status;
  const detail = error.response.data?.detail;
  const unavailableAssessment = 'O questionário desta avaliação não é compatível com a versão atual. Se o erro continuar ao recomeçar, o responsável pelo ambiente precisa verificar a configuração.';
  const messages = {
    'Invalid email or password': 'E-mail ou senha incorretos.',
    'Email already registered': 'Este e-mail já está cadastrado.',
    'No published assessment available': 'Nenhuma avaliação está disponível no momento.',
    'Unsupported assessment version; use the official IPIP seed on a clean database': unavailableAssessment,
    'Official assessment requires the 50 active, required IPIP questions in official order and version': unavailableAssessment,
    'Official assessment requires exactly the five IPIP traits': unavailableAssessment,
    'Official assessment requires exactly one trait association per question': unavailableAssessment,
    'Official assessment requires exactly 250 distinct options belonging to its questions': unavailableAssessment,
    'Official question trait or weight is invalid': unavailableAssessment,
    'Official assessment requires five options with values and sort orders exactly 1..5': unavailableAssessment,
    'Official assessment requires ten questions per trait': unavailableAssessment,
    'Official assessment requires exactly the six final soft skills': unavailableAssessment,
    'Unsupported result scoring version': 'Este resultado não é compatível com a versão atual. Faça uma nova avaliação.',
    'Result requires the six official competency scores': 'O resultado recebido está incompleto. O responsável pelo ambiente precisa verificar as competências da avaliação.',
    'Result requires the five official trait scores': 'O resultado recebido está incompleto. O responsável pelo ambiente precisa verificar os traços da avaliação.',
    'All 50 distinct IPIP questions must be answered': 'Responda todas as perguntas obrigatórias.',
    'Duplicate question in responses': 'Uma pergunta foi enviada mais de uma vez. Atualize a avaliação e tente novamente.',
    'Question does not belong to this assessment version': unavailableAssessment,
    'Option does not belong to question': 'A opção não corresponde a esta pergunta. Atualize a avaliação e escolha novamente.',
    'Activity definition does not match this attempt; publish a new activity version': 'O conteúdo desta atividade mudou e não corresponde à tentativa salva. O responsável pelo ambiente precisa verificar a versão da atividade.',
    'Activity content is invalid or incomplete': 'O conteúdo desta atividade está indisponível. Tente outra recomendação ou avise o responsável pelo ambiente.',
    'Activity is not ready for structured execution': 'Esta atividade ainda não está disponível para execução.',
    'Unknown option for this step': 'Selecione uma opção disponível nesta etapa.',
    'Answer type does not match this step': 'O formato da resposta não corresponde à etapa. Atualize a atividade.',
    'Ordering must include every option exactly once': 'Organize todos os itens, sem repetir ou omitir nenhum.',
    'Every item must reference a valid category or planning slot': 'Associe cada item a uma categoria ou período disponível.',
    'Assessment session is not in progress': 'Esta avaliação já foi encerrada. Atualize a página para consultar o resultado.',
    'Complete earlier required steps first': 'Conclua as etapas obrigatórias anteriores antes de continuar.',
    'Step dependencies have not been satisfied': 'Esta etapa ainda não está disponível. Atualize a atividade.',
    'Completed steps cannot be changed; start another practice': 'Esta resposta já foi salva e não pode ser alterada. Atualize a atividade.',
    'Activity attempt is already closed': 'Esta tentativa já foi encerrada. Atualize para consultar seu estado.',
    'Abandoned attempts cannot be reopened': 'Esta tentativa foi abandonada e não pode ser reaberta.',
    'Complete all required steps before finishing': 'Conclua todas as etapas obrigatórias antes de finalizar.',
    'Activity is no longer active': 'Esta atividade não está mais disponível para iniciar.',
  };
  if (typeof detail === 'string' && messages[detail]) return messages[detail];
  if (status === 401) return 'Sua sessão expirou. Entre novamente.';
  if (status === 404) return 'Este recurso não foi encontrado ou não está disponível para sua conta.';
  if (status === 409) return 'A ação não é permitida no estado atual. Atualize os dados e tente novamente.';
  if (status === 400 || status === 422) return 'Confira os campos e as opções selecionadas antes de enviar novamente.';
  return 'Não foi possível concluir esta ação. Tente novamente em instantes.';
}
