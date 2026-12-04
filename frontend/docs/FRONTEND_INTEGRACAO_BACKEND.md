# Auditoria e atualização da integração — SoftSkills Lab

Relatório de 02/12/2026. Escopo: frontend existente, usando routers, schemas, services, repositories e catálogo atuais do backend como fonte de verdade. Nenhuma alteração no backend, metodologia científica, banco remoto ou conteúdo pedagógico. Sem commit, push ou merge.

## 1. Diagnóstico independente

A integração inicial já utilizava autenticação real, avaliação dinâmica, recomendações, ActivityAttempt e histórico. Não dependia de mocks nesses fluxos. A documentação anterior descrevia outro estado e não foi usada como contrato da API.

| Área | Estado encontrado antes da alteração |
|---|---|
| Questionário | Já mapeava `questions` e `options`; suportava as 50 perguntas/cinco opções sem limite fixo. Enviava somente IDs e recuperava respostas pela API. |
| Resultados | Renderizava `scores`, níveis e radar dinamicamente, mas ignorava `trait_scores`. |
| Foco | Usava `focus_competency_id`, mas recalculava o menor score/desempate localmente como fallback. |
| Competências | O objeto de metadados já continha as seis competências atuais. Havia tabela local de níveis sem uso e função de foco; a Home ainda anunciava uma quantidade antiga e enumerava o objeto local. |
| Recomendações | Já usava o result ID correto, respeitava a ordem recebida, aceitava lista vazia e iniciava pelo RecommendationItem.id. |
| Atividades | Já tinha os seis renderizadores, respostas tipadas, `requires`, trava de edição, reflexão, conclusão automática/explícita e abandono. |
| Feedback | POST retornava mensagens exibidas apenas em memória; ao recarregar, desapareciam apesar de o conteúdo e a opção salva estarem disponíveis. |
| Ramificações | A visibilidade correspondia ao motor atual; a numeração usava o índice no conjunto de todos os ramos, deixando lacunas nas etapas visíveis. |
| Progresso | Percentual/status e grupos vinham corretamente da API. A lista `history.competencies` ainda não era apresentada. |
| Sessão | Logout e expiração involuntária removiam o rascunho. Isso perdia a referência de uma avaliação em andamento, sem endpoint para reencontrá-la. |
| Indicador da avaliação | Media a posição da pergunta, mostrando avanço antes de respondê-la; não media perguntas respondidas. |
| Erros | Mapeamento de mensagens do instrumento anterior; detalhes atuais importantes caíam em mensagens genéricas. |
| Textos/documentação | README e relatório citavam contrato, banco e catálogo desatualizados. “Como funciona” chamava o resultado de diagnóstico. |

Outros pontos auditados: identidade por `/users/me`, JWT e isolamento de estado por usuário, referências locais, recuperação de completion cuja resposta se perde, cancelamento de consultas, dupla submissão, UUID de sessão versus resultado/tentativa, CORS e URL da API, formatos de feedback e ausência de regras completas de trilhas.

## 2. Arquitetura preservada

```text
AuthContext → authService
AssessmentContext → assessmentService
Home → competencyService
Recommendations → recommendationService
Challenge → activityService
Progress → progressService
          ↓
api.js: Axios, VITE_API_URL, Bearer, erros
          ↓
FastAPI → services → repositories → PostgreSQL
```

Permaneceram React Router, Tailwind, Recharts, componentes de loading/erro/vazio, identidade visual, `useRemoteResource` e os renderizadores existentes. `AssessmentProvider` continua sendo remontado ao trocar de conta. Nenhuma dependência foi adicionada e nenhum endpoint/schema do servidor foi alterado.

O contrato oficial é Assessment Version 1, scoring_version=v1 e algorithm_version=v1: 50 respostas IPIP, cinco traços, seis soft skills, scores de 0 a 100, quatro níveis, até três recomendações. As listas são recebidas e iteradas; as quantidades do contrato são documentadas, sem controlar loops ou limitar trilhas no cliente.

## 3. Implementação e decisões

| Correção | Motivo e limite |
|---|---|
| Seção “Traços de personalidade · Big Five” | Exibe nome e `normalized_score` de cada `trait_score`, com escala 0–100 e layout responsivo. Sem níveis, interpretação psicológica, recálculo ou mistura com soft skills. |
| Seção própria de soft skills | Preserva barras/radar, `normalized_score`, `level` e `level_number` da API. |
| Foco exclusivamente por ID | Remove `findFocusScore`, ordem de desempate local e tabela `LEVELS`; o backend mantém a decisão. |
| Conferência da resposta de resultado | `assessmentService` exige arrays não vazios de traits/scores e um foco pertencente aos scores. Contrato incompatível gera mensagem explícita, sem fabricar dados. A conferência não recalcula nem fixa cardinalidades. |
| Home dinâmica | Novo `competencyService` consulta `GET /competencies`; nomes/lista e descrição quando disponível vêm da API. Mostra apenas linhas marcadas ativas. Ícones, abreviações e descrição de apoio continuam como metadados visuais opcionais. |
| Expiração preserva rascunho | O 401 invalida credencial/identidade e protege as telas; a mesma conta pode retomar a referência em sessionStorage após login. Logout explícito continua removendo o rascunho. |
| Progresso do questionário | Percentual de seleções válidas entre as perguntas recebidas; não usa posição nem quantidade fixa. É um indicador da interação, não score nem progresso de atividade. |
| Respostas obrigatórias | Mantém botão bloqueado sem resposta. Na última pergunta, uma seleção obrigatória faltante leva à primeira lacuna; o backend continua validando completion. |
| Feedback na retomada | Para etapas concluídas, reutiliza `step.feedback` e o feedback da opção persistida, ambos publicados pela API. A resposta do POST continua preferida quando disponível. Não há gabarito/julgamento local. |
| Instruções e numeração | Exibe `activity.instructions`; etapas visíveis são numeradas consecutivamente, sem mudar IDs, dependências ou submissões. |
| Histórico por competência | Apresenta `history.competencies[].completed_activities`, sem recalcular contagens, metas ou percentuais. |
| Erros atuais e textos | Traduz erros reais de IPIP, integridade do resultado, conteúdo divergente, opções e mapeamentos. Remove afirmações antigas e troca “Diagnóstico” por “Resultado”. |
| Iniciar/retomar | Texto do botão explicita o comportamento já decidido pela API. O retorno continua levando a `/desafio/{attempt.id}`. |

O estado retornado pela API substitui a tentativa após cada resposta. Não há incremento otimista de percentual, alteração de score, seleção local de atividade ou fallback de nível. `activitySteps.js` continua interpretando dependências apenas para apresentar/habilitar controles; a aceitação de respostas pertence ao backend.

## 4. Contratos usados

| Método/endpoint | Dados e responsabilidade do frontend |
|---|---|
| POST /auth/register | Envia name/email/password; usa cadastro real. |
| POST /auth/login | Recebe access_token/token_type. |
| GET /users/me | Recupera identidade; alimenta isolamento por conta. |
| GET /competencies | Lista pública da Home, com estados de carregamento/erro/vazio. |
| GET /assessments/active | Recebe perguntas/opções e seus IDs; nenhum instrumento local. |
| POST /assessments/start | Recebe session ID e assessment_version_id. |
| GET /assessments/{session_id} | Recebe assessment, responses e status para retomada. |
| POST /assessments/{session_id}/responses | Envia `{responses: [{question_id, option_id}]}`. |
| POST /assessments/{session_id}/complete | Recebe resultado calculado pelo servidor. |
| GET /assessments/{session_id}/result | Recarrega resultado pela sessão, não pelo result ID. |
| POST /assessment-results/{result_id}/recommendations | Gera/recupera run imutável; renderiza items na ordem recebida. |
| POST /recommendation-items/{item_id}/start | Inicia/retoma e recebe ActivityAttempt.id. |
| GET /activity-attempts/{attempt_id} | Recupera conteúdo, execution_state, progresso/status. |
| POST /activity-attempts/{attempt_id}/steps/{step_id} | Envia answer/reflection e recebe `{attempt, step_id, feedback}`. |
| POST /activity-attempts/{attempt_id}/complete | Usado somente no modo explícito já suportado. |
| POST /activity-attempts/{attempt_id}/abandon | Abandona após confirmação visual. |
| GET /activity-attempts | Exibe quatro grupos, summary e competências. |

GET de recomendações e endpoints de catálogo foram auditados; não são consultas adicionais necessárias às telas atuais. A recomendação já contém os metadados, e o detalhe da tentativa contém o conteúdo. Não há chamada ao PATCH de progresso arbitrário, que o servidor recusa.

Resultado: `trait_scores` contém trait_id/code/name/raw_score/normalized_score/centered_score; a seção Big Five usa somente nome e normalizado. `scores` contém competency_id/code/name/raw_score/normalized_score/level/level_number. O foco é identificado exclusivamente por `focus_competency_id`. Nenhuma propriedade raw/centered é transformada para obter valores de exibição.

## 5. Atividades, feedback e persistência

| Tipo | Controle existente | answer |
|---|---|---|
| guided_exercise | Textarea | `{type, text}` |
| multiple_choice | Radio | `{type, option_id}` |
| branching_scenario | Radio + requires | `{type, option_id}` |
| classification | Select por item | `{type, assignments: {item_id: option_id}}` |
| ordering | Lista com subir/descer | `{type, option_ids: [...]}` |
| planning | Select por item/slot | `{type, allocations: {item_id: option_id}}` |

Itens, categorias, slots, alternativas e IDs vêm do conteúdo real. Texto é limitado ao tamanho do schema e enviado sem espaços nas pontas; opções/mapeamentos usam controles obrigatórios; ordenação mantém uma permutação. Isso auxilia a entrada, sem julgar semanticamente a resposta.

`requires` é comparado com respostas persistidas. Etapas de ramos excluídos são ocultadas e etapas dependentes/obrigatórias anteriores bloqueiam o avanço. `execution_state.answers`, `completed_steps` e `reflections` reconstituem a tela. Etapas concluídas e tentativas fechadas ficam somente para leitura. O content_hash é recebido e preservado pelo estado do servidor; o frontend não o calcula nem edita conteúdo.

A reflexão final é opcional e enviada junto à última etapa alcançável, usando `reflection` no contrato existente. Não há edição posterior ou endpoint separado. O catálogo atual usa required_steps; concluir a última etapa faz o servidor devolver completed/100%. O suporte preexistente a explicit foi mantido.

Após recarregar, o feedback é recuperado a partir dos textos do conteúdo e da opção já salva. Nenhuma mensagem é gerada ou inferida a partir do texto livre. Essa apresentação depende de o backend preservar a versão/conteúdo da tentativa, como previsto pelo contrato. Erros de divergência de conteúdo enviados pelo servidor têm tradução específica.

| Armazenamento | Uso |
|---|---|
| sessionStorage/localStorage: softskills-access-token | JWT, conforme “Lembrar de mim”. |
| sessionStorage: softskills-assessment:{user_id} | Referência da sessão, índice e seleções da aba. |
| localStorage: softskills:last_result:{user_id} | Apenas resultId/sessionId para nova consulta autenticada. |
| localStorage: softskills-theme | Preferência visual existente. |

Respostas de atividades, progresso e histórico não são persistidos no navegador. Textos de etapa ainda não enviados são transitórios, conforme aviso existente. Referências de outra conta não são lidas; trocar usuário remonta o contexto. A API não disponibiliza busca de avaliação em andamento/último resultado sem conhecer sua referência.

## 6. Validação executada

Ambiente exclusivamente local: frontend em `http://localhost:5178`, API temporária em `http://127.0.0.1:8018`, PostgreSQL `localhost:5432/softskills_ipip_complete_dev` e Chrome headless controlado por DevTools. VITE_API_URL e CORS_ORIGINS foram definidos somente nos processos temporários. Não houve alteração de `.env`, migrations, seeds ou catálogo.

A API importou a aplicação real. A única substituição foi a dependência de banco: sessões com savepoints dentro de uma transação externa e acesso serializado, para reverter inclusive operações cujos serviços fazem commit. Autenticação, scoring, recomendações e execução não foram substituídos. Não foram fabricadas respostas HTTP, resultados ou atividades.

Comandos efetivamente executados:

| Comando/verificação | Resultado |
|---|---|
| `npm run lint` | Passou, sem erros. |
| `npm run build` | Passou: 692 módulos; JS principal 619,35 kB, 191,91 kB gzip. Aviso de chunk acima de 500 kB. |
| `git -c core.whitespace=cr-at-eol diff --check` | Passou; preservados os finais CRLF dos arquivos que já os usavam. |
| `VITE_API_URL=http://127.0.0.1:8018 npm run dev -- --host localhost --port 5178 --strictPort` | Frontend real disponível na origem local autorizada. |
| `PYTHONPATH=. .venv/bin/python /tmp/softskills_front_server.py` | API real na transação temporária local. |
| `node /tmp/softskills_ui_assessment.mjs` | Passagem contínua final concluída com exit 0. |
| `node /tmp/softskills_ui_activities.mjs` | Passagem contínua final concluída com exit 0. |
| Busca por mensagens/competências/regras obsoletas | Nenhuma referência operacional antiga restante; o relatório registra o que foi removido. |
| Comparação SHA-256 do backend | Todos os 88 arquivos versionados iguais ao início; status limpo. |
| Manifests, lockfile e testes existentes | Preservados; nenhuma dependência ou teste adicionado. |

Os roteiros manuais ficaram exclusivamente em `/tmp`. Durante a instrumentação foram ajustados seletores de botão, sincronização do reload, serialização de elementos DOM, leitura de textarea e expectativa de redirecionamento após login. Esses eram problemas do roteiro, não do produto. Um processo temporário da API também encerrou com SIGTERM; a rodada foi reiniciada em nova transação. As duas execuções contínuas finais passaram após esses ajustes.

### Fluxo de avaliação e resultados

- Cadastro e login pela interface, JWT real e carregamento de `/users/me`.
- Home com as seis competências recebidas da API.
- 50 perguntas respondidas pela interface, com cinco opções cada; botão bloqueado antes da seleção obrigatória.
- Reload após oito respostas, retorno à pergunta anterior e recuperação da seleção.
- Completion incompleto recusado com 400 real em chamada manual à API.
- Credencial inválida provocou 401 real, exercitando a invalidação/retomada da sessão; novo login retomou a mesma avaliação e pergunta. Não foi necessário aguardar a expiração temporal de um JWT.
- Resultado real com cinco traits normalizados em 50 e seis skills em 50/nível 3; seções separadas, foco da API e referência recuperada após reload.
- Layout de resultado inspecionado em 390 e 1280 px: sem transbordamento horizontal; radar com seis eixos no desktop e oculto no mobile.
- Recomendações solicitadas com result ID correto, três itens na ordem recebida.

### Atividades reais exercitadas

Para alcançar os demais tipos, duas avaliações adicionais receberam 50 respostas válidas por chamadas à API a partir do navegador. A primeira usou valor final 5 nos cinco fatores; a segunda usou Extroversão=3, Agradabilidade=5, Conscienciosidade=5, Estabilidade Emocional=1 e Imaginação=1. O chaveamento veio do JSON real do instrumento, e o backend calculou todos os resultados. Não foram inseridos scores sintéticos.

| Atividade | Tipo principal | Nível | Execuções concluídas na passagem final |
|---|---|---:|---:|
| Compromissos concorrentes | multiple_choice | 3 | 1 |
| Um dia com prioridades concorrentes | ordering | 3 | 1 |
| O que você pode mudar? | classification | 3 | 1 |
| Sustente o compromisso sob pressão | branching_scenario | 4 | 3, uma por alternativa |
| Da intenção ao combinado | planning | 2 | 1 |
| Reescreva a mensagem | guided_exercise | 2 | 1 |

Foram oito conclusões em seis atividades distintas. Os seis tipos de etapa receberam respostas reais por seus controles, incluindo movimentação da ordenação e seleção por item em classificação/planejamento. Cada caminho ramificado percorreu quatro etapas visíveis e chegou a 100%/completed. As sequências observadas foram 0→33→67→100 e 0→17→50→75→100, exatamente como retornadas pelo servidor.

Uma resposta enviada por outra chamada real deixou a tela desatualizada; tentar alterá-la produziu 409 real. A mensagem foi traduzida, e atualizar recuperou a resposta imutável e seu feedback. Também passaram reload durante a prática, retomada pelo histórico, reflexão salva, feedback após reload e leitura de tentativa concluída com controles bloqueados.

Depois, iniciar novamente uma atividade concluída criou outra tentativa, que foi abandonada com confirmação. Histórico final da passagem contínua: **nove práticas iniciadas, oito concluídas, uma abandonada, 88,89% de conclusão**. Comprometimento apresentou três atividades distintas concluídas; as repetições do cenário não inflaram essa contagem. O resultado original da avaliação permaneceu idêntico antes/depois das práticas.

A rodada incremental anterior havia registrado nove conclusões e um abandono, incluindo uma repetição adicional durante a instrumentação; também foi revertida. As contagens acima correspondem à passagem contínua final.

### Erros, isolamento e limites da validação

A desconexão real do navegador produziu erro de rede; reconectar e usar Tentar novamente recuperou o histórico. Uma tentativa inexistente retornou 404 e mensagem localizada. Logout removeu a credencial; outra conta exibiu estados vazios reais de resultado, recomendações sem avaliação e histórico, sem reutilizar dados da primeira conta. As passagens finais não registraram exceções de runtime da aplicação no Chrome.

Não foram executados: run válida com zero/um/dois itens, modo explicit, cenário not_started persistido, cada uma das outras 18 atividades do catálogo, todos os cenários ramificados das outras competências, resposta 5xx/422 na UI, recuperação após esgotamento/bloqueio do armazenamento e persistência “Lembrar de mim” entre reinícios. O catálogo íntegro produziu três itens nos perfis utilizados e contém apenas required_steps. Esses limites não foram contornados com conteúdo ou respostas fabricadas.

A recuperação da primeira pergunta faltante após manipulação de um rascunho foi implementada e auditada, mas não forçada na UI. O bloqueio normal de pergunta obrigatória e a recusa real do backend para respostas incompletas foram executados.

## 7. Inventário desta tarefa

Arquivos modificados (15):

- `README.md` e `docs/FRONTEND_INTEGRACAO_BACKEND.md`: contrato atual, diagnóstico, validação e limitações.
- `src/context/AssessmentContext.jsx`: indicador de respostas e recuperação de lacunas obrigatórias.
- `src/context/AuthContext.jsx`: preservação do rascunho na expiração involuntária.
- `src/data/competencies.js`: remove regras locais de foco/nível, preservando metadados visuais.
- `src/pages/Assessment.jsx`: estado acessível das alternativas e da barra de respostas.
- `src/pages/Results.jsx`: traits separados, foco exclusivamente da API e seções de resultado.
- `src/pages/Home.jsx`: consulta dinâmica de competências e estados de carregamento/erro/vazio.
- `src/pages/HowItWorks.jsx`: descrição compatível com questionário/resultado atuais.
- `src/pages/Challenge.jsx`: instruções, feedback retomável, numeração visível e conferência de sessão após ação.
- `src/pages/Progress.jsx`: contagens por competência recebidas do backend.
- `src/pages/Recommendations.jsx`: texto de iniciar/retomar.
- `src/services/api.js`: mensagens atuais e erro de contrato explícito.
- `src/services/assessmentService.js`: conferência de estrutura do resultado.
- `src/utils/activitySteps.js`: leitura do feedback publicado para resposta persistida.

Arquivo criado: `src/services/competencyService.js`, com a consulta GET de competências.

Arquivos removidos: nenhum. Testes criados/modificados: nenhum. Dependências adicionadas: nenhuma. Nenhum arquivo do backend foi editado.

## 8. Situação final e pendências

| Funcionalidade | Situação | Evidência ou limite |
|---|---|---|
| Cadastro/login e proteção de rotas | Integrado e validado | Interface real, JWT e identidade. |
| Invalidação por 401 e retomada | Integrado e validado | Credencial inválida real; mesma sessão após login. |
| Persistência “Lembrar de mim” entre reinícios | Integrado, mas não validado em execução | Implementação existente preservada. |
| Home dinâmica | Integrado e validado | Seis competências reais da API. |
| Questionário, navegação, 50 respostas e completion | Integrado e validado | Fluxo inteiro pela interface. |
| Obrigatoriedade/incompletude | Integrado e validado | Botão bloqueado e 400 real; recuperação forçada de índice apenas auditada. |
| Cinco traits separados | Integrado e validado | Nomes/normalizados reais, reload e responsividade. |
| Seis soft skills, níveis, radar e foco | Integrado e validado | Valores e identificador de foco da API. |
| Recomendações com três itens | Integrado e validado | Result ID e ordem recebida preservados. |
| Run com zero/um/dois itens | Integrado, mas não validado em execução | Renderização dinâmica auditada; perfis reais retornaram três. |
| Sem avaliação disponível | Integrado e validado | Conta nova, sem referência local. |
| Seis tipos, passos, feedback e reflexão | Integrado e validado | Seis atividades distintas reais. |
| Ramificações | Integrado e validado | Três caminhos de Comprometimento/4; outros cenários não exercitados na UI. |
| Demais conteúdos do catálogo | Integrado, mas não validado em execução | Renderizadores comuns; outras 18 atividades não executadas nesta auditoria da UI. |
| Retomada, progresso e required_steps | Integrado e validado | Estado do servidor, refresh, histórico e 100%/completed. |
| Conclusão explicit | Integrado, mas não validado em execução | Ausente no catálogo real usado. |
| Abandono e histórico | Integrado e validado | Confirmação, grupos existentes, resumo e contagens distintas. |
| Grupo not_started | Integrado, mas não validado em execução | Start cria diretamente in_progress; grupo vazio preservado. |
| Erros de rede/400/401/404/409 | Integrado e validado | Erros reais, com limites descritos acima. |
| Erros 422/5xx e contrato malformado | Integrado, mas não validado em execução | Tratamento auditado, sem respostas fabricadas. |
| Recuperação automática entre dispositivos | Parcialmente integrado | Práticas vêm da API; avaliação/resultado dependem de referências locais. |
| Trilhas sequenciais e desbloqueios | Pendente | Não existe mecanismo completo nem regra pedagógica definida. |
| Recuperação de senha | Pendente | Backend sem fluxo disponível; interface informa a limitação. |

Pendências do backend, documentadas sem implementação: disponibilizar endpoints autenticados de avaliação em andamento e último resultado/histórico por usuário, para recuperar referências perdidas entre dispositivos/abas. A solução deve respeitar propriedade das sessões e paginação do histórico. Não há justificativa para alterar schemas existentes apenas para renderizar os resultados atuais.

Pendências pedagógicas: a entrega inicial pretende duas trilhas, sendo Gestão do Tempo uma delas. A segunda e o conteúdo definitivo ainda dependem da equipe. Não foi criado filtro de duas competências, sequência obrigatória, regra de avanço, nova atividade ou alteração no catálogo. O sistema permanece dinâmico.

Pendência técnica não bloqueante: aviso de bundle principal acima de 500 kB. Divisão por rotas pode ser avaliada em tarefa específica, sem introduzir refatoração nesta integração.

Ao encerrar a API temporária, o rollback foi confirmado: os snapshots das 20 tabelas ficaram idênticos ao estado anterior. Os 88 arquivos versionados do backend permaneceram idênticos por SHA-256, com status limpo. Os processos temporários de validação foram encerrados. Não foram executados commit, push ou merge.
