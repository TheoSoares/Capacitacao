import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { getProgress } from '../services/progressService';
import { useRemoteResource } from '../hooks/useRemoteResource';
import { learningRequest as request } from '../services/learningService';
const loadPaths = () => request('/learning-paths');

const groups = [['in_progress', 'Em andamento'], ['not_started', 'Não iniciadas'], ['completed', 'Concluídas'], ['abandoned', 'Abandonadas']];
const formatDate = (iso) => iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
export default function Progress() {
  const { data: history, loading, error, retry } = useRemoteResource(getProgress);
  const paths = useRemoteResource(loadPaths);
  const total = history ? groups.reduce((count, [key]) => count + history[key].length, 0) : 0;
  return <div className="ss-page"><Header /><PageWrapper>
    <h1 className="ss-title">Meu progresso</h1>
    <p className="text-gray-500 mt-1 mb-6">Acompanhe suas atividades e seu desenvolvimento. A prática não altera os scores das avaliações.</p>
    <section className="mb-7" aria-labelledby="learning-evolution"><h2 id="learning-evolution" className="font-semibold text-gray-900 mb-3">Evolução por competência</h2><p className="text-sm text-gray-500 mb-3">Compare as avaliações práticas e consulte o progresso de cada jornada.</p>{paths.loading && !paths.data ? <LoadingState message="Carregando trilhas…"/> : paths.error ? <ErrorState description={paths.error} onRetry={paths.retry}/> : <div className="grid gap-3 sm:grid-cols-2">{paths.data?.map(p => <Link key={p.id} to={`/progresso/evolucao/${p.id}`} className="ss-card ss-card-link p-5"><h3 className="font-semibold text-gray-900">{p.name}</h3><p className="text-sm text-gray-500 mt-1">Jornada recomendada: {p.journey_progress ?? '—'}%</p><span className="inline-block mt-3 text-sm font-medium text-purple-800">Ver evolução →</span></Link>)}</div>}<div className="flex flex-wrap gap-4 mt-4 text-sm text-purple-800"><Link to="/aprendizagem/preferencias#indicadores">Indicadores →</Link><Link to="/aprendizagem/preferencias#metas">Metas →</Link><Link to="/aprendizagem/preferencias#conquistas">Conquistas →</Link></div></section>
    {loading ? <LoadingState message="Carregando histórico…" /> : error ? <ErrorState description={error} onRetry={retry} /> : <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">{[
        [history.summary.total_started, 'Práticas iniciadas'], [history.summary.total_completed, 'Concluídas'], [`${history.summary.completion_percentage.toLocaleString('pt-BR')}%`, 'Conclusão das práticas'],
      ].map(([value, label]) => <div key={label} className="ss-card p-4 text-center"><b className="text-xl text-gray-900">{value}</b><p className="text-sm text-gray-500 mt-1">{label}</p></div>)}</div>
      {history.competencies.length > 0 && <section aria-labelledby="competency-progress" className="mb-7">
        <h2 id="competency-progress" className="font-semibold text-gray-900 mb-3">Práticas por competência</h2>
        <div className="grid gap-3 sm:grid-cols-2">{history.competencies.map((competency) => <div key={competency.id} className="ss-card p-4">
          <h3 className="text-sm font-medium text-gray-800">{competency.name}</h3>
          <p className="mt-1 text-sm text-gray-500">{competency.completed_activities} {competency.completed_activities === 1 ? 'atividade distinta concluída' : 'atividades distintas concluídas'}</p>
        </div>)}</div>
      </section>}
      {!total && <EmptyState title="Nenhuma prática registrada ainda" description="Inicie uma atividade a partir das suas recomendações. Seu histórico ficará disponível aqui." />}
      {groups.map(([key, title]) => history[key].length > 0 && <section key={key} className="mb-7">
        <h2 className="font-semibold text-gray-900 mb-3">{title}</h2>
        <div className="space-y-3">{history[key].map((attempt) => <article key={attempt.id} className="ss-card p-4">
          <h3 className="font-semibold text-gray-900">{attempt.activity.title}</h3>
          <p className="text-sm text-gray-500 mt-1">{attempt.competency?.name}{attempt.activity.level && ` · Nível ${attempt.activity.level}`}</p>
          <p className="text-sm text-gray-600 mt-2">Progresso: {attempt.progress_percent}%</p>
          <p className="text-xs text-gray-500 mt-1">{key === 'completed' ? 'Concluída em ' : 'Último acesso em '}{formatDate(attempt.completed_at || attempt.last_accessed_at || attempt.created_at)}</p>
          <Link to={`/desafio/${attempt.id}`} className="inline-block text-sm font-medium text-purple-800 mt-3">{key === 'in_progress' || key === 'not_started' ? 'Continuar →' : 'Ver respostas →'}</Link>
        </article>)}</div>
      </section>)}
      <button onClick={retry} className="text-sm text-purple-800">Atualizar histórico</button>
    </>}
    <div className="flex flex-wrap gap-5 mt-7"><Link to="/recomendacoes" className="text-sm text-purple-800">Ver recomendações →</Link><Link to="/resultado" className="text-sm text-purple-800">Ver avaliação →</Link></div>
  </PageWrapper></div>;
}
