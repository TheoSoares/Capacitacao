import { Link } from 'react-router-dom';
import StrategySurface from './StrategySurface';

const options = [
  { codes: ['individual_goals', 'moderate_goals', 'optional_goals', 'detailed_planning'], title: 'Organize sua rotina', description: 'Defina uma meta de aprendizagem que caiba na sua semana.', to: '/aprendizagem/preferencias#metas', action: 'Ver metas' },
  { codes: ['collaboration', 'cooperation', 'balanced_participation'], title: 'Aprenda em conjunto', description: 'Conheça os desafios coletivos de participação voluntária.', to: '/aprendizagem/preferencias#desafios', action: 'Ver desafios' },
  { codes: ['recognition'], title: 'Reconheça seu esforço', description: 'Consulte as conquistas registradas ao longo das suas práticas.', to: '/aprendizagem/preferencias#conquistas', action: 'Ver conquistas' },
  { codes: ['self_monitoring'], title: 'Acompanhe sua jornada', description: 'Veja o histórico de práticas e seu desenvolvimento.', to: '/progresso', action: 'Ver meu progresso' },
];

export default function LearningSupportLinks({ profile }) {
  const selected = new Set(profile?.strategies?.map(s => s.code) ?? []);
  const items = options.map(option => ({ ...option, codes: option.codes.filter(code => selected.has(code)) })).filter(option => option.codes.length);
  if (!items.length) return null;
  return <section className="my-6 border-t border-gray-200 pt-4" aria-label="Apoio à aprendizagem">
    <h2 className="font-semibold text-gray-900">Recursos para sua jornada</h2>
    <div className="divide-y divide-gray-200">{items.map(item => <StrategySurface key={`${profile.id}:${item.to}`} profile={profile} codes={item.codes} className="flex flex-wrap items-center justify-between gap-2 py-3">
      {recordUse => <><div className="min-w-0 flex-1"><h3 className="text-sm font-medium text-gray-900">{item.title}</h3><p className="text-xs text-gray-500 mt-1">{item.description}</p></div><Link to={item.to} onClick={recordUse} className="text-sm font-medium text-purple-800 underline underline-offset-4">{item.action}</Link></>}
    </StrategySurface>)}</div>
  </section>;
}
