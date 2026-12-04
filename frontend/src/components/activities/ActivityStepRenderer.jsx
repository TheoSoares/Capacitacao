import { useState } from 'react';
import StrategySurface from './StrategySurface';

const fieldClass = 'mt-2 w-full ss-field px-3 py-3 text-sm text-gray-900';

function GuidedExerciseStep({ value, onChange, id }) {
  return <label htmlFor={id} className="block text-sm text-gray-700">Sua resposta
    <textarea id={id} value={value.text || ''} onChange={(e) => onChange({ ...value, text: e.target.value })} rows={4} maxLength={10000} required className={fieldClass} />
  </label>;
}
function ChoiceStep({ step, value, onChange, id }) {
  return <div className="space-y-2">{step.options.map((option) => <label key={option.id} className="flex gap-3 ss-option p-3 text-sm text-gray-700">
    <input type="radio" name={id} value={option.id} checked={value.option_id === option.id} onChange={() => onChange({ ...value, option_id: option.id })} required className="accent-purple-700" />
    {option.label}
  </label>)}</div>;
}
function MappingStep({ step, value, onChange, id }) {
  const key = step.type === 'classification' ? 'assignments' : 'allocations';
  return <div className="space-y-4">{step.items.map((item) => <label key={item.id} htmlFor={`${id}-${item.id}`} className="block text-sm text-gray-700">{item.label}
    <select id={`${id}-${item.id}`} required value={value[key]?.[item.id] || ''} onChange={(e) => onChange({ ...value, [key]: { ...value[key], [item.id]: e.target.value } })} className={fieldClass}>
      <option value="">{step.type === 'planning' ? 'Selecione um período ou espaço' : 'Selecione uma categoria'}</option>
      {step.options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
    </select>
  </label>)}</div>;
}
function OrderingStep({ step, value, onChange }) {
  function move(index, direction) {
    const ids = [...value.option_ids];
    [ids[index], ids[index + direction]] = [ids[index + direction], ids[index]];
    onChange({ ...value, option_ids: ids });
  }
  return <ol className="space-y-2">{value.option_ids.map((optionId, index) => {
    const label = step.options.find((option) => option.id === optionId)?.label;
    return <li key={optionId} className="flex items-center gap-2 ss-option p-3">
      <span className="flex-1 min-w-0 text-sm text-gray-700">{index + 1}. {label}</span>
      <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Mover ${label} para cima`} className="p-2 text-purple-800 disabled:opacity-30">↑</button>
      <button type="button" disabled={index === value.option_ids.length - 1} onClick={() => move(index, 1)} aria-label={`Mover ${label} para baixo`} className="p-2 text-purple-800 disabled:opacity-30">↓</button>
    </li>;
  })}</ol>;
}

const renderers = {
  guided_exercise: GuidedExerciseStep,
  multiple_choice: ChoiceStep,
  branching_scenario: ChoiceStep,
  classification: MappingStep,
  planning: MappingStep,
  ordering: OrderingStep,
};

export default function ActivityStepRenderer({ step, number, answer, reflection, reflectionPrompt, reflectionProfile, reflectionCodes = [], completed, disabled, sending, onSubmit }) {
  const [value, setValue] = useState(() => answer || (step.type === 'ordering'
    ? { type: step.type, option_ids: step.options.map((option) => option.id) }
    : { type: step.type }));
  const [reflectionText, setReflectionText] = useState(reflection || '');
  const Renderer = renderers[step.type];
  function submit(event) {
    event.preventDefault();
    const response = value.type === 'guided_exercise' ? { ...value, text: value.text?.trim() } : value;
    onSubmit(step.id, { answer: response, ...(reflectionPrompt && reflectionText.trim() ? { reflection: reflectionText.trim() } : {}) });
  }
  return <section className="ss-card p-4 sm:p-5">
    <h2 className="font-semibold text-gray-900 mb-3">Etapa {number}{!step.required && ' · opcional'}{completed && ' · concluída'}</h2>
    <p className="text-gray-700 text-sm whitespace-pre-wrap mb-4">{step.prompt}</p>
    {!Renderer ? <p role="alert" className="text-sm text-red-700">Este tipo de etapa ainda não é suportado nesta versão da interface.</p> :
      <form onSubmit={submit}>
        <fieldset disabled={disabled || completed}>
          <legend className="sr-only">Resposta da etapa {number}</legend>
          <Renderer step={step} value={value} onChange={setValue} id={`step-${step.id}`} />
          {reflectionPrompt && <StrategySurface profile={reflectionProfile} codes={reflectionCodes} className="mt-4">
            {recordUse => <label className="block text-sm text-gray-700">{reflectionPrompt} <span className="text-gray-500">(opcional)</span>
              {reflectionCodes.length > 0 && <span className="block text-xs text-gray-500 mt-1">Reserve um momento para pensar na sua resposta. Se quiser registrá-la, ela será salva junto com esta etapa.</span>}
              <textarea value={reflectionText} onChange={(event) => { setReflectionText(event.target.value); if (reflectionCodes.length) recordUse(); }} maxLength={10000} rows={3} className={fieldClass} />
            </label>}
          </StrategySurface>}
          {!completed && <button type="submit" disabled={disabled || (step.type === 'guided_exercise' && !value.text?.trim())} className="ss-action ss-action-primary mt-4 text-sm">{sending ? 'Enviando…' : 'Enviar resposta'}</button>}
        </fieldset>
        {completed && reflection && !reflectionPrompt && <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">Reflexão salva: {reflection}</p>}
      </form>}
  </section>;
}
