import { Link } from 'react-router-dom';
import { useRemoteResource } from '../../hooks/useRemoteResource';
import { learningRequest as request } from '../../services/learningService';
import StrategySurface from '../activities/StrategySurface';
import LearningSupportLinks from '../activities/LearningSupportLinks';
import LoadingState from '../common/LoadingState';
import ErrorState from '../common/ErrorState';

const loadRecommendations = () => request('/learning-recommendations');
const loadProfile = () => request('/persuasive-profile');
const loadReminders = () => request('/learning-reminders');
export default function LearningNextActions({ assessmentActionShown = false }) {
  const {data, loading, error, retry} = useRemoteResource(loadRecommendations);
  const {data: profile} = useRemoteResource(loadProfile);
  const {data: reminders} = useRemoteResource(loadReminders);
  const selected = new Set(profile?.strategies?.map(s => s.code) ?? []);
  const reminder = reminders?.find(r => !r.dismissed_at && !r.read_at);
  if (assessmentActionShown && !loading && !error && data?.state === 'assessment_required') return null;
  return <section className="mt-8" aria-labelledby="home-next-actions">
    <h2 id="home-next-actions" className="text-xl font-bold text-gray-900 mb-3">Próximas ações</h2>
    {loading && !data ? <LoadingState/> : error ? <ErrorState description={error} onRetry={retry}/> : data && <>
      {data.state === 'assessment_required' ? <div className="ss-card p-5"><p className="text-sm text-gray-600">Conclua o questionário para receber recomendações de aprendizagem.</p><Link to="/avaliacao" className="block mt-3 text-purple-800 font-semibold">Responder questionário →</Link></div> : <>
        {data.state === 'completed' && <p className="ss-card p-4 text-sm text-purple-800">Jornadas recomendadas concluídas. Você pode revisar suas práticas quando quiser.</p>}
        {data.items?.length > 0 && selected.has('clear_routine') && <StrategySurface profile={profile} codes={['clear_routine']} className="text-sm text-gray-600 mb-3">Reserve um momento na sua rotina para continuar uma das próximas práticas.</StrategySurface>}
        <div className="grid gap-3 sm:grid-cols-2">{data.items?.map(r => <article key={r.path_id} className="ss-card p-5"><p className="text-xs font-medium text-purple-800 mb-1">{r.kind === 'resume' ? 'Em andamento' : 'Recomendada'}</p><h3 className="font-semibold text-gray-900">{r.title}</h3><StrategySurface profile={profile} codes={selected.has('transparent_recommendations') ? ['transparent_recommendations'] : []} className="mt-1 text-sm text-gray-600">{selected.has('transparent_recommendations') && <strong>Por que esta prática? </strong>}{r.reason}</StrategySurface><Link to={`/trilhas/${r.path_id}`} className="inline-block mt-3 text-sm font-semibold text-purple-800">{r.kind === 'resume' ? 'Retomar na trilha' : 'Abrir jornada'} →</Link></article>)}</div>
        <Link to="/trilhas" className="ss-action ss-action-secondary w-full mt-4">Explorar todas as trilhas</Link>
        {reminder && <article className="mt-5 ss-card p-4"><h3 className="font-semibold text-purple-800">Lembrete de aprendizagem</h3><p className="text-sm text-gray-700 mt-2">{reminder.message}</p><Link className="inline-block text-sm font-medium text-purple-800 mt-3" to="/aprendizagem/preferencias#lembretes">Ver lembretes →</Link></article>}
        <LearningSupportLinks profile={profile}/>
      </>}
    </>}
  </section>;
}
