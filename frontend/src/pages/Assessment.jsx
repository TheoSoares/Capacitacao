import { Navigate, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useAssessment } from '../hooks/useAssessment';

export default function Assessment() {
  const navigate = useNavigate();
  const {
    currentQuestion,
    currentIndex,
    totalQuestions,
    progress,
    isLastQuestion,
    selectedOption,
    selectAnswer,
    goNext,
    goBack,
    loading, submitting, error, retry, reset, assessmentCompleted,
  } = useAssessment();

  async function handleNext() {
    if (await goNext()) navigate('/resultado');
  }

  function handleBack() {
    if (currentIndex === 0) {
      navigate('/');
    } else {
      goBack();
    }
  }

  if (assessmentCompleted) return <Navigate to="/resultado" replace />;
  if (loading || !currentQuestion) return <div className="ss-page"><Header />
    <main className="ss-container ss-main">
      <p role={!loading && error ? 'alert' : 'status'}>{loading ? 'Carregando avaliação…' : error || 'Nenhuma pergunta disponível no momento.'}</p>
      {!loading && <div className="mt-4 space-x-4"><button onClick={retry} className="text-purple-800">Tentar novamente</button><button onClick={reset} className="text-purple-800">Recomeçar avaliação</button></div>}
    </main>
  </div>;

  return (
    <div className="ss-page">
      <Header />

      <main className="ss-container ss-main">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Pergunta {currentIndex + 1} de {totalQuestions}</span>
          <span>{progress}%</span>
        </div>
        <div role="progressbar" aria-label="Perguntas respondidas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="ss-progress-track mb-8">
          <div
            className="ss-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <section className="ss-card p-5 sm:p-6"><h2 className="text-lg font-semibold text-gray-900 mb-6">
          {currentQuestion.text}
        </h2>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedOption === option.id;
            return (
              <button
                key={option.id}
                aria-pressed={isSelected}
                onClick={() => selectAnswer(option.id)}
                disabled={submitting}
                className={`ss-option w-full flex items-center gap-3 text-left px-4 py-3 transition ${
                  isSelected
                    ? 'is-selected'
                    : ''
                }`}
              >
                <span
                  className={`w-7 h-7 shrink-0 rounded-full border flex items-center justify-center text-xs font-medium ${
                    isSelected
                      ? 'border-purple-800 bg-purple-800 text-white'
                      : 'border-gray-300 text-gray-500'
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-gray-700 text-sm">{option.text}</span>
              </button>
            );
          })}
        </div>

        </section>
        <div className="mt-8 space-y-3">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            onClick={handleNext}
            disabled={submitting || (currentQuestion.is_required && !selectedOption)}
            className="ss-action ss-action-primary w-full"
          >
            {submitting ? 'Salvando…' : isLastQuestion ? 'Ver resultado →' : 'Próxima →'}
          </button>
          <button
            onClick={handleBack}
            disabled={submitting}
            className="w-full text-gray-500 py-2 text-sm font-medium"
          >
            Voltar
          </button>
        </div>
      </main>
    </div>
  );
}
