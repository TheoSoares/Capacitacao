import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { useRemoteResource } from '../hooks/useRemoteResource';
import { learningRequest as request } from '../services/learningService';
import { apiErrorMessage } from '../services/api';
import './LearningSupport.css';

const preferenceGroups = [
  { title: 'Experiência de aprendizagem', fields: [
    ['personalization_enabled', 'Personalizar experiência', 'Adaptar orientações e incentivos ao seu perfil.'],
    ['goals_enabled', 'Sugestões de metas', 'Receber sugestões para organizar suas próximas práticas.'],
    ['rewards_enabled', 'Exibir conquistas', 'Visualizar os reconhecimentos pelo seu progresso.'],
    ['reduced_stimulation', 'Reduzir estímulos', 'Ter uma experiência com menos incentivos e distrações.'],
  ] },
  { title: 'Lembretes', fields: [['reminders_enabled', 'Receber lembretes internos', 'Acompanhar sugestões de continuidade dentro da plataforma.']] },
  { title: 'Participação social', fields: [
    ['social_enabled', 'Participação social voluntária', 'Participar de desafios coletivos, se desejar.'],
    ['public_recognition', 'Reconhecimento público', 'Autorizar a exibição do seu apelido nos recursos sociais.'],
  ] },
];
const goalStates = { active: 'Ativa', completed: 'Concluída', disabled: 'Desativada', expired: 'Encerrada', scheduled: 'Programada', pending: 'Pendente' };
const metrics = { active_days: 'Dias ativos', weekly_frequency: 'Frequência semanal', activities_started: 'Atividades iniciadas', activities_completed: 'Concluídas', activities_abandoned: 'Abandonadas', completion_rate: 'Taxa de conclusão', active_seconds_estimated: 'Segundos ativos estimados', mean_satisfaction: 'Satisfação média', mean_usefulness: 'Utilidade média' };

function Section({ id, number, title, description, children }) {
  return <section id={id} className="ls-section" aria-labelledby={`${id}-title`}>
    <div className="ls-section-heading"><span className="ls-section-number" aria-hidden="true">{number}</span><div><h2 id={`${id}-title`}>{title}</h2><p>{description}</p></div></div>
    <div className="ls-section-body">{children}</div>
  </section>;
}
function Toggle({ name, label, description, value }) {
  return <label className="ls-toggle"><span><strong>{label}</strong><small>{description}</small></span><input name={name} type="checkbox" defaultChecked={value} /></label>;
}
function Field({ label, children, hint }) {
  return <label className="ls-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
function Empty({ children }) { return <p className="ls-empty">{children}</p>; }
function Progress({ value, label }) { return <progress className="ls-progress" value={value} max="100" aria-label={label} />; }
function PreferenceForm({ preferences, pending, act }) {
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {};
    const toggleNames = preferenceGroups.flatMap(group => group.fields.map(([name]) => name));
    Object.entries(preferences).forEach(([k, v]) => {
      if (!f.has(k) && !toggleNames.includes(k)) return;
      body[k] = typeof v === 'boolean' ? f.has(k) : typeof v === 'number' ? Number(f.get(k)) : f.get(k) || null;
    });
    act('/learning-preferences', body, 'patch');
  }
  return <form key={JSON.stringify(preferences)} onSubmit={submit}>
    <fieldset disabled={pending} className="ls-fieldset">
      {preferenceGroups.map(group => <div className="ls-pref-group" key={group.title}>
        <h3>{group.title}</h3>
        {group.fields.filter(([name]) => typeof preferences[name] === 'boolean').map(([name, label, description]) => <Toggle key={name} name={name} label={label} description={description} value={preferences[name]} />)}
        {group.title === 'Lembretes' && <div className="ls-fields-grid">
          <Field label="Lembretes por semana"><input name="reminders_per_week" type="number" min="0" max="3" defaultValue={preferences.reminders_per_week} required /></Field>
          <Field label="Fuso horário" hint="Ex.: America/Sao_Paulo"><input name="timezone" defaultValue={preferences.timezone ?? ''} required /></Field>
          <Field label="Início do horário de silêncio" hint="Hora de 0 a 23"><input name="quiet_start" type="number" min="0" max="23" defaultValue={preferences.quiet_start} required /></Field>
          <Field label="Fim do horário de silêncio" hint="Hora de 0 a 23"><input name="quiet_end" type="number" min="0" max="23" defaultValue={preferences.quiet_end} required /></Field>
        </div>}
        {group.title === 'Participação social' && <Field label="Apelido público" hint="Visível somente mediante sua autorização."><input name="public_alias" defaultValue={preferences.public_alias ?? ''} placeholder="Seu apelido" /></Field>}
      </div>)}
      <div className="ls-actions ls-save"><button className="ls-button" disabled={pending}>{pending ? 'Aguarde…' : 'Salvar preferências'}</button></div>
    </fieldset>
  </form>;
}

export default function LearningSupport() {
  const load = useCallback(async () => {
    const names = ['learning-preferences', 'learning-goals', 'learning-goals/suggestions', 'learning-reminders', 'learning-achievements', 'learning-challenges', 'engagement', 'research-studies'];
    const values = await Promise.all(names.map(n => request(`/${n}`)));
    return Object.fromEntries(names.map((n, i) => [n, values[i]]));
  }, []);
  const { data, error, loading, retry } = useRemoteResource(load);
  const { hash } = useLocation();
  const ready = Boolean(data);
  useEffect(() => {
    if (!ready || !['#preferencias', '#metas', '#lembretes', '#conquistas', '#desafios', '#indicadores', '#pesquisas'].includes(hash)) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [ready, hash]);
  const [failure, setFailure] = useState(''), [pending, setPending] = useState(false), [success, setSuccess] = useState('');
  const busy = useRef(false), requestKeys = useRef(new Map());
  function keyFor(value) {
    const signature = JSON.stringify(value);
    if (!requestKeys.current.has(signature)) requestKeys.current.set(signature, crypto.randomUUID());
    return requestKeys.current.get(signature);
  }
  async function act(path, body, method) {
    if (busy.current) return;
    busy.current = true; setPending(true); setFailure(''); setSuccess('');
    try { await request(path, body, method); setSuccess(path === '/learning-preferences' ? 'Preferências salvas.' : 'Alteração salva.'); retry(); }
    catch (e) { setFailure(apiErrorMessage(e)); }
    finally { busy.current = false; setPending(false); }
  }
  const reminders = data?.['learning-reminders'].filter(r => !r.dismissed_at) ?? [];
  const achievements = data?.['learning-achievements'].filter(a => a.presentation_enabled) ?? [];
  return <div className="ls-page"><Header /><PageWrapper className="ls-content">
    <div className="ls-hero">
      <Link to="/trilhas" className="ls-back">← Voltar às trilhas</Link>
      <p className="ls-eyebrow">Minha aprendizagem</p>
      <h1>Seu desenvolvimento</h1>
      <p>Organize suas metas, acompanhe suas conquistas e ajuste a experiência ao seu ritmo.</p>
      <nav className="ls-shortcuts" aria-label="Seções de desenvolvimento">
        {[['preferencias','Preferências'],['metas','Metas'],['lembretes','Lembretes'],['conquistas','Conquistas'],['desafios','Desafios'],['indicadores','Indicadores'],['pesquisas','Pesquisas']].map(([id,label]) => <Link key={id} to={`#${id}`}>{label}</Link>)}
      </nav>
    </div>
    {loading && !data && <LoadingState />}
    {error && <ErrorState description={error} onRetry={retry} />}
    {failure && <div className="ls-notice ls-notice-error" role="alert">{failure} <button type="button" onClick={retry}>Atualizar dados</button></div>}
    {success && <p className="ls-notice ls-notice-success" role="status">{success}</p>}
    {data && <div className="ls-sections">
      <Section id="preferencias" number="01" title="Preferências e privacidade" description="Escolha quais recursos deseja utilizar. Você pode alterá-los a qualquer momento.">
        <PreferenceForm preferences={data['learning-preferences']} pending={pending || loading} act={act} />
      </Section>
      <Section id="metas" number="02" title="Metas" description="Defina objetivos alcançáveis e acompanhe suas atividades concluídas.">
        {data['learning-goals/suggestions'].map(g => <article className="ls-item ls-suggestion" key={g.path_id}><div><span className="ls-tag">Sugestão</span><h3>{g.title}</h3><p>{g.target} atividades</p></div><button disabled={pending || loading} className="ls-button ls-button-secondary" onClick={() => act('/learning-goals', { ...g, request_key: keyFor(g) })}>Aceitar meta</button></article>)}
        <form className="ls-item" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); act('/learning-goals', { request_key: keyFor(Object.fromEntries(f)), title: f.get('title'), target: Number(f.get('target')), starts_at: new Date(f.get('start')).toISOString(), ends_at: new Date(f.get('end')).toISOString(), timezone: data['learning-preferences'].timezone }); }}>
          <fieldset disabled={pending || loading} className="ls-fieldset"><legend>Criar meta pessoal</legend>
            <div className="ls-fields-grid"><Field label="Título"><input name="title" required maxLength="180" placeholder="Ex.: praticar comunicação" /></Field><Field label="Quantidade de atividades"><input type="number" name="target" min="1" max="100" defaultValue="1" required /></Field><Field label="Início"><input type="datetime-local" name="start" required /></Field><Field label="Fim"><input type="datetime-local" name="end" required /></Field></div>
            <div className="ls-actions"><button className="ls-button">Criar meta</button></div>
          </fieldset>
        </form>
        {!data['learning-goals'].length && <Empty>Você ainda não possui metas.</Empty>}
        {data['learning-goals'].map(g => <form className="ls-item" key={`${g.id}-${g.title}-${g.target}`} onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); act(`/learning-goals/${g.id}`, { title: f.get('title'), target: Number(f.get('target')) }, 'patch'); }}>
          <div className="ls-item-heading"><h3>{g.title}</h3><span className="ls-tag">{goalStates[g.state] ?? g.state}</span></div>
          <p>{g.count} de {g.target} atividades · {g.progress_percent}%</p><Progress value={g.progress_percent} label={`Progresso da meta ${g.title}`} />
          <div className="ls-fields-grid"><Field label="Título"><input name="title" defaultValue={g.title} required /></Field><Field label="Quantidade"><input name="target" type="number" min="1" max="100" defaultValue={g.target} required /></Field></div>
          <div className="ls-actions"><button className="ls-button ls-button-secondary" disabled={pending || loading || g.state === 'completed'}>Ajustar</button><button className="ls-button ls-button-quiet" type="button" disabled={pending || loading || g.state === 'disabled'} onClick={() => act(`/learning-goals/${g.id}`, { deactivate: true }, 'patch')}>Desativar</button></div>
        </form>)}
      </Section>
      <Section id="lembretes" number="03" title="Lembretes" description="Sugestões para retomar seu desenvolvimento quando for conveniente.">
        {!reminders.length && <Empty>Nenhum lembrete disponível.</Empty>}
        {reminders.map(r => <article key={r.id} className="ls-item"><p>{r.message}</p><div className="ls-actions"><Link className="ls-button ls-button-secondary" to="/trilhas">Abrir trilhas</Link>{['read','dismiss'].map(action => <button disabled={pending || loading || (action === 'read' && Boolean(r.read_at))} className="ls-button ls-button-quiet" key={action} onClick={() => act(`/learning-reminders/${r.id}`, { action }, 'patch')}>{action === 'read' ? (r.read_at ? 'Lido' : 'Marcar como lido') : 'Dispensar'}</button>)}</div></article>)}
      </Section>
      <Section id="conquistas" number="04" title="Conquistas" description="Reconheça sua participação e os objetivos que você já alcançou.">
        {!achievements.length && <Empty>Nenhuma conquista disponível para exibição.</Empty>}
        <div className="ls-achievements">{achievements.map(a => <article className={`ls-achievement ${a.earned_at ? 'is-earned' : ''}`} key={a.id}><span aria-hidden="true" className="ls-achievement-icon">{a.earned_at ? '✓' : '◇'}</span><div><span className="ls-tag">{a.earned_at ? 'Conquistada' : 'A conquistar'}</span><h3>{a.title}</h3><p>{a.description}</p></div></article>)}</div>
      </Section>
      <Section id="desafios" number="05" title="Desafios coletivos" description="Participe de objetivos em grupo de forma voluntária.">
        {!data['learning-challenges'].length && <Empty>Nenhum desafio disponível.</Empty>}
        {data['learning-challenges'].map(c => <article key={c.id} className="ls-item"><div className="ls-item-heading"><h3>{c.title}</h3>{c.joined && <span className="ls-tag">Participando</span>}</div><p>{c.description}</p><div className="ls-challenge-stats"><strong>{c.collective_count}/{c.target}</strong><span>contribuições coletivas</span></div><progress className="ls-progress" value={c.collective_count} max={c.target} aria-label="Progresso coletivo" /><p>{c.participants} participantes · Sua contribuição: {c.my_contribution}</p>{c.recognition.map((r,i) => <p key={i}>{r.alias}: {r.contributions}</p>)}{c.joined ? <div className="ls-actions"><button className="ls-button ls-button-quiet" disabled={pending || loading} onClick={() => act(`/learning-challenges/${c.id}/leave`, {})}>Sair do desafio</button></div> : <form onSubmit={e => { e.preventDefault(); act(`/learning-challenges/${c.id}/join`, { consent: true }); }}><label className="ls-consent"><input type="checkbox" required disabled={!c.social_enabled || c.left || pending || loading} /> <span>Concordo em participar voluntariamente deste desafio coletivo.</span></label>{!c.social_enabled && <p className="ls-help">Habilite a participação social nas preferências para aderir.</p>}<button disabled={pending || loading || !c.social_enabled || c.left} className="ls-button">Participar</button></form>}</article>)}
      </Section>
      <Section id="indicadores" number="06" title="Indicadores" description="Acompanhe sua participação nos últimos 30 dias.">
        <dl className="ls-metrics">{Object.entries(metrics).map(([k,l]) => <div key={k}><dt>{l}</dt><dd>{data.engagement[k] ?? 'Sem dados'}</dd></div>)}</dl>
        <p className="ls-help">O tempo ativo é uma estimativa baseada em sinais de interação, não uma medida de aprendizagem.</p>
      </Section>
      <Section id="pesquisas" number="07" title="Pesquisas voluntárias" description="Sua participação é opcional e não interfere no acesso às atividades.">
        {!data['research-studies'].length && <Empty>Nenhuma pesquisa disponível no momento.</Empty>}
        {data['research-studies'].map(s => <article className="ls-item" key={s.id}><h3>{s.title}</h3><p className="ls-research-text">{s.protocol}</p><div className="ls-consent-text">{s.consent_text}</div>{s.participation ? <><p className="ls-tag">{s.participation.withdrawn_at ? 'Participação encerrada' : 'Participação ativa'}</p><div className="ls-actions"><button disabled={pending || loading || !!s.participation.withdrawn_at} className="ls-button ls-button-quiet" onClick={() => act(`/research-studies/${s.id}/withdraw`, {})}>Retirar consentimento</button></div></> : <form onSubmit={e => { e.preventDefault(); act(`/research-studies/${s.id}/enroll`, { consent: true, consent_version: s.consent_version }); }}><label className="ls-consent"><input type="checkbox" required disabled={pending || loading || !s.enrollment_available} /><span>Li os termos e consinto voluntariamente com a participação.</span></label><button className="ls-button" disabled={pending || loading || !s.enrollment_available}>Participar da pesquisa</button></form>}</article>)}
      </Section>
    </div>}
  </PageWrapper></div>;
}
