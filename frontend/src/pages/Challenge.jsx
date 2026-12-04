import { learningRequest } from '../services/learningService';
import LearningExperience from '../components/activities/LearningExperience';
import StrategySurface from '../components/activities/StrategySurface';
import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ActivityStepRenderer from '../components/activities/ActivityStepRenderer';
import { getAttempt, submitStep, completeActivity, abandonActivity } from '../services/activityService';
import { apiErrorMessage, getToken } from '../services/api';
import { useRemoteResource } from '../hooks/useRemoteResource';
import { stepAvailability, savedStepFeedback } from '../utils/activitySteps';

function AttemptContent({ attemptId, returnTo }) {
  const navigate = useNavigate();
  const loadProfile = useCallback(() => learningRequest('/persuasive-profile'), []);
  const { data: profile } = useRemoteResource(loadProfile);
  const load = useCallback((config) => getAttempt(attemptId, config), [attemptId]);
  const { data: attempt, loading, error, retry, update } = useRemoteResource(load);
  const [pending, setPending] = useState(null);
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState({});
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const busy = useRef(false);
  async function act(kind, operation) {
    if (busy.current) return;
    busy.current = true; setPending(kind); setActionError('');
    const token = getToken();
    try {
      const data = await operation();
      if (token !== getToken()) return;
      update(data.attempt || data);
      if (data.step_id) setFeedback((previous) => ({ ...previous, [data.step_id]: data.feedback }));
      setConfirmAbandon(false);
      if (kind === 'abandon' && token === getToken()) navigate('/progresso');
    } catch (failure) { setActionError(apiErrorMessage(failure)); }
    finally { busy.current = false; setPending(null); }
  }
  if (loading) return <LoadingState message="Carregando atividade…" />;
  if (error) return <ErrorState description={error} onRetry={retry} />;
  const content = attempt.activity.content;
  if (!content || content.schema_version !== 1 || attempt.execution_state.schema_version !== 1) return <ErrorState title="Conteúdo indisponível" description="Não foi possível abrir esta versão da atividade." onRetry={retry} />;
  const completed = attempt.status === 'completed';
  const abandoned = attempt.status === 'abandoned';
  const closed = completed || abandoned;
  const availability = stepAvailability(content.steps, attempt.execution_state);
  const visible = availability.filter((row) => row.reachable === true || attempt.execution_state.completed_steps.includes(row.step.id));
  const strategies = profile?.strategies ?? [];
  const guideCodes = strategies.filter(s => ['small_steps', 'structured_guidance'].includes(s.code)).map(s => s.code);
  const guided = guideCodes.length > 0;
  const monitorCodes = strategies.filter(s => s.code === 'self_monitoring').map(s => s.code);
  const feedbackStrategy = strategies.find(s => s.code.includes('feedback') && s.message);
  const lastSavedStepId = visible.filter(row => attempt.execution_state.completed_steps.includes(row.step.id)).at(-1)?.step.id;
  const recognitionCodes = strategies.filter(s => s.code === 'recognition').map(s => s.code);
  const reflectionCodes = strategies.filter(s => s.code === 'private_reflection').map(s => s.code);
  const nextStep = visible.find(row => row.available && !attempt.execution_state.completed_steps.includes(row.step.id));
  const presented = guided ? visible.filter(row => attempt.execution_state.completed_steps.includes(row.step.id) || row === nextStep) : visible;
  const finalStepId = availability.some((row) => row.reachable == null) ? null : visible.at(-1)?.step.id;
  return <>
    <h1 className="ss-title">{attempt.activity.title}</h1>
    <p className="text-gray-500 mt-1">{attempt.competency?.name}</p>
    <p className="text-sm text-gray-500 mt-3">Nível {attempt.activity.level}{attempt.activity.difficulty && ` · ${attempt.activity.difficulty}`}{attempt.activity.estimated_minutes != null && ` · ${attempt.activity.estimated_minutes} min estimados`}</p>
    <p className="text-gray-700 whitespace-pre-wrap my-5">{content.introduction}</p>
    {attempt.activity.instructions && <p className="text-sm text-gray-500 whitespace-pre-wrap mb-5">{attempt.activity.instructions}</p>}
    <StrategySurface profile={profile} codes={closed ? [] : monitorCodes} className="mb-6">
      <div className="flex items-baseline justify-between gap-3 mb-2"><p className="text-sm text-gray-700">Progresso da atividade</p><span className="text-sm font-semibold text-gray-900 tabular-nums">{attempt.progress_percent}%</span></div>
      <div role="progressbar" aria-label="Progresso da atividade" aria-valuemin={0} aria-valuemax={100} aria-valuenow={attempt.progress_percent} className="ss-progress-track"><div className="ss-progress-fill" style={{ width: `${attempt.progress_percent}%` }} /></div>
      {!closed && monitorCodes.length > 0 && <p className="text-xs text-gray-500 mt-2">{attempt.execution_state.completed_steps.length} etapa(s) concluída(s). Seu progresso é salvo ao enviar cada resposta.</p>}
    </StrategySurface>
    {completed && <div role="status" className="rounded-xl bg-green-50 p-5 mb-5 text-green-800"><h2 className="font-bold">Atividade concluída!</h2><p className="mt-2 text-sm">Sua prática foi registrada. Consulte sua trilha para ver os próximos passos e as avaliações disponíveis.</p>{recognitionCodes.length > 0 && <StrategySurface profile={profile} codes={recognitionCodes} className="mt-3 text-sm">{recordUse => <Link to="/aprendizagem/preferencias#conquistas" onClick={recordUse} className="underline underline-offset-4">Confira suas conquistas</Link>}</StrategySurface>}<div className="flex flex-wrap gap-4 mt-3"><Link to={returnTo} className="font-semibold underline">Continuar minha jornada</Link><Link to="/progresso" className="underline">Ver meu progresso</Link></div></div>}
    {abandoned && <div role="status" className="rounded-xl bg-gray-50 p-5 mb-5 text-gray-700">Atividade abandonada. Suas respostas enviadas continuam no histórico. <Link to="/progresso" className="underline">Ver histórico</Link></div>}
    {actionError && <div className="mb-4"><ErrorState title="Não foi possível concluir a ação" description={actionError} onRetry={() => { setActionError(''); retry(); }} /></div>}
    <div className="space-y-5">{presented.map(({ step, available }, index) => {
      const saved = attempt.execution_state.completed_steps.includes(step.id);
      const messages = saved ? feedback[step.id] ?? savedStepFeedback(step, attempt.execution_state.answers[step.id]) : [];
      return <div key={step.id}>
        <StrategySurface profile={profile} codes={!closed && guided && !saved && available ? guideCodes : []} observeSelector="[data-strategy-anchor]">
          {recordUse => <>
            {!closed && guided && !saved && available && <p data-strategy-anchor className="mb-3 text-sm text-gray-600">Próximo passo · Concentre-se nesta etapa. As seguintes ficam disponíveis ao continuar.</p>}
            <ActivityStepRenderer key={`${step.id}:${saved ? 'saved' : 'draft'}`} step={step} number={index + 1} answer={attempt.execution_state.answers[step.id]} reflection={attempt.execution_state.reflections[step.id]} reflectionPrompt={step.id === finalStepId ? content.final_reflection : null} reflectionProfile={profile} reflectionCodes={!closed && !saved && available ? reflectionCodes : []} completed={saved} disabled={Boolean(pending) || closed || !available} sending={pending === step.id} onSubmit={(stepId, data) => { if (!closed && guided && !saved && available) recordUse(); return act(stepId, () => submitStep(attemptId, stepId, data)); }} />
          </>}
        </StrategySurface>
        {!saved && !closed && !available && <p className="text-sm text-gray-500 mt-2">Conclua as etapas obrigatórias anteriores para continuar.</p>}
        {messages.length > 0 && <div role="status" className="mt-3 rounded-xl bg-purple-50 p-4 text-sm text-purple-800">{messages.map((message, index) => <p key={index} className="whitespace-pre-wrap">{message}</p>)}{!abandoned && feedbackStrategy && step.id === lastSavedStepId && <StrategySurface profile={profile} codes={[feedbackStrategy.code]} className="mt-3 border-t border-purple-200 pt-3 text-sm">{feedbackStrategy.message}</StrategySurface>}</div>}
      </div>;
    })}</div>
    <LearningExperience attemptId={attemptId} completed={completed} closed={closed} />
    {!closed && <p className="text-xs text-gray-500 mt-5">As respostas são salvas ao enviar cada etapa. Textos ainda não enviados não são preservados ao sair.</p>}
    {!closed && content.completion_mode === 'explicit' && <button disabled={Boolean(pending)} onClick={() => act('complete', () => completeActivity(attemptId))} className="ss-action ss-action-primary mt-5 w-full">{pending === 'complete' ? 'Concluindo…' : 'Concluir atividade'}</button>}
    {!closed && (confirmAbandon ? <div role="group" aria-label="Confirmar abandono" className="mt-6 rounded-xl border border-red-200 p-4">
      <p className="text-sm text-gray-700">Abandonar esta tentativa? Suas respostas enviadas ficarão no histórico, mas esta tentativa não poderá ser retomada.</p>
      <div className="flex flex-wrap gap-3 mt-3"><button disabled={Boolean(pending)} onClick={() => act('abandon', () => abandonActivity(attemptId))} className="rounded-lg bg-red-700 text-white px-4 py-2 disabled:opacity-50">{pending === 'abandon' ? 'Abandonando…' : 'Confirmar abandono'}</button><button disabled={Boolean(pending)} onClick={() => setConfirmAbandon(false)} className="text-gray-600 px-4 py-2">Continuar atividade</button></div>
    </div> : <button disabled={Boolean(pending)} onClick={() => setConfirmAbandon(true)} className="mt-6 text-sm text-gray-500">Abandonar atividade</button>)}
    <div className="flex flex-wrap gap-5 mt-6"><button disabled={Boolean(pending)} onClick={retry} className="text-sm text-purple-800">Atualizar atividade</button><Link to="/progresso" className="text-sm text-purple-800">Meu progresso</Link></div>
  </>;
}
export default function Challenge() {
  const { attemptId } = useParams();
  const { state } = useLocation();
  const returnTo = state?.pathId ? `/trilhas/${encodeURIComponent(state.pathId)}` : '/trilhas';
  return <div className="ss-page"><Header /><PageWrapper>
    <Link to={returnTo} className="inline-block text-sm text-gray-500 mb-6">← {state?.pathId ? 'Voltar à jornada' : 'Voltar às trilhas'}</Link>
    <AttemptContent key={attemptId} attemptId={attemptId} returnTo={returnTo} />
  </PageWrapper></div>;
}
