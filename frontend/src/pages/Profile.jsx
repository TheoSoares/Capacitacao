import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { useAuth } from '../hooks/useAuth';
import { useAssessment } from '../hooks/useAssessment';

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { answers, totalQuestions, result, assessmentCompleted, resultLoading, resultError, retry, reset } = useAssessment();
  const answeredCount = Object.keys(answers).length;
  function leave() { logout(); navigate('/entrar', { replace: true }); }
  return <div className="ss-page"><Header /><PageWrapper>
    <div className="ss-card flex items-center gap-4 p-5 mb-8">
      <div className="w-16 h-16 shrink-0 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xl font-semibold" aria-hidden="true">{user.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')}</div>
      <div className="min-w-0"><h1 className="text-lg font-bold text-gray-900 break-words">{user.name}</h1><p className="text-sm text-gray-500 break-words">{user.email}</p></div>
    </div>
    <h2 className="font-medium text-gray-900 mb-3">Sua avaliação comportamental</h2>
    {resultLoading ? <LoadingState /> : resultError ? <ErrorState description={resultError} onRetry={retry} /> : result ? <div className="ss-card p-4 mb-5"><p className="text-sm text-gray-600">Concluída em {new Date(result.completed_at).toLocaleDateString('pt-BR')}.</p><Link to="/resultado" className="inline-block mt-3 text-purple-800">Ver resultado →</Link></div> : <p className="text-sm text-gray-500 mb-5">Nenhum resultado de avaliação disponível.</p>}
    {!assessmentCompleted && answeredCount > 0 && <div className="ss-card p-4 mb-5"><p className="text-sm text-gray-600">Avaliação em andamento: {answeredCount} de {totalQuestions} perguntas respondidas.</p><Link to="/avaliacao" className="inline-block mt-3 text-purple-800">Continuar avaliação →</Link></div>}
    <div className="grid gap-3 sm:grid-cols-2"><Link to="/aprendizagem/preferencias#preferencias" className="ss-action ss-action-secondary">Preferências e privacidade →</Link><Link to="/aprendizagem/preferencias#pesquisas" className="ss-action ss-action-secondary">Pesquisas voluntárias →</Link><button onClick={() => { reset(); navigate('/avaliacao'); }} className="ss-action ss-action-primary w-full">Fazer nova avaliação</button><Link to="/progresso" className="ss-action ss-action-secondary">Consultar histórico de atividades</Link><button onClick={leave} className="ss-action ss-action-secondary w-full">Sair</button></div>
  </PageWrapper></div>;
}
