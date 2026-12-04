import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Button from '../components/common/Button';

const STEPS = [
  ['1', 'Avaliação', 'Responda às afirmações do questionário sobre como você costuma agir.'],
  ['2', 'Resultado', 'Consulte seus traços de personalidade e suas competências comportamentais em seções separadas.'],
  ['3', 'Recomendações', 'Indicamos atividades personalizadas para desenvolver as habilidades que você precisa.'],
  ['4', 'Prática', 'Você realiza os desafios e aplica os aprendizados na prática.'],
  ['5', 'Evolução', 'Acompanhe suas práticas e faça novas avaliações para observar mudanças nas competências.'],
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="ss-page">
      <Header />
      <PageWrapper>
        <h1 className="ss-title">Como funciona?</h1>
        <p className="text-gray-500 mt-1 mb-8">
          Nossa plataforma segue {STEPS.length} passos para apoiar seu desenvolvimento.
        </p>

        <ol className="space-y-3">
          {STEPS.map(([number, title, description]) => (
            <li key={number} className="ss-card flex gap-4 p-5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-semibold text-sm shrink-0"
              >
                {number}
              </span>
              <div>
                <h2 className="font-semibold text-gray-900">{title}</h2>
                <p className="text-sm text-gray-600 mt-1">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <Button className="mt-8" onClick={() => navigate('/')}>
          Voltar ao início
        </Button>
      </PageWrapper>
    </div>
  );
}