import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Glyph from '../components/common/Glyph';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import StrategySurface from '../components/activities/StrategySurface';
import { useRemoteResource } from '../hooks/useRemoteResource';
import { learningRequest as request } from '../services/learningService';
import { apiErrorMessage } from '../services/api';
import './LearningSupport.css';
import './Learning.css';

const pathStates = { not_started: 'Não iniciada', in_progress: 'Em andamento', completed: 'Concluída' };
const levelNames = { 1: 'Inicial', 2: 'Em desenvolvimento', 3: 'Intermediário', 4: 'Avançado' };
const activityStates = { locked: 'Bloqueada', completed: 'Concluída', in_progress: 'Em andamento', available: 'Disponível', unavailable: 'Indisponível' };
const pathUrl = id => `/trilhas/${id}`;
const practicalUrl = (id, phase) => `${pathUrl(id)}/avaliacao/${phase}`;
const evolutionUrl = id => `/progresso/evolucao/${id}`;
const loadPaths = () => request('/learning-paths');
const loadRecommendations = () => request('/learning-recommendations');
const loadProfile = () => request('/persuasive-profile');

function PathIcon({ name }) {
  const text = name?.toLowerCase() || '';
  const icon = text.includes('tempo') ? 'clock' : text.includes('estresse') ? 'leaf' : text.includes('comunica') ? 'message' : text.includes('motiva') ? 'target' : text.includes('assertiv') ? 'shield' : 'clipboard';
  return <span className="lp-icon"><Glyph name={icon}/></span>;
}
function Frame({ children, back, backLabel = 'Voltar às trilhas' }) {
  return <div className="ls-page lp-page"><Header/><PageWrapper className="ls-content lp-content">
    {back && <Link to={back} className="ls-back">← {backLabel}</Link>}{children}
  </PageWrapper></div>;
}
function Meter({ value, label }) {
  return <div className="lp-meter"><div><span>{label}</span><strong>{value ?? '—'}{value != null ? '%' : ''}</strong></div><progress className="ls-progress" max="100" value={value ?? 0} aria-label={label}/></div>;
}
function AssessmentPrompt() {
  return <div className="lp-panel lp-callout"><div><h2>Conheça seu perfil primeiro</h2><p>Responda ao questionário de personalidade para receber uma jornada recomendada.</p></div><Link className="ls-button" to="/avaliacao">Fazer avaliação</Link></div>;
}
function PathCard({ path, priority }) {
  const activities = path.activities ?? [];
  return <Link className="lp-path-card" to={pathUrl(path.id)}>
    <div className="lp-card-top"><PathIcon name={path.name}/>{priority && <span className="ls-tag">Recomendada</span>}</div>
    <div><h3>{path.name}</h3><p>{path.objective}</p></div>
    <div className="lp-card-bottom"><div className="lp-meta"><span>{activities.length} {activities.length === 1 ? 'atividade' : 'atividades'}</span><span>{pathStates[path.state] || 'Não iniciada'}</span></div><Meter value={path.journey_progress} label="Jornada recomendada"/><div className="lp-card-action"><span>{path.state === 'completed' ? 'Revisar trilha' : path.state === 'in_progress' ? 'Continuar trilha' : 'Acessar trilha'}</span><Glyph name="arrow" size={18}/></div></div>
  </Link>;
}
export default function Learning() {
  const paths = useRemoteResource(loadPaths);
  const recommendations = useRemoteResource(loadRecommendations);
  const profile = useRemoteResource(loadProfile);
  const priorities = new Set(recommendations.data?.items?.map(r => r.path_id) ?? []);
  const explore = ['scenario_variety', 'moderate_variety', 'challenge_incentives', 'gradual_challenge'].filter(code => profile.data?.strategies?.some(s => s.code === code));
  return <Frame><div className="ls-hero"><p className="ls-eyebrow">Desenvolvimento</p><h1>Minhas trilhas</h1><p>Escolha uma competência e avance passo a passo.</p><div className="ls-shortcuts"><Link to="/">Próximas ações</Link><Link to="/aprendizagem/preferencias">Recursos e preferências</Link></div></div>
    {recommendations.data?.state === 'assessment_required' && <AssessmentPrompt/>}
    {recommendations.error && <p className="lp-muted" role="status">Não foi possível atualizar as recomendações. <button className="lp-text-link" onClick={recommendations.retry}>Tentar novamente</button></p>}
    {recommendations.data?.state === 'completed' && <p className="lp-note">Você concluiu suas jornadas recomendadas. As práticas continuam disponíveis para revisão.</p>}
    <section id="catalogo-trilhas" className="lp-section"><h2>Todas as competências</h2>
      {explore.length > 0 && recommendations.data?.state !== 'assessment_required' && <StrategySurface profile={profile.data} codes={explore} className="lp-muted">Explore outras competências e escolha as práticas que estão disponíveis para você.</StrategySurface>}
      {paths.loading && !paths.data ? <LoadingState/> : paths.error ? <ErrorState description={paths.error} onRetry={paths.retry}/> : paths.data?.length ? <div className="lp-grid">{paths.data.map(p => <PathCard key={p.id} path={p} priority={priorities.has(p.id)}/>)}</div> : <p className="ls-empty">Nenhuma trilha disponível no momento.</p>}
    </section>
  </Frame>;
}

function PracticalTile({ pathId, phase, availability, evolution }) {
  const initial = phase === 'initial';
  const sessionId = availability?.[`${phase}_session_id`];
  const available = availability?.[`${phase}_available`];
  const score = evolution?.[`${phase}_score`];
  const canOpen = Boolean(available || sessionId);
  const status = score != null ? 'Concluída' : sessionId ? 'Em andamento' : available ? 'Disponível' : 'Indisponível';
  return <div className="lp-stage"><span className={`lp-node ${score != null ? 'is-completed' : canOpen ? 'is-ready' : ''}`}><Glyph name={score != null ? 'check' : canOpen ? 'clipboard' : 'lock'} size={19}/></span><article className="lp-stage-card"><div className="lp-stage-head"><span className="lp-kicker">{initial ? 'Antes de praticar · Opcional' : 'Após a jornada'}</span><span className="lp-state">{status}</span></div><h3>Avaliação {initial ? 'inicial' : 'final'}</h3><p>{initial ? 'Registre seu desempenho antes das atividades, se quiser comparar os resultados depois.' : 'Compare seu desempenho após concluir a jornada recomendada.'}</p>{canOpen ? <Link className="ls-button ls-button-secondary" to={practicalUrl(pathId, phase)}>{score != null ? 'Ver resultado' : sessionId ? 'Retomar avaliação' : 'Realizar avaliação'}</Link> : <p className="lp-muted">{initial ? 'Disponível somente antes de iniciar as práticas.' : 'Conclua as atividades obrigatórias para liberar.'}</p>}</article></div>;
}
function ActivityTile({ activity: a, start, pending, recommended }) {
  const ready = Boolean(a.available || a.active_attempt_id);
  const done = a.state === 'completed';
  return <div className="lp-stage"><span className={`lp-node ${done ? 'is-completed' : ready ? 'is-ready' : ''}`}>{done ? <Glyph name="check" size={19}/> : a.state === 'locked' || a.state === 'unavailable' ? <Glyph name="lock" size={18}/> : a.level}</span><article className={`lp-stage-card${recommended ? ' is-recommended' : ''}`}><div className="lp-stage-head"><span className="lp-kicker">Nível {a.level}{levelNames[a.level] ? ` · ${levelNames[a.level]}` : ''}</span><span className="lp-state">{activityStates[a.state] || (a.available ? 'Disponível' : 'Indisponível')}</span></div><h3>{a.title}</h3><p>{recommended ? 'Próxima prática recomendada' : a.required ? 'Jornada recomendada' : 'Revisão opcional'}{a.estimated_minutes != null ? ` · ${a.estimated_minutes} min` : ''}</p>{ready && <button type="button" className={`ls-button${recommended ? '' : ' ls-button-secondary'}`} disabled={pending} onClick={() => start(a)}>{a.active_attempt_id ? 'Retomar prática' : done ? 'Repetir prática' : 'Iniciar prática'}</button>}{!ready && a.state === 'locked' && <p className="lp-muted">Conclua as práticas anteriores da jornada recomendada para continuar.</p>}</article></div>;
}
function PathDetail({ pathId }) {
  const navigate = useNavigate();
  const load = useCallback(() => request(`/learning-paths/${pathId}`), [pathId]);
  const loadPractical = useCallback(async () => { const [availability, evolution] = await Promise.all([request(`/learning-paths/${pathId}/practical-assessments`), request(`/learning-paths/${pathId}/evolution`)]); return {availability, evolution}; }, [pathId]);
  const path = useRemoteResource(load);
  const practical = useRemoteResource(loadPractical);
  const recommendations = useRemoteResource(loadRecommendations);
  const [pending, setPending] = useState(false), [failure, setFailure] = useState('');
  const busy = useRef(false);
  async function start(a) {
    if (busy.current) return;
    busy.current = true; setPending(true); setFailure('');
    try { const attempt = await request(`/learning-paths/${pathId}/activities/${a.activity_id}/start`, {}); navigate(`/desafio/${attempt.id}`, { state: { pathId } }); }
    catch (e) { setFailure(apiErrorMessage(e)); path.retry(); practical.retry(); recommendations.retry(); }
    finally { busy.current = false; setPending(false); }
  }
  const p = path.data;
  const rec = recommendations.data?.items?.find(r => r.path_id === pathId);
  const requiresAssessment = p?.assessment_required || recommendations.data?.state === 'assessment_required';
  return <Frame back="/trilhas">{path.loading && !p ? <LoadingState/> : path.error ? <ErrorState description={path.error} onRetry={path.retry}/> : p && <>
    <div className="ls-hero lp-detail-hero"><PathIcon name={p.name}/><p className="ls-eyebrow">Trilha de aprendizagem</p><h1>{p.name}</h1><p>{p.objective}</p></div>
    {requiresAssessment ? <AssessmentPrompt/> : <>
      <div className="lp-panel lp-summary"><div className="lp-stage-head"><h2>Seu progresso</h2><span className="ls-tag">{pathStates[p.state] || 'Não iniciada'}</span></div><Meter value={p.journey_progress} label="Jornada recomendada"/><p className="lp-muted">{p.entry_level ? `Ponto de entrada recomendado: nível ${p.entry_level}. ` : ''}As práticas de níveis anteriores são opcionais.</p><div className="lp-coverage"><span>Atividades de toda a trilha</span><strong>{p.catalog_coverage ?? '—'}%</strong></div><Link className="lp-text-link" to={evolutionUrl(pathId)}>Ver resultados e evolução →</Link></div>
      {failure && <div className="ls-notice ls-notice-error" role="alert">{failure}</div>}
      <section className="lp-section"><h2>Sua jornada</h2><p className="lp-muted">Comece pela avaliação opcional ou siga diretamente para uma prática disponível.</p>
        {practical.error && <ErrorState title="Não foi possível consultar as avaliações" description={practical.error} onRetry={practical.retry}/>}
        {practical.loading && !practical.data && <p role="status" className="lp-muted">Carregando avaliações…</p>}
        <div className="lp-timeline">
          {practical.data && !practical.error && <PracticalTile pathId={pathId} phase="initial" {...practical.data}/>}
          {(p.activities ?? []).map(a => <ActivityTile key={a.item_id} activity={a} start={start} pending={pending || path.loading} recommended={rec?.activity_id === a.activity_id}/>)}
          {practical.data && !practical.error && <PracticalTile pathId={pathId} phase="final" {...practical.data}/>}
        </div>
      </section>
    </>}
  </>}</Frame>;
}
export function LearningPathPage() { const { pathId } = useParams(); return <PathDetail key={pathId} pathId={pathId}/>; }

function PracticalScreen({ pathId, phase }) {
  const initial = phase === 'initial';
  const load = useCallback(async () => {
    const [path, availability] = await Promise.all([request(`/learning-paths/${pathId}`), request(`/learning-paths/${pathId}/practical-assessments`)]);
    const sessionId = availability[`${phase}_session_id`];
    const session = sessionId ? await request(`/practical-assessments/${sessionId}`) : null;
    return {path, availability, session};
  }, [pathId, phase]);
  const resource = useRemoteResource(load);
  const [failure, setFailure] = useState(''), [pending, setPending] = useState(false);
  const busy = useRef(false);
  async function act(operation) {
    if (busy.current) return;
    busy.current = true; setPending(true); setFailure('');
    try { const session = await operation(); resource.update({...resource.data, session}); }
    catch (e) { setFailure(apiErrorMessage(e)); }
    finally { busy.current = false; setPending(false); }
  }
  const data = resource.data, session = data?.session;
  const questions = session?.questions ?? [], answers = session?.answers ?? {};
  const answered = questions.filter(q => Boolean(answers[q.id])).length;
  const completed = session?.status === 'completed';
  return <Frame back={pathUrl(pathId)} backLabel="Voltar à jornada"><div className="ls-hero"><p className="ls-eyebrow">{data?.path.name || 'Avaliação prática'}</p><h1>Avaliação {initial ? 'inicial' : 'final'}</h1><p>{initial ? 'Registre seu desempenho antes das práticas. Esta avaliação é opcional.' : 'Responda às situações práticas para comparar seu desempenho.'}</p></div>
    {resource.loading && !data ? <LoadingState/> : resource.error ? <ErrorState description={resource.error} onRetry={resource.retry}/> : data && <>
      {failure && <div className="ls-notice ls-notice-error" role="alert">{failure} <button onClick={resource.retry}>Atualizar</button></div>}
      {!session ? <div className="lp-panel"><h2>{data.availability[`${phase}_available`] ? 'Pronto para começar?' : 'Avaliação indisponível'}</h2><p className="lp-muted">{data.availability[`${phase}_available`] ? 'Escolha uma alternativa em cada situação. Suas respostas serão salvas conforme você avança.' : initial ? 'A avaliação inicial deve acontecer antes das práticas.' : 'Conclua a jornada recomendada para liberar a avaliação final.'}</p>{data.availability[`${phase}_available`] && <button className="ls-button" disabled={pending || resource.loading} onClick={() => act(() => request(`/learning-paths/${pathId}/practical-assessments`, {phase}))}> {pending ? 'Iniciando…' : 'Começar avaliação'}</button>}<Link className="lp-text-link" to={pathUrl(pathId)}>{initial ? 'Voltar às práticas' : 'Voltar à jornada'}</Link></div> : <>
        {session.result && <div className="lp-panel lp-result" role="status"><p>Avaliação concluída</p><strong>{session.result.score}<small>/100</small></strong>{initial && session.result.baseline_valid === false && <p>Este resultado não poderá ser usado como comparação inicial, pois já houve prática.</p>}<Link className="ls-button" to={initial ? pathUrl(pathId) : evolutionUrl(pathId)}>{initial ? 'Continuar minha jornada' : 'Ver minha evolução'}</Link></div>}
        <Meter value={questions.length ? Math.round(answered / questions.length * 100) : 0} label={`${answered} de ${questions.length} respostas`}/>
        <form className="lp-questions" onSubmit={e => { e.preventDefault(); act(() => request(`/practical-assessments/${session.id}/complete`, {})); }}>
          {questions.map((q, i) => <div className="lp-question" key={q.id}><fieldset className="lp-question-group" disabled={pending || completed || resource.loading}><legend><span className="lp-question-number">Questão {i + 1} de {questions.length}</span><span className="lp-question-title">{q.scenario}</span></legend>{q.options.map(o => <label className={`lp-option${answers[q.id] === o.id ? ' is-selected' : ''}`} key={o.id}><input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => act(() => request(`/practical-assessments/${session.id}/responses`, {answers: {[q.id]: o.id}}))}/><span>{o.text}</span></label>)}</fieldset></div>)}
          {!completed && !session.result && <button className="ls-button lp-full" disabled={pending || resource.loading || !questions.length || answered !== questions.length}>{pending ? 'Salvando…' : 'Concluir avaliação prática'}</button>}
        </form>
        {session.feedback?.length > 0 && <section className="lp-panel"><h2>Feedback da avaliação</h2>{session.feedback.map((f, i) => <p key={i} className="lp-muted">{f.rationale}</p>)}</section>}
        {session.interpretation && <p className="lp-muted">{session.interpretation}</p>}
      </>}
    </>}
  </Frame>;
}
export function PracticalPage() { const { pathId, phase } = useParams(); if (!['initial', 'final'].includes(phase)) return <Frame back={pathUrl(pathId)}><ErrorState title="Avaliação não encontrada"/></Frame>; return <PracticalScreen key={`${pathId}:${phase}`} pathId={pathId} phase={phase}/>; }

function EvolutionScreen({ pathId }) {
  const load = useCallback(async () => { const [path, evolution, availability] = await Promise.all([request(`/learning-paths/${pathId}`), request(`/learning-paths/${pathId}/evolution`), request(`/learning-paths/${pathId}/practical-assessments`)]); return {path, evolution, availability}; }, [pathId]);
  const {data, loading, error, retry} = useRemoteResource(load);
  const e = data?.evolution;
  return <Frame back="/progresso" backLabel="Voltar ao progresso"><div className="ls-hero"><p className="ls-eyebrow">Resultados de aprendizagem</p><h1>{data?.path.name || 'Sua evolução'}</h1><p>Compare seu desempenho nas situações práticas antes e depois da jornada.</p></div>{loading && !data ? <LoadingState/> : error ? <ErrorState description={error} onRetry={retry}/> : data && <><div className="lp-panel"><h2>Desempenho prático</h2><div className="lp-score-grid">{[['initial','Inicial'], ['final','Final']].map(([phase,label]) => <div key={phase}><span>{label}</span><strong>{e[`${phase}_score`] ?? '—'}{e[`${phase}_score`] != null && <small>/100</small>}</strong>{data.availability[`${phase}_session_id`] && <Link className="lp-text-link" to={practicalUrl(pathId,phase)}>Ver avaliação</Link>}</div>)}</div><div className="lp-evolution"><span>Evolução observada</span><strong>{e.measured === false || e.evolution_pp == null ? 'Ainda não medida' : `${e.evolution_pp > 0 ? '+' : ''}${e.evolution_pp} pontos percentuais`}</strong><p className="lp-muted">{e.measured === false || e.evolution_pp == null ? 'Para comparar, é necessário concluir a avaliação inicial antes das práticas e a avaliação final após a jornada.' : 'A diferença representa o desempenho nas questões práticas, não uma alteração no resultado do Big Five.'}</p></div><Link className="ls-button ls-button-secondary" to={pathUrl(pathId)}>Abrir minha jornada</Link></div><div className="lp-panel"><h2>Progresso da trilha</h2><Meter value={data.path.journey_progress} label="Jornada recomendada"/><Meter value={data.path.catalog_coverage} label="Cobertura de todas as práticas"/></div></>}</Frame>;
}
export function EvolutionPage() { const {pathId} = useParams(); return <EvolutionScreen key={pathId} pathId={pathId}/>; }
