# SoftSkills Lab — Frontend: Tarefas e Histórico

Arquivo de acompanhamento do que foi feito e do que falta no frontend.
**Criado em:** 04/10/2026 · **Última revisão:** 04/11/2026

> **Como atualizar:** ao mudar o status de uma tarefa, troque o status e a data na coluna "Atualizada em" daquela linha (formato `DD/MM/AAAA`) e adicione uma linha no **Histórico** no final. Datas de 04/10/2026 nas tarefas já concluídas são o ponto de partida deste arquivo, não necessariamente o dia em que foram feitas.

**Legenda de status:** ✅ Feito · 🔄 Em andamento · ⬜ A fazer · ⏸️ Depende de outra pessoa

---

## 1. Já feito

| ID | Tarefa | Status | Atualizada em | Observação |
|---|---|---|---|---|
| T01 | Setup do projeto (React, Vite, React Router, Tailwind v4) | ✅ | 04/10/2026 | |
| T02 | Tela Home | ✅ | 04/10/2026 | |
| T03 | Questionário dinâmico com barra de progresso e bloqueio sem resposta | ✅ | 01/11/2026 | 24 itens Likert 1–5, 8 por fator (C, E, N), em ordem alternada |
| T04 | Tela de Resultado (nível por competência + foco principal + estado vazio) | ✅ | 04/11/2026 | Cálculo local, temporário. Sem botão "Refazer" (ver T50); com tela "Avaliação incompleta" |
| T05 | `AssessmentContext` com autosave no localStorage | ✅ | 04/10/2026 | |
| T06 | Ajuste mobile-first (container, botões largos, BottomNav com itens bloqueados) | ✅ | 04/10/2026 | |
| T07 | Telas de Recomendações, Desafio, Progresso e "Como funciona" | ✅ | 04/10/2026 | Dados mockados |
| T08 | Login e Cadastro com validação (mock) | ✅ | 12/10/2026 | `Login.jsx`, `Register.jsx`, `AuthContext`, `authService` (mock) |
| T09 | Branches `main`, `dev`, `feature/frontend-softskills-lab` | ✅ | 04/10/2026 | |
| T10 | Completar o banco de perguntas | ✅ | 04/11/2026 | 24 itens copiados do PDF de parâmetros (8 de Conscienciosidade, 8 de Extroversão, 8 de Neuroticismo), Likert 1–5. `sourceItem` = nº do item no PDF. Decisão do grupo: 24 itens, 8 por fator, no questionário inicial (T48). Respostas salvas de versão antiga são descartadas por `INSTRUMENT_VERSION` |
| T11 | Gráfico radar (Recharts) no Resultado | ✅ | 04/11/2026 | Radar também ligado no Progresso (T24). Fator emocional com rótulo "Estab. emocional" |
| T12 | Tela de Perfil (dados, histórico de avaliações, logout) | ✅ | 04/11/2026 | Histórico mostra só a avaliação atual; edição de perfil depende do backend. "Avaliação completa" só com avaliação concluída |
| T13 | Proteger rotas (redirecionar para `/login`) e esconder BottomNav em login/cadastro | ✅ | 13/10/2026 | `ProtectedRoute` protege as rotas autenticadas; `BottomNav` oculto em login/cadastro |
| T20 | Destacar "Sua próxima atividade" em Recomendações, com o motivo (`reason`) | ✅ | 13/10/2026 | Recomendações usa `activityService`; rota `/desafio/:id` |
| T21 | Desafio: checklist de passos marcável e temporizador | ✅ | 13/10/2026 | Atividade carregada por ID; rascunho manual no `localStorage`; temporizador opcional |
| T22 | Desafio: campo de reflexão curta ao concluir | ✅ | 13/10/2026 | Reflexão obrigatória de 10 a 280 caracteres |
| T23 | Feedback de dificuldade (fácil/ok/difícil) + reforço + próxima atividade sugerida | ✅ | 13/10/2026 | Feedback, reforço contextual e próxima atividade sugerida após conclusão |
| T24 | Progresso: radar, meta semanal, sequência e linha do tempo de evolução | ✅ | 04/11/2026 | Dados reais via `softskills-completed` no localStorage. Seção de competências só com avaliação completa |
| T25 | Home como painel pessoal para quem já tem resultado | ✅ | 04/11/2026 | Exibe foco, desempenho, atividades e atalhos. Cartões de competências vêm de `data/competencies` |
| T26 | Reiniciar a avaliação ao iniciar de novo depois de concluída | ✅ | 04/10/2026 | Home faz o reset |
| T27 | Lembretes e estímulos (aviso dentro do app) | ✅ | 04/11/2026 | Corresponde ao CARD 18. `utils/activityReminder.js` e cartão na Home: aparece após 3 dias sem atividade e pode ser dispensado por dia. Testado no navegador. Dispensa limpa no logout |
| T31 | Completar `services/` com assinaturas iguais às da API | ✅ | 31/10/2026 | `authService`, `activityService`, `assessmentService`, `recommendationService` e `progressService`, todos com mock e ramo da API real (`VITE_MOCK_API=false`). Rotas do ramo real seguem a Tabela 2 do relatório; pontos em aberto marcados com `TODO(T30)` |
| T33 | Estados de loading e erro padronizados em todas as telas | ✅ | 04/11/2026 | `LoadingState` e `ErrorState` em Avaliação, Resultado, Recomendações, Progresso, Home e Desafio; falta testar no navegador |
| T40 | Página 404 e Error Boundary | ✅ | 31/10/2026 | `NotFound` na rota `*`; `ErrorBoundary` envolve `Suspense` e rotas em `App.jsx` |
| T41 | Transição suave entre perguntas | ✅ | 01/11/2026 | Fade de 200 ms em `Assessment.jsx` (classe `question-fade` em `index.css`), desligado com `prefers-reduced-motion`. Falta testar |
| T42 | Componentes comuns (`Button`, `Card`, `EmptyState`, `FormField`) | ✅ | 12/10/2026 | `LoadingState` e `ErrorState` também existem (ver T33) |
| T43 | Revisão de acessibilidade (contraste, teclado, `aria-label`, `role="radiogroup"`) | ✅ | 04/11/2026 | `radiogroup` com setas do teclado e foco visível no Assessment, `progressbar`, `FormField` com `label`/`id`/`aria-invalid`, contraste corrigido (`gray-400` → `gray-500`, `amber-600` → `amber-700`), `Button` com `type="button"` por padrão. Falta rodar o Lighthouse nas demais telas |
| T46 | Atualizar o README principal (como rodar, variáveis de ambiente, estrutura) | ✅ | 15/10/2026 | Rotas, estrutura e variáveis de ambiente documentadas. Incluir `VITE_MOCK_API` |
| T47 | Resolver rotas duplicadas `/login` e `/entrar` (mesma tela) | ✅ | 13/10/2026 | `/entrar` redireciona para `/login` |
| T48 | Decidir a lista oficial de competências | ✅ | 04/11/2026 | Decisão do grupo: manter 3 fatores (Conscienciosidade, Extroversão e Neuroticismo, exibido como Estabilidade emocional), com questionário inicial de 24 itens, 8 por fator. As 6 competências do PDF ficam fora desta versão |
| T49 | Limpeza antes da entrega: remover o `useEffect` de teste de `Assessment.jsx` e apagar `App.css` | ✅ | 31/10/2026 | `useEffect` de teste removido e `App.css` apagado |
| T50 | Avaliação feita uma única vez: item "Avaliar" some do `BottomNav` após concluir, "Refazer" removido do Resultado e `/avaliacao` redireciona para o início | ✅ | 31/10/2026 | Decisão de produto (resultado é a base das recomendações); combinar com o grupo; falta testar no navegador |
| T51 | Recomendações usam o resultado: atividades do foco principal primeiro, concluídas por último, marca "✓ Concluída" | ✅ | 04/11/2026 | Ordenação feita no front sobre o mock; falta testar. Quando a API entregar `reason` e a ordem, trocar pelo retorno do backend (T37) |
| T52 | Alinhar as chaves de competência do mock de atividades com as de `data/competencies` | ✅ | 01/11/2026 | Mock com 3 atividades, uma por fator (`conscienciosidade`, `extroversao`, `neuroticismo`); falta testar a ordenação no navegador |
| T53 | Revisar `scoreCalculator.js`: inversão de Neuroticismo e uso do campo `reverse` | ✅ | 01/11/2026 | `reverse` já estava correto. Neuroticismo passou a ser invertido (`INVERTED_FACTORS`), então a barra mostra estabilidade emocional. Fator exibido como "Estabilidade emocional" em `data/competencies` (a chave interna continua `neuroticismo`). Falta testar |
| T55 | Textos fixos de competências (Home e Resultado) passarem a vir da lista de competências | ✅ | 04/11/2026 | Cartões da Home vêm de `data/competencies`; textos de Home e Resultado sem número fixo ("três"). Lista oficial definida na T48 |
| T60 | Modo escuro: botão ao lado do ícone de perfil no cabeçalho, escolha guardada no aparelho (sem escolha, segue o tema do sistema) | ✅ | 04/11/2026 | `utils/theme.js`, `hooks/useTheme.js`, `Header.jsx`, `main.jsx`; cores do modo escuro em `index.css` (classe `dark` em `<html>`); radar com cores por tema. Falta testar todas as telas. Refazer as capturas (T45) depois de aprovar o visual |

---

## 2. A fazer — Prioridade alta

| ID | Tarefa | Status | Atualizada em | Observação |
|---|---|---|---|---|
| T14 | Atualizar cards no Trello (03, 07, 09, 11, 14, 15, 17) | 🔄 | 12/10/2026 | Cards `[Mobile]` criados; faltam marcar itens de interface nos cards numerados |
| T54 | Levar ao grupo as decisões que restam do questionário: redação dos 7 itens com "/", item N4 repetido com N7, formas "(a)", escala/amostra de referência dos percentis | ⏸️ | 04/11/2026 | Detalhes em `VERIFICACAO_PERGUNTAS.md`. Já decidido: 24 itens, 8 por fator (T48). Levar também: com as 24 perguntas atuais, marcar "sempre" em tudo não dá 50% (cerca de 62% C, 50% E, 25% estabilidade), por causa do número de itens positivos e negativos por fator |

---

## 3. A fazer — Ciclo de prática (depois do questionário)

| ID | Tarefa | Status | Atualizada em | Observação |
|---|---|---|---|---|
| T57 | Decidir se uma atividade já concluída pode ser feita de novo (hoje conta de novo na linha do tempo e na meta semanal) | ⏸️ | 04/11/2026 | Decisão do grupo; se não, trocar "Marcar como concluída" por "Já concluída" em `Challenge.jsx` |

---

## 4. A fazer — Base para integração com a API

| ID | Tarefa | Status | Atualizada em | Observação |
|---|---|---|---|---|
| T30 | Documento de contrato JSON (login, perguntas, resultado, recomendações, erros) | ⏸️ | 04/11/2026 | Rascunho em `contrato-api-softskills.md`; aguardando confirmação do Davi. Rotas que faltam na Tabela 2: GET de atividade por id, perguntas do instrumento e histórico de avaliações. O login deve devolver `{ token, user }` (formato que o `AuthContext` guarda) |
| T32 | Refatorar contextos para consumir `services/` | 🔄 | 04/11/2026 | `AuthContext` e o carregamento de perguntas do `AssessmentContext` já usam `services/`. Falta chamar `startAssessment`, `submitResponse` e `completeAssessment` (depende da T37 e do contrato, T30) |
| T34 | Renomear "competência" para "dimensão" (alinhar com o backend) | ⬜ | 04/11/2026 | Lista de competências já decidida (T48); falta combinar o termo com o Davi |
| T35 | Configurar `api.js` (Axios, `VITE_API_URL`, token no header) | 🔄 | 04/11/2026 | `api.js` criado; token lido de `softskills-session`, a mesma chave que o `AuthContext` grava. Leitura da sessão protegida com `try/catch`. Falta validar com o JWT real do backend |
| T36 | Integrar cadastro e login com a API | ⏸️ | 04/10/2026 | Card: [Mobile] Integrar cadastro e login com API |
| T37 | Integrar fluxo de avaliação com a API e remover `scoreCalculator.js` | ⏸️ | 04/11/2026 | Instrumento definido (24 itens, 3 fatores, T48); depende do contrato (T30) e do backend |
| T38 | Confirmar com a equipe o que são as "Dicas" (não há endpoint no backend) | ⬜ | 04/10/2026 | |
| T56 | Tratar token expirado no `api.js`: em 401, limpar a sessão e ir para o login, ignorando as rotas `/auth/` | ⏸️ | 04/11/2026 | Só dá para testar com a API real (T35) |

---

## 5. A fazer — Acabamento

| ID | Tarefa | Status | Atualizada em | Observação |
|---|---|---|---|---|
| T44 | Testar no celular real | 🔄 | 01/11/2026 | Roteiro pronto em `ROTEIRO_TESTE_CELULAR.md`; fluxo completo já funcionou, falta repetir após as correções de hoje |
| T45 | Capturas de tela em tamanho de celular (para relatório e MPU) | 🔄 | 01/11/2026 | Roteiro pronto em `ROTEIRO_TESTE_CELULAR.md`; falta executar |
| T58 | Caminho feliz (`?demo=happy`) marcar a avaliação como concluída, para liberar a barra inferior na apresentação | ⬜ | 04/11/2026 | Hoje preenche as respostas, mas não define `completed` |
| T59 | Trocar botões soltos pelo componente `Button` (Login, Register, Desafio, Perfil, Recomendações) | ⬜ | 04/11/2026 | Opcional: padroniza cor e tamanho (hoje há `purple-700` e `purple-800`) |

---

## 6. Fora do escopo por enquanto

Compartilhamento em redes sociais, exportação em PDF, badges e confetti. Retomar só depois que o fluxo principal estiver integrado.

---

## 7. Histórico de alterações

| Data | Alteração |
|---|---|
| 04/10/2026 | Arquivo criado com o levantamento inicial das tarefas |
| 04/10/2026 | T26 concluída: Home reinicia a avaliação ao iniciar novamente após conclusão |
| 04/10/2026 | T11 parcial: radar aplicado na tela de Resultado |
| 04/10/2026 | T12 concluída: tela de Perfil com dados do usuário, estado da avaliação e logout |
| 04/10/2026 | Corrigida vulnerabilidade em brace-expansion (npm audit fix) |
| 12/10/2026 | Cards do front-end criados no Trello (`[Mobile]`) |
| 12/10/2026 | Revisão geral a partir do resumo do código: T08, T11 e T42 concluídas; T10, T31, T33 e T46 em andamento; criadas T27, T47 e T48 |
| 13/10/2026 | T47 concluída: `/entrar` redireciona para `/login`. Login integrado ao `AuthContext`; build e lint corrigidos; code-splitting por rota |
| 13/10/2026 | T13 concluída: ProtectedRoute, BottomNav oculto em login/cadastro |
| 13/10/2026 | T20 concluída: Recomendações usa activityService e destaca a próxima atividade; rota /desafio/:id |
| 13/10/2026 | T21 concluída: Desafio carrega atividade por id, checklist marcável com rascunho e temporizador opcional |
| 13/10/2026 | T22 e T23 concluídas: reflexão obrigatória, feedback de dificuldade, mensagem de reforço e próxima atividade sugerida (sem persistência até a T24) |
| 13/10/2026 | T24 concluída: Progresso com radar, meta semanal, sequência e linha do tempo; atividades concluídas persistidas no localStorage |
| 15/10/2026 | Fluxo de autenticação preparado para mock ou API; rotas protegidas; cadastro, login e documentação atualizados |
| 15/10/2026 | Perguntas ampliadas; desafio com checklist, temporizador, reflexão e dificuldade; recomendações e progresso com persistência local |
| 16/10/2026 | T25 concluída: Home transformada em painel para quem já tem resultado; T33 concluída: estados de loading e erro padronizados em Avaliação e Resultado |
| 23/10/2026 | T10 concluída: banco com 24 itens Likert 1–5, derivados de três fatores do IPIP e preparados para expansão a 50 itens |
| 31/10/2026 | T40 concluída: `NotFound` (rota `*`) e `ErrorBoundary` confirmados em `App.jsx` |
| 31/10/2026 | T33 reaberta (🔄): só Avaliação e Resultado usam `LoadingState`/`ErrorState`; faltam Recomendações, Progresso e Home |
| 31/10/2026 | T11: observação atualizada (radar já ligado no Progresso). T30 marcada como ⏸️ (aguardando Davi) |
| 31/10/2026 | Criada T49 (limpeza: `useEffect` de teste e `App.css`). Tarefas concluídas movidas para "Já feito"; revisão geral a partir do código |
| 31/10/2026 | T33 concluída: `LoadingState`/`ErrorState` aplicados em Recomendações, Progresso e Home. T49 em andamento: `useEffect` de teste removido do `Assessment.jsx`; falta apagar `App.css` |
| 31/10/2026 | T49 concluída: `App.css` apagado; limpeza finalizada |
| 31/10/2026 | T43 em andamento: acessibilidade aplicada e testada no `Assessment.jsx` e no `FormField.jsx` (teclado, aba Accessibility) |
| 31/10/2026 | T43 concluída: setas do teclado no Assessment, contraste e `type="button"` padrão no `Button`. `Results` agora exige avaliação completa (mostra "Avaliação incompleta" com atalho para continuar). Checkbox "Lembrar de mim" removido do Login (não tinha função) |
| 31/10/2026 | T27 em andamento: lembrete de 3 dias de inatividade na Home (`activityReminder.js`), aguardando teste |
| 31/10/2026 | Criada e concluída T50: avaliação passa a ser feita uma única vez (`BottomNav` oculta "Avaliar", `Results` sem "Refazer", `Assessment` redireciona quem já concluiu). `Results` e `BottomNav` passam a exigir avaliação completa |
| 31/10/2026 | T51 concluída: `Recommendations` ordena as atividades pelo foco principal do resultado e esconde das sugestões as já concluídas |
| 31/10/2026 | T31 concluída: criados `recommendationService`, `progressService` e `mockMode`; `assessmentService` e `activityService` ganharam o ramo da API real. T35 em andamento (`api.js` existe, falta validar com o JWT) |
| 31/10/2026 | T27 concluída: lembrete de 3 dias de inatividade testado na Home (aparece, ✕ dispensa e a dispensa persiste no dia) |
| 31/10/2026 | Verificação das perguntas contra o PDF de parâmetros (`VERIFICACAO_PERGUNTAS.md`): a maioria das 24 perguntas antigas não vinha do PDF |
| 01/11/2026 | T10 refeita: as 24 perguntas agora são itens literais do PDF (Tabelas 1, 3 e 4), 8 por fator; T03 ajustada. Criadas T52 a T55 |
| 01/11/2026 | T52 concluída: mock de atividades passou a ter uma atividade por fator, com as chaves de `data/competencies` |
| 01/11/2026 | T53 concluída: `scoreCalculator.js` inverte o Neuroticismo (maior percentual = melhor) |
| 01/11/2026 | Fator Neuroticismo exibido como "Estabilidade emocional" em `data/competencies` |
| 01/11/2026 | T41 concluída: fade entre perguntas no Assessment |
| 01/11/2026 | `AssessmentContext`: respostas salvas passam a ter versão do instrumento (`INSTRUMENT_VERSION`), então trocar as perguntas descarta respostas antigas; caminho feliz (`?demo=happy`) corrigido para itens reversos e Estabilidade emocional. T32 em andamento |
| 01/11/2026 | Criado `ROTEIRO_TESTE_CELULAR.md` (checklist por tela e lista de capturas). T44 e T45 em andamento |
| 01/11/2026 | Teste no celular real (T44, parcial): fluxo completo funcionou. Corrigidos os títulos do mock de atividades; radar ainda mostrava "Neuroticismo" (corrigir em `CompetencyRadar.jsx`); conferir BottomNav nas Recomendações |
| 04/11/2026 | Revisão do código enviado (páginas, componentes, contextos, serviços e utilitários). Seções reorganizadas: T41, T52, T53 e T55 em "Já feito"; observações desatualizadas ajustadas (T10, T51, T33) |
| 04/11/2026 | T55 concluída: cartões de competências da Home vêm de `data/competencies`; textos "três competências" removidos de Home e Resultado |
| 04/11/2026 | `CompetencyRadar`: rótulo "Neuroticismo" trocado por "Estab. emocional" (T11) |
| 04/11/2026 | `Progress` e `Profile` passam a exigir avaliação concluída e completa; `Profile` deixa de mostrar "Avaliação completa" quando `totalQuestions` é 0 (T12, T24) |
| 04/11/2026 | `HowItWorks` reescrito com `PageWrapper` e `Button` (o espaço sob a barra inferior faltava); `Challenge` com `LoadingState`/`ErrorState` e contraste (T33); `Register` com erro em `red-600` |
| 04/11/2026 | `clearCompleted` também limpa o aviso dispensado do lembrete (T27); `api.js` lê a sessão com `try/catch` (T35) |
| 04/11/2026 | Criadas T56 a T59 (token expirado, atividade repetida, caminho feliz sem `completed`, padronizar `Button`). Anotado na T54 o efeito da distribuição de itens por fator nos percentuais |
| 04/11/2026 | Decisão do grupo: questionário inicial com 3 fatores (Conscienciosidade, Extroversão e Neuroticismo), 24 itens, 8 por fator. T48 concluída e movida para "Já feito"; T54 reduzida às questões de redação e percentis; T34 e T37 deixam de depender da lista de competências |
| 04/11/2026 | T60 criada e concluída: modo escuro com botão no cabeçalho (`theme.js`, `useTheme`, `Header`, `main.jsx`, `index.css`, `CompetencyRadar`). "Dark mode" removido de "Fora do escopo". Falta testar |