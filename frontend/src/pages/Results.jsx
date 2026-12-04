import AssessmentHistory from '../components/results/AssessmentHistory';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import CompetencyBar from '../components/results/CompetencyBar';
import CompetencyRadar from '../components/results/CompetencyRadar';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { COMPETENCIES } from '../data/competencies';
import { useAssessment } from '../hooks/useAssessment';

export default function Results() {
  const navigate = useNavigate();
  const { result, reset, resultLoading, resultError, retry } = useAssessment();
  const focus = result ? result.scores.find((score) => score.competency_id === result.focus_competency_id) : null;
  return <div className="ss-page"><Header /><PageWrapper>
    <h1 className="ss-title">Seu resultado</h1>
    <p className="text-gray-500 mt-1 mb-6">Confira os traços de personalidade e as competências apresentados pela sua avaliação.</p>
    {resultLoading ? <LoadingState message="Carregando resultado…" /> : resultError ? <ErrorState description={resultError} onRetry={retry} /> : !result ?
      <EmptyState title="Nenhuma avaliação disponível na sua conta" description="Faça uma avaliação para consultar seu resultado e suas recomendações." actionLabel="Fazer avaliação" onAction={() => navigate('/avaliacao')} /> : <>
        <p className="text-sm text-gray-500">Avaliação concluída em {new Date(result.completed_at).toLocaleDateString('pt-BR')}.</p>
        <section aria-labelledby="traits-heading" className="mt-6 mb-8">
          <h2 id="traits-heading" className="text-lg font-semibold text-gray-900">Traços de personalidade · Big Five</h2>
          <p className="mt-1 mb-4 text-sm text-gray-500">Valores normalizados da avaliação, em uma escala de 0 a 100.</p>
          <div className="grid gap-4 sm:grid-cols-2">{result.trait_scores.map((trait) => <div key={trait.trait_id} className="ss-card p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h3 className="text-sm font-medium text-gray-800">{trait.name}</h3>
              <span className="text-sm font-semibold text-gray-900">{trait.normalized_score.toLocaleString('pt-BR')} / 100</span>
            </div>
            <div role="meter" aria-label={trait.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={trait.normalized_score} className="ss-progress-track">
              <div className="ss-progress-fill" style={{ width: `${trait.normalized_score}%` }} />
            </div>
          </div>)}</div>
        </section>
        <section aria-labelledby="skills-heading">
          <h2 id="skills-heading" className="text-lg font-semibold text-gray-900">Competências comportamentais · Soft skills</h2>
          <p className="mt-1 mb-4 text-sm text-gray-500">Pontuações e níveis obtidos a partir da avaliação.</p>
          <CompetencyRadar results={result.scores} />
          <div className="ss-card px-4 mb-6">
            {result.scores.map((score) => <CompetencyBar key={score.competency_id} icon={COMPETENCIES[score.code]?.icon || '◈'} iconBg="bg-purple-50" barColor="bg-purple-600" title={score.name} level={score.level_number} levelLabel={score.level} percent={score.normalized_score} />)}
          </div>
        </section>
        {focus && <div className="ss-card ss-accent-panel p-4 mb-6">
          <span className="text-purple-800 text-sm font-medium">Foco principal</span>
          <h2 className="font-semibold text-gray-900 mt-1">{focus.name}</h2>
          <p className="text-sm text-gray-600 mt-1">Foco identificado nesta avaliação. A prática não altera as pontuações deste resultado.</p>
        </div>}
        <button onClick={() => navigate('/recomendacoes')} className="ss-action ss-action-primary w-full mb-3">Ver recomendações →</button>
      </>}
    <AssessmentHistory />
    {!resultLoading && <button onClick={() => { reset(); navigate('/avaliacao'); }} className="ss-action ss-action-secondary w-full">Fazer nova avaliação</button>}
  </PageWrapper></div>;
}
