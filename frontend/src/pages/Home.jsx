import Header from '../components/layout/Header';
import CompetencyCard from '../components/home/CompetencyCard';
import { Link } from 'react-router-dom';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { getCompetencies } from '../services/competencyService';
import { useRemoteResource } from '../hooks/useRemoteResource';
import { COMPETENCIES } from '../data/competencies';
import { useAuth } from '../hooks/useAuth';
import { useAssessment } from '../hooks/useAssessment';
import LearningNextActions from '../components/home/LearningNextActions';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const { result, loading: assessmentLoading, resultLoading, hasAssessmentInProgress,
    assessmentCompleted, error: assessmentError, resultError, retry: retryAssessment } = useAssessment();
  const { data, loading, error, retry } = useRemoteResource(getCompetencies);
  const competencies = data?.filter((competency) => competency.is_active) || [];

  const checking = authLoading || (user && (assessmentLoading || resultLoading));
  const canResume = !assessmentError && hasAssessmentInProgress;
  const cannotDetermine = user && !canResume && !result && (assessmentError || resultError || assessmentCompleted);
  const action = checking || cannotDetermine ? null : !user
    ? { to: '/avaliacao', label: 'Iniciar avaliação' }
    : canResume
      ? { to: '/avaliacao', label: 'Continuar avaliação' }
      : result
        ? { to: '/trilhas', label: 'Continuar desenvolvimento' }
        : { to: '/avaliacao', label: 'Iniciar avaliação' };

  return (
    <div className="ss-page">
      <Header />

      <main className="ss-container ss-main">
        <section aria-labelledby="home-title" className="pb-8 border-b border-gray-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-800 mb-3">Seu desenvolvimento</p>
          <h1 id="home-title" className="ss-title mb-4">
            Desenvolva suas <span className="text-purple-800">soft skills.</span>
            <br />
            Transforme seu futuro.
          </h1>

          <p className="text-gray-600 mb-6 max-w-2xl">
            Avalie suas competências, receba recomendações personalizadas e
            evolua com atividades práticas e desafiadoras.
          </p>

          {checking ? <p className="text-sm text-gray-500" role="status">Carregando sua jornada…</p>
            : cannotDetermine ? <ErrorState title="Não foi possível recuperar sua avaliação" description={resultError || assessmentError || 'Tente recuperar seu resultado novamente.'} onRetry={retryAssessment} />
            : <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Link to={action.to} className="ss-action ss-action-primary w-full sm:w-auto sm:min-w-60">{action.label} →</Link>
              {!user && <p className="text-sm text-gray-500 text-center">
                Já tem conta? <Link to="/entrar" className="text-purple-800 font-medium">Entrar</Link>
              </p>}
            </div>}
        </section>

        {user && <LearningNextActions key={user.id} assessmentActionShown={action?.to === '/avaliacao'} />}

        <section className="mt-8" aria-labelledby="home-competencies">
          <h2 id="home-competencies" className="text-xl font-bold text-gray-900 mb-2">Competências comportamentais</h2>
          <p className="text-sm text-gray-600 mb-4">Conheça as competências que você pode desenvolver ao longo da sua jornada.</p>
          {loading ? <LoadingState message="Carregando competências…" /> : error ? <ErrorState description={error} onRetry={retry} /> : !competencies.length ? <EmptyState title="Nenhuma competência disponível no momento" /> : <div className="grid gap-3 sm:grid-cols-2">
            {competencies.map((competency) => <CompetencyCard key={competency.id}
              icon={COMPETENCIES[competency.code]?.icon || '◈'} title={competency.name}
              description={competency.description || COMPETENCIES[competency.code]?.description}
              bgColor="" />)}
          </div>}
        </section>
      </main>
    </div>
  );
}
