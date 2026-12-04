import { useCallback, useState } from 'react';
import { useRemoteResource } from '../../hooks/useRemoteResource';
import { learningRequest as request } from '../../services/learningService';
import { apiErrorMessage } from '../../services/api';
export default function AssessmentHistory() {
  const [offset,setOffset]=useState(0),[selected,setSelected]=useState(null),[error,setError]=useState('');
  const load=useCallback(()=>request(`/assessments/history?limit=10&offset=${offset}`),[offset]);
  const {data,error:loadError,retry}=useRemoteResource(load);
  async function show(id){try{setSelected(await request(`/assessments/${id}/result`));setError('');}catch(e){setError(apiErrorMessage(e));}}
  return <section className="ss-card p-5 my-6"><h2 className="text-lg font-semibold text-gray-900">Histórico de avaliações</h2>{(error||loadError)&&<p role="alert">{error||loadError}<button onClick={retry}>Tentar novamente</button></p>}{data?.items.map(a=><div key={a.id} className="border-b border-gray-200 py-3 flex flex-wrap items-center justify-between gap-2"><span>{new Date(a.started_at).toLocaleString('pt-BR')} · {a.completed_at?'Concluída':'Em andamento'}</span>{a.result_id&&<button className="ss-action ss-action-secondary" onClick={()=>show(a.id)}>Consultar resultado</button>}</div>)}<button className="ss-action ss-action-secondary mt-3" disabled={!offset} onClick={()=>setOffset(Math.max(0,offset-10))}>Anterior</button><button className="ss-action ss-action-secondary ml-2 mt-3" disabled={!data||offset+10>=data.total} onClick={()=>setOffset(offset+10)}>Próxima</button>{selected&&<div className="ss-card p-4 mt-4"><h3>Resultado de {new Date(selected.completed_at).toLocaleString('pt-BR')}</h3>{selected.scores.map(s=><p key={s.competency_id}>{s.name}: {s.normalized_score}/100 · {s.level}</p>)}<button onClick={()=>setSelected(null)}>Fechar resultado histórico</button></div>}</section>;
}
