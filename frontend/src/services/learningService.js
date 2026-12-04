import { api } from './api';
export async function learningRequest(path, data, method = 'post') {
  return (await (data === undefined ? api.get(path) : api[method](path, data))).data;
}
