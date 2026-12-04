import { useEffect, useRef, useState } from 'react';
import { AssessmentContext } from '../hooks/useAssessment';
import { useAuth } from '../hooks/useAuth';
import { api, apiErrorMessage } from '../services/api';
import * as service from '../services/assessmentService';
import { readDraft, saveDraft, clearDraft, saveResultReference, clearResultReference } from '../utils/assessmentStorage';

export function AssessmentProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [sessionId, setSessionId] = useState(() => userId ? readDraft(userId).sessionId || null : null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [assessment, setAssessment] = useState(null);
  const [result, setResult] = useState(null);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);
  const [loading, setLoading] = useState(Boolean(userId));
  const [resultLoading, setResultLoading] = useState(Boolean(userId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resultError, setResultError] = useState('');
  const [reload, setReload] = useState(0);
  const busy = useRef(false);
  const freshAssessment = useRef(false);
  const alive = useRef(false);

  useEffect(() => {
    if (!userId) return;
    alive.current = true;
    let cancelled = false;
    const saved = readDraft(userId);

    async function restoreResult() {
      try {
        const data = (await api.get('/assessments/latest-result')).data;
        if (!cancelled && data) { setResult(data); saveResultReference(userId, data); setResultError(''); }

      } catch (failure) {
        if (!cancelled) {
          setResultError(apiErrorMessage(failure));
          if (failure.response?.status === 404) { clearResultReference(userId); setResult(null); }
        }
      } finally { if (!cancelled) setResultLoading(false); }
    }
    async function restoreAssessment() {
      try {
        const current = freshAssessment.current ? null : (await api.get('/assessments/current')).data;
        if (current && current.id !== saved.sessionId) { saved.sessionId = current.id; saved.answers = {}; saved.currentIndex = 0; }
        let questionnaire;
        let restored = {};
        let completed = false;
        if (saved.sessionId) {
          const detail = await service.getAssessment(saved.sessionId);
          questionnaire = detail.assessment;
          restored = Object.fromEntries(detail.responses.map((r) => [r.question_id, r.option_id]));
          completed = detail.status === 'completed';

        } else {
          questionnaire = await service.getActiveAssessment();
        }
        if (!completed) {
          for (const question of questionnaire.questions) {
            const optionId = saved.answers?.[question.id];
            if (!restored[question.id] && question.options.some((o) => o.id === optionId)) restored[question.id] = optionId;
          }
        }
        if (!cancelled) {
          setAssessment(questionnaire);
          setSessionId(saved.sessionId || null);
          setAnswers(restored);
          const index = Number.isInteger(saved.currentIndex) ? saved.currentIndex : 0;
          setCurrentIndex(Math.max(0, Math.min(index, questionnaire.questions.length - 1)));
          setAssessmentCompleted(completed);
          setError('');
        }
      } catch (failure) { if (!cancelled) setError(apiErrorMessage(failure)); }
      finally { if (!cancelled) setLoading(false); }
    }
    // Separate errors: unavailable questionnaire must not hide an existing result/history.
    restoreResult().then(() => { if (!cancelled) restoreAssessment(); });
    return () => { cancelled = true; alive.current = false; };
  }, [userId, reload]);

  useEffect(() => {
    if (userId && !loading && assessment) saveDraft(userId, { sessionId, currentIndex, answers });
  }, [userId, loading, assessment, sessionId, currentIndex, answers]);

  const questions = assessment?.questions || [];
  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  function selectAnswer(optionId) {
    if (submitting || assessmentCompleted || !currentQuestion?.options.some((option) => option.id === optionId)) return;
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: optionId }));
    setError('');
  }
  function acceptResult(data) {
    if (!alive.current) return false;
    setResult(data);
    setResultError('');
    setAssessmentCompleted(true);
    saveResultReference(userId, data);
    return true;
  }
  async function goNext() {
    if (busy.current || !currentQuestion) return false;
    busy.current = true;
    setSubmitting(true);
    setError('');
    let id = sessionId;
    try {
      if (!id) {
        const data = await service.startAssessment();
        if (!alive.current) return false;
        id = data.id;
        setSessionId(id);
        saveDraft(userId, { sessionId: id, currentIndex, answers });
        if (data.assessment_version_id !== assessment.id) {
          const detail = await service.getAssessment(id);
          if (!alive.current) return false;
          setAssessment(detail.assessment); setAnswers({}); setCurrentIndex(0);
          saveDraft(userId, { sessionId: id, currentIndex: 0, answers: {} });
          setError('A avaliação foi atualizada. Responda a versão disponível agora.');
          return false;
        }
      }
      const responses = Object.entries(answers).map(([question_id, option_id]) => ({ question_id, option_id }));
      if (responses.length) await service.submitResponses(id, responses);
      if (!alive.current) return false;
      if (isLastQuestion) {
        const missing = questions.findIndex((question) => question.is_required && !question.options.some((option) => option.id === answers[question.id]));
        if (missing !== -1) {
          setCurrentIndex(missing);
          setError('Responda todas as perguntas obrigatórias antes de concluir.');
          return false;
        }
        return acceptResult(await service.completeAssessment(id));
      }
      setCurrentIndex((index) => index + 1);
      return false;
    } catch (failure) {
      if (!alive.current) return false;
      // Recover a committed completion whose response was lost, without calculating locally.
      if (id && failure.response?.status !== 401) {
        try { return acceptResult(await service.getResult(id)); } catch { /* Still in progress. */ }
      }
      if (alive.current) setError(apiErrorMessage(failure));
      return false;
    } finally { busy.current = false; if (alive.current) setSubmitting(false); }
  }
  function goBack() { if (!submitting) setCurrentIndex((index) => Math.max(0, index - 1)); }
  function reset() {
    if (busy.current) return;
    freshAssessment.current = true;
    clearDraft(userId);
    setSessionId(null); setCurrentIndex(0); setAnswers({}); setAssessmentCompleted(false);
    setAssessment(null); setError(''); setLoading(true);
    setReload((value) => value + 1);
    // Keep the last completed result: a new assessment is a separate session.
  }
  function retry() { setLoading(true); setError(''); setResultLoading(true); setResultError(''); setReload((value) => value + 1); }

  return <AssessmentContext.Provider value={{
    currentQuestion, currentIndex, totalQuestions: questions.length,
    progress: questions.length ? Math.round((questions.filter((question) => question.options.some((option) => option.id === answers[question.id])).length / questions.length) * 100) : 0,
    isLastQuestion, answers, selectedOption: answers[currentQuestion?.id] || null,
    selectAnswer, goNext, goBack, reset, retry, result, resultId: result?.id || null,
    hasAssessmentInProgress: !assessmentCompleted && Boolean(sessionId || Object.keys(answers).length),
    assessmentCompleted, loading, resultLoading, submitting, error, resultError,
  }}>{children}</AssessmentContext.Provider>;
}
