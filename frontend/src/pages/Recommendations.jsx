import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { generateRecommendations, startActivity } from '../services/recommendationService';
import { apiErrorMessage, getToken } from '../services/api';
import { useAssessment } from '../hooks/useAssessment';
import { useRemoteResource } from '../hooks/useRemoteResource';

function RecommendationList({ resultId }) {
  const navigate = useNavigate();
  const load = useCallback((config) => generateRecommendations(resultId, config), [resultId]);
  const { data: run, loading, error, retry } = useRemoteResource(load);
  const [starting, setStarting] = useState(null);
  const [actionError, setActionError] = useState('');
  const busy = useRef(false);
  async function start(itemId) {
    if (busy.current) return;
    busy.current = true; setStarting(itemId); setActionError('');
    const token = getToken();
    try {
      const attempt = await startActivity(itemId);
      if (token === getToken()) navigate(`/desafio/${attempt.id}`);
    } catch (failure) { setActionError(apiErrorMessage(failure)); }
    finally { busy.current = false; setStarting(null); }
  }
  if (loading) return <LoadingState message="Preparando recomendações…" />;
  if (error) return <ErrorState description={error} onRetry={retry} />;
  if (!run.items.length) return <EmptyState title="Nenhuma atividade disponível para esta avaliação" description="Ainda não há uma atividade disponível para o seu nível nas competências priorizadas." actionLabel="Ver meu progresso" onAction={() => navigate('/progresso')} />;
  return <>
    {actionError && <ErrorState title="Não foi possível iniciar a atividade" description={actionError} />}
    <div className="space-y-4 mt-4">{run.items.map((item) => <article key={item.id} className="ss-card p-5">
      <p className="text-sm font-medium text-purple-800">Prioridade {item.priority} · {item.competency.name}</p>
      <h2 className="mt-2 text-lg font-bold text-gray-900">{item.activity.title}</h2>
      {item.reason && <p className="mt-2 text-sm text-gray-700">{item.reason}</p>}
      <p className="mt-3 text-sm text-gray-600">{item.activity.description}</p>
      <p className="mt-3 text-sm text-gray-500">Nível {item.activity.level}{item.activity.difficulty && ` · ${item.activity.difficulty}`}{item.activity.estimated_minutes != null && ` · ${item.activity.estimated_minutes} min`}</p>
      <button onClick={() => start(item.id)} disabled={Boolean(starting)} className="ss-action ss-action-primary mt-4 w-full">{starting === item.id ? 'Iniciando…' : 'Iniciar ou retomar atividade'}</button>
    </article>)}</div>
    <button className="mt-5 text-purple-800" disabled={Boolean(starting)} onClick={retry}>Atualizar recomendações</button>
  </>;
}
export default function Recommendations() {
  const navigate = useNavigate();
  const { resultId, resultLoading, resultError, retry } = useAssessment();
  return <div className="ss-page"><Header /><PageWrapper>
    <h1 className="ss-title">Atividades recomendadas para você</h1>
    <p className="text-gray-500 mt-1 mb-6">Práticas selecionadas a partir do seu resultado e das atividades disponíveis.</p>
    {resultLoading ? <LoadingState message="Carregando sua avaliação…" /> : resultError ? <ErrorState description={resultError} onRetry={retry} /> : resultId ? <RecommendationList key={resultId} resultId={resultId} /> : <EmptyState title="Nenhuma avaliação disponível neste navegador" description="Conclua uma avaliação para consultar suas recomendações." actionLabel="Fazer avaliação" onAction={() => navigate('/avaliacao')} />}
  </PageWrapper></div>;
}
