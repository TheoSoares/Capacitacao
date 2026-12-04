# SoftSkills Lab — Frontend

React + Vite + React Router + Tailwind + Recharts, integrado à API FastAPI oficial:

**Cadastro/login → questionário IPIP → traços Big Five e soft skills → recomendações → atividades por etapas → histórico.**

O contrato atual é Assessment Version 1, 50 perguntas com cinco alternativas, cinco `trait_scores`, seis `scores`, quatro níveis e até três recomendações. Scoring e algoritmo usam `v1`. Perguntas, alternativas, resultados, competências, recomendações e etapas são renderizados a partir da API, sem limitar suas listas no frontend.

O backend calcula scores, níveis, foco, seleção de atividades, progresso oficial e conclusão. O frontend apresenta os dados e coleta respostas; não normaliza scores nem substitui respostas da API por mocks.

## Executar localmente

Com as dependências já instaladas:

```bash
npm run dev
```

O Vite usa `http://localhost:5173`. `VITE_API_URL` configura a instância Axios; o padrão é `http://localhost:8000`. Para outro endereço, configure `.env.local` e reinicie o Vite. A origem do frontend precisa estar autorizada em `CORS_ORIGINS` no backend.

O banco local preparado para este contrato é `softskills_ipip_complete_dev`. Na pasta `backend`, inicie explicitamente a API com essa base:

```bash
POSTGRES_DB=softskills_ipip_complete_dev .venv/bin/python -m uvicorn app.main:app --reload --port 8000
```

A variável vale apenas para esse processo; `.env` não foi alterado. Para preparar outro ambiente, consulte a [documentação do backend](../backend/docs/implementation/SoftSkills_Lab_Implementacao.md). A integração não migra bancos nem modifica catálogo. Se a API apontar para uma definição incompatível, recomeçar o questionário não corrige a configuração do servidor. Contas e referências de outro banco não são transferidas automaticamente.

## Rotas e contratos

| Rota | Conteúdo | Acesso |
|---|---|---|
| `/` | Competências ativas de `GET /competencies` | Público |
| `/entrar` | Cadastro/login | Público |
| `/como-funciona` | Explicação do fluxo | Público |
| `/avaliacao` | Perguntas/opções da API e envio de IDs | Autenticado |
| `/resultado` | Seção Big Five separada das soft skills; foco da API | Autenticado |
| `/recomendacoes` | Itens na ordem recebida e início/retomada | Autenticado |
| `/desafio/:attemptId` | Conteúdo, respostas, feedback, reflexão e progresso | Autenticado |
| `/trilhas` | Jornadas, recomendações contínuas, avaliações práticas e evolução | Autenticado |
| `/aprendizagem/preferencias` | Preferências, metas, lembretes, conquistas, desafios, indicadores e pesquisa | Autenticado |
| `/progresso` | Histórico, resumo e atividades distintas por competência | Autenticado |
| `/perfil` | Identidade e informações da conta | Autenticado |

As seis competências oficiais são Comprometimento, Gestão de Tempo, Gestão de Estresse, Comunicação, Motivação e Assertividade. `competencies.js` contém somente metadados visuais opcionais; não define o foco, os níveis nem a lista recebida da API. Traços de personalidade nunca entram no radar ou nas barras das soft skills.

Os seis renderizadores existentes foram preservados: `guided_exercise`, `multiple_choice`, `branching_scenario`, `classification`, `ordering` e `planning`. As submissões usam `{answer, reflection?}`; progresso/status são substituídos pelo retorno do servidor. `requires` serve apenas para visibilidade/habilitação; validação e conclusão continuam no backend. Ao reabrir uma etapa salva, são exibidos os textos de feedback já publicados no conteúdo da API, sem gerar avaliação local.

## Sessão, retomada e limitações

JWT em sessionStorage, ou localStorage com “Lembrar de mim”. O rascunho da avaliação é separado por conta/aba. Expiração involuntária do login preserva esse rascunho para retomar após autenticar; logout explícito o remove. Referências de resultados guardam apenas `{resultId, sessionId}`; os dados são consultados novamente na API. Respostas e progresso das atividades ficam no backend.

A recuperação de avaliação em andamento, último resultado e histórico por usuário utiliza os endpoints do backend. Referências locais são auxiliares. Recuperação de senha não está disponível.

As seis trilhas sequenciais, a progressão e os desbloqueios utilizam os estados da API. A adequação pedagógica e a investigação empírica permanecem sob responsabilidade da equipe.

## Validação anterior em 02/12/2026

```bash
npm run lint
npm run build
git -c core.whitespace=cr-at-eol diff --check
```

Lint e build passaram. O build mantém aviso de chunk acima de 500 kB, sem impedir a geração. Não foram criados/modificados testes automatizados nem adicionadas dependências.

A interface foi exercitada no Chrome local com API e PostgreSQL reais: cadastro/login, 50 respostas, retomada/401, cinco traços, seis competências, três recomendações, seis tipos de atividades, feedback após recarregar, reflexões, conclusão e abandono. Na passagem contínua final, o histórico temporário tinha oito conclusões e um abandono; seis atividades distintas foram exercitadas, incluindo os três caminhos de um cenário ramificado. Foram verificados erros reais 400/401/404/409 e falha de rede com nova tentativa, além de conta vazia e isolamento entre usuários. Resultados foram inspecionados em 390 e 1280 px.

Não foi executado um resultado com `items=[]`, um ou dois itens: o catálogo local íntegro produziu três recomendações nos perfis utilizados. Esses estados estão implementados e foram auditados. O modo de conclusão explícita também não estava presente no catálogo real e não foi exercitado. Nenhum retorno foi fabricado para preencher essas lacunas.

Todas as operações de validação ficaram em transação local com rollback. A comparação final de todas as tabelas confirmou o banco idêntico ao estado anterior. Nenhum arquivo do backend foi alterado. Sem commit, push ou merge.

Diagnóstico, contratos, inventário, evidências e tabela de situação: [relatório técnico da integração](docs/FRONTEND_INTEGRACAO_BACKEND.md).

## Integração de aprendizagem (03/12/2026)

A navegação **Trilhas** abre `/trilhas`: recomendações contínuas, seis jornadas,
atividades disponíveis/bloqueadas, revisão, progresso e cobertura distintos,
avaliações práticas iniciais/finais e evolução em pontos percentuais. A execução
continua em `/desafio/:attemptId`, com os seis renderizadores existentes.

`/aprendizagem/preferencias` reúne preferências, metas sugeridas e pessoais,
ajuste/desativação, lembretes internos, conquistas, desafios coletivos,
indicadores dos últimos 30 dias e pesquisas voluntárias. O reconhecimento público
exige consentimento e apelido; adesão social e científica têm confirmação explícita.
Sem estudos ativos, a interface informa a indisponibilidade e não inscreve usuários.

Resultados e avaliações em andamento são recuperados por usuário no servidor.
O resultado mais recente independe do armazenamento local; a página de resultado
inclui histórico paginado. Respostas já enviadas ao servidor prevalecem sobre
rascunhos locais. As recomendações iniciais continuam acessíveis na página anterior.

A política retornada pela API determina os incentivos contextuais. A apresentação atual é descrita na seção de revisão da experiência abaixo. O grupo de controle recebe a política genérica do servidor; o frontend não infere traços, grupos, prioridades ou desbloqueios.

Exposições são enviadas após visibilidade do componente contextual, e uso após acionamento do controle correspondente, com chaves idempotentes distintas. Sessões de interação
são vinculadas à tentativa; sinais a cada 20 segundos exigem página visível,
foco e interação recente (45 segundos). Intervalos e duração são validados pelo
servidor. Falha de telemetria não impede a atividade. Conclusões oferecem avaliação
opcional de utilidade, clareza, satisfação e relevância, de 1 a 5.

### Arquivos

- `src/services/learningService.js`: acesso pelo cliente autenticado existente.
- `src/pages/Learning.jsx`: trilhas, recomendações, práticas e evolução.
- `src/pages/LearningSupport.jsx`: preferências e recursos de acompanhamento/social/pesquisa.
- `src/components/activities/LearningExperience.jsx`: estratégias, exposições, sinais e experiência.
- `src/components/results/AssessmentHistory.jsx`: histórico e consulta de resultados.
- `src/context/AssessmentContext.jsx`: recuperação entre dispositivos.
- `src/pages/Challenge.jsx`: orientação por etapas e recursos de experiência.
- `src/pages/Results.jsx`, `src/App.jsx`, `src/components/layout/BottomNav.jsx`: integração nas rotas existentes.

### Validação local da integração anterior

`npm run lint` e `npm run build` aprovados. O build mantém aviso de bundle maior
que 500 kB; não foram instaladas dependências. Chrome real via protocolo DevTools,
frontend Vite, FastAPI e PostgreSQL locais foram usados nos scripts temporários
`/tmp/softskills_ui_validate.mjs`, `/tmp/softskills_ui_flows.mjs` e
`/tmp/softskills_ui_support.mjs`, sem mocks ou testes permanentes adicionados.

Foram exercitados: recuperação de resultado sem referência local, histórico,
renderização mobile a 390 px sem overflow, pré-teste, oito atividades (incluindo
os seis tipos de etapas e cenários ramificados), desbloqueio, pós-teste, evolução,
avaliação de experiência e indicadores persistidos. Pré-teste 50/100 e pós-teste
25/100 produziram evolução de −25 pontos percentuais, conforme a API. Também
passaram salvamento de preferências, política genérica com orientação efetiva por
etapas, aceitação de meta, consentimento/adesão/saída de desafio e sinais enviados
após eventos reais de teclado no Chrome, com tempo ativo persistido. Os dados de validação ficam
em conta identificada `frontend-validation-…@example.com`; nenhum dado existente
foi removido. O backend permaneceu sem alterações.

Limites: não foi ativado um estudo para testar inscrição/retirada com participantes;
a interface usa os contratos reais e foi verificado o estado sem estudos ativos.
Não houve teste longitudinal, carga, auditoria completa de acessibilidade com leitor
de tela ou validação científica. Para contratos detalhados, consulte
`../backend/docs/implementation/Backend_Completo.md` e a OpenAPI local.

## Revisão da experiência persuasiva

A apresentação de incentivos foi reorganizada sem modificar os contratos da API, a política do backend, a progressão, os seis renderizadores ou o conteúdo pedagógico.

- `Challenge.jsx`: título e conteúdo antes dos incentivos, orientação junto à próxima etapa (`small_steps`, `structured_guidance`), automonitoramento junto ao progresso, incentivo de feedback somente junto ao feedback da última etapa respondida e reconhecimento na conclusão.
- `ActivityStepRenderer.jsx`: a estratégia `private_reflection` incentiva o uso da reflexão final opcional já prevista pela atividade. O texto segue o fluxo existente de salvamento da etapa, com aviso explícito; foi removido o campo adicional que não persistia dados.
- `Learning.jsx` e `LearningSupportLinks.jsx`: recomendações primeiro, recursos complementares agrupados por finalidade, transparência contextual, sugestões de rotina e exploração do catálogo, sem cartões genéricos antes do conteúdo.
- `LearningSupport.jsx`: atalhos para as seções reais de metas, conquistas e desafios.
- `StrategySurface.jsx`: registra somente a apresentação de componentes efetivamente adaptados e o uso de seus controles, quando houver. O observador exige visibilidade de pelo menos 50% do componente-alvo e documento visível; ações explícitas também registram uso. Chaves idempotentes são mantidas durante a montagem do componente, inclusive na repetição de efeitos do Strict Mode. Repetições de navegação podem constituir novas exposições. A seleção de uma estratégia, por si só, não gera evento. Estratégias sem representação contextual não geram exposição fictícia.
- `LearningExperience.jsx`: conserva sinais de interação e avaliação opcional de experiência, agora posicionada após as etapas e recolhida por padrão. A frequência de sinais e as regras do backend permanecem as mesmas.

A revisão foi feita a partir do ZIP do frontend e dos contratos descritos nos relatórios anteriores. Não foi fornecido o JSON completo da política persuasiva atual; o mapeamento usa os códigos reconhecidos pelo frontend anterior. A correspondência integral com a política publicada deve ser confirmada no ambiente local. A reflexão final opcional é persistida pelo fluxo existente, não é uma nova anotação local.

### Verificação desta revisão

A sintaxe, a transpilação isolada e a resolução dos imports relativos dos 52 arquivos JS/JSX de `src` foram verificadas com TypeScript. `npm ci --offline` não conseguiu obter dependências ausentes do cache, e a tentativa de instalação normal excedeu o tempo disponível; `npm run lint` e `npm run build` ficaram bloqueados pela ausência de ESLint e Vite. Não houve execução no navegador ou acesso à API e ao PostgreSQL locais do projeto. Os resultados positivos das seções anteriores referem-se à integração original, não a esta revisão.

Para conferir no ambiente original, com as dependências já instaladas:

```bash
npm run lint
npm run build
npm run dev
```

Abra uma atividade recomendada, confira a orientação junto à etapa, envie uma resposta, verifique feedback e progressão; conclua a prática e teste o acesso às conquistas, aos recursos opcionais e à avaliação da experiência. Em seguida, confira os registros de exposição em perfis diferentes e com personalização desativada.

## Navegação de aprendizagem reorganizada

A listagem `/trilhas` apresenta somente resumos das competências, estado e progresso da jornada, com prioridade fornecida pelas recomendações contínuas. `/trilhas/:pathId` contém a sequência daquela competência (pré-teste opcional, atividades/revisões e pós-teste), consultada pelos endpoints existentes. `/trilhas/:pathId/avaliacao/:phase` (`initial` ou `final`) recupera a disponibilidade e a sessão do servidor, salva respostas e exibe os resultados permitidos. `/progresso/evolucao/:pathId` separa os resultados práticos, evolução e cobertura. A página Início autenticada apresenta recomendações, lembretes e atalhos de apoio; Progresso e Perfil oferecem acessos contextuais à central Seu desenvolvimento, cuja interface anterior foi preservada.

A navegação não modifica a política persuasiva, as regras de progressão, as questões ou o motor de execução. As adaptações visuais e os sinais de exposição existentes foram reaproveitados; as orientações de rotina, justificativas e atalhos agora aparecem na página Início, e a exploração permanece na lista de trilhas. A atividade volta para a jornada de origem quando iniciada por ela. As operações usam os IDs reais da API e respeitam os estados de disponibilidade. Não foram adicionadas dependências.

Validação desta revisão: análise estática de sintaxe/transpilação, imports relativos e CSS. Lint/build e integração no navegador com a API e PostgreSQL precisam ser executados localmente, pois as dependências do projeto não estão disponíveis no ambiente de edição. As validações anteriores do README não são evidência de execução desta nova revisão.

## Identidade visual compartilhada

Todas as rotas utilizam a paleta de Trilhas em `src/styles/design-system.css`. O tema claro/escuro continua controlado por `utils/theme.js`. Os tokens `--ss-*` centralizam fundos, superfícies, bordas, texto, acento roxo e foco; os tokens `--ls-*` das telas de aprendizagem referenciam essa mesma paleta. `ss-container` define largura externa máxima de 900 px e margens internas responsivas de 16–32 px. Header, conteúdo principal e navegação usam esse container; `PageWrapper` e páginas com `<main>` próprio compartilham o mesmo padrão. Cards, campos, botões, barras de progresso e ícones lineares são reutilizados, sem alterar as APIs, as regras de aprendizagem ou a separação das páginas.
