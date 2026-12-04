// Only references/draft selections are cached. Results and practice state always come from the API.
export const draftKey = (userId) => `softskills-assessment:${userId}`;
const resultKey = (userId) => `softskills:last_result:${userId}`;
function read(storage, key) {
  try { return JSON.parse(storage.getItem(key)) || {}; } catch { return {}; }
}
export const readDraft = (userId) => read(sessionStorage, draftKey(userId));
export function saveDraft(userId, draft) {
  try { sessionStorage.setItem(draftKey(userId), JSON.stringify(draft)); } catch { /* Optional cache. */ }
}
export function clearDraft(userId) {
  if (!userId) return;
  try { sessionStorage.removeItem(draftKey(userId)); } catch { /* Optional cache. */ }
}
export function readResultReference(userId) {
  const value = read(localStorage, resultKey(userId));
  return typeof value.resultId === 'string' && typeof value.sessionId === 'string' ? value : null;
}
export function saveResultReference(userId, result) {
  try { localStorage.setItem(resultKey(userId), JSON.stringify({ resultId: result.id, sessionId: result.assessment_id })); } catch { /* Current page still works. */ }
}
export function clearResultReference(userId) {
  try { localStorage.removeItem(resultKey(userId)); } catch { /* Optional cache. */ }
}
