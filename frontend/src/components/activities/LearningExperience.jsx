import { useRef, useState } from 'react';
import { learningRequest as request } from '../../services/learningService';
import { apiErrorMessage } from '../../services/api';
import { useInteractionSignals } from '../../hooks/useInteractionSignals';
import Button from '../common/Button';

const ratings = [['usefulness', 'Utilidade'], ['clarity', 'Clareza'], ['satisfaction', 'Satisfação'], ['relevance', 'Relevância']];

export default function LearningExperience({ attemptId, completed, closed }) {
  useInteractionSignals(attemptId, closed);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      await request(`/activity-attempts/${attemptId}/experience`, Object.fromEntries(ratings.map(([key]) => [key, Number(form.get(key))])));
      setSaved(true);
    } catch (failure) { setError(apiErrorMessage(failure)); }
    finally { busy.current = false; setPending(false); }
  }
  if (!completed) return null;
  if (saved) return <p role="status" className="text-sm text-green-800 mt-6">Obrigado! Sua experiência foi registrada.</p>;
  return <details className="mt-6 ss-card p-4 sm:p-5">
    <summary className="cursor-pointer font-semibold text-gray-900">Avaliar esta atividade <span className="font-normal text-sm text-gray-500">(opcional)</span></summary>
    <form className="mt-4" onSubmit={submit}>
      <p className="text-sm text-gray-600 mb-4">Sua opinião ajuda a avaliar a experiência de aprendizagem.</p>
      <div className="grid gap-3 sm:grid-cols-2">{ratings.map(([key, label]) => <label className="block text-sm text-gray-700" key={key}>{label}
        <select name={key} required disabled={pending} className="mt-1 w-full ss-field p-2 text-gray-900" defaultValue="">
          <option value="" disabled>Escolha de 1 a 5</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value}{value === 1 ? ' — Muito baixa' : value === 5 ? ' — Muito alta' : ''}</option>)}
        </select></label>)}</div>
      {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
      <Button type="submit" disabled={pending} fullWidth={false} className="mt-4">{pending ? 'Enviando…' : 'Enviar avaliação'}</Button>
    </form>
  </details>;
}
