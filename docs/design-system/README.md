MaiLaife é o app pessoal (PWA, uma pessoa só) das metas de 2027 rumo à Espanha: reserva em BRL e EUR, bitcoin, finanças (contas, cartão, orçamento, relatórios), treinos (jiu-jitsu e academia), dieta e corpo, e medalhas. A identidade é o **Sol Nascente**: o sol dourado (`gold`) nascendo sobre a linha vermelha (`brand`). Cada meta batida é um raio a mais.

Use este sistema como regra: nomeie tokens, não hex. Os valores são os de `src/index.css` e `tailwind.config.js` do frontend. A seção final lista o que o código ainda não segue e a recomendação para a D-02.

## Princípios

- **Progresso antes de saldo.** Toda tela responde "estou no ritmo?". Número sempre com contexto: "R$ 35.000 de R$ 70.000", "No ritmo · guarde R$ 2.900 em dezembro".
- **Calmo por padrão, festa na conquista.** A interface é neutra (`bg`, `bg-elevated`, `content`). `gold` e confete ficam para conquista: medalha, sequência, mês fechado no ritmo.
- **Vermelho é ação e marca, não alarme.** `brand` marca a ação principal e o item ativo. Erro e perda usam `negative`, que é outro vermelho, sempre junto de uma palavra.
- **Privado por padrão.** Todo valor em dinheiro, sats ou progresso de medalha pode virar `••••` pelo olho do cabeçalho.

## Conteúdo e voz

- **pt-BR, você, frases curtas.** Fale com a pessoa ("Você guardou 32% da renda"), não sobre ela. Sem jargão de banco.
- **Caixa de frase** em títulos, botões e rótulos: "Registrar progresso", "Metas de 2027", "Ver tudo". Nunca TUDO MAIÚSCULO, exceto a etiqueta pequena de nova medalha.
- **Botões com verbo**, sem ponto final: "Salvar", "Excluir", "Tentar de novo", "Adicionar".
- **Status em palavra**: "No ritmo", "Adiantado", "Atrasado", "Na dieta", "1 mês no azul", "meta atingida", "cotação desatualizada".
- **Ritmo como instrução**: "guarde R$ 2.900 em dezembro", "perca ~0,8 kg este mês", "registre a primeira consulta".
- **Comemoração** pode ter exclamação, só quando há conquista: "Você passou de 50% da reserva da Espanha!". No resto, sem exclamação.
- **Sem emoji** na interface. Ícones são Lucide (ver Iconografia).
- **Números** sempre com `Intl` pt-BR:
  - Real: `R$ 1.250,00`; sem centavos em eixos, metas e mínimos: `R$ 2.000`.
  - Euro: `€ 1.234,56`. Sats: `5.000.000 sats`. BTC: `0,05 BTC`.
  - Variação com sinal explícito: `+R$ 300,00`, `−R$ 12,50` (menos tipográfico U+2212, nunca hífen), `R$ 0,00` sem sinal.
  - Datas: "até 31 de dezembro de 2027"; meses curtos em gráfico sem ponto: "dez".
  - Valores em colunas usam `tabular-nums`.

## Cor

Dois temas, **Claro** e **Escuro**, trocados pela classe `.dark` no `<html>` (preferência salva ou a do sistema). Todo par abaixo foi medido nos dois temas (WCAG 2.1).

### Superfícies e texto
- Página em `bg`; cards, sheets, campos e a barra inferior em `bg-elevated`; trilhas, skeleton e campo desabilitado em `bg-sunken`.
- Texto principal `content`; apoio e rótulos `content-secondary`; placeholder, dica, legenda e aba inativa `content-tertiary`.
- Divisória entre linhas: `separator`. Borda de controle e de barra: `border`.

| Texto | sobre | Claro | Escuro |
|---|---|---|---|
| `content` | `bg` / `bg-elevated` | 17,0 / 18,3 | 17,8 / 16,4 |
| `content-secondary` | `bg` / `bg-elevated` | 6,2 / 6,7 | 8,2 / 7,5 |
| `content-tertiary` | `bg` / `bg-elevated` / `bg-sunken` | 4,9 / 5,3 / 4,51 | 4,9 / 4,52 / 5,0 |
| `brand` | `bg-elevated` | 7,8 | 6,1 |
| `brand-on-soft` | `brand-soft` | 9,5 | 7,7 |
| branco | `brand-fill` | 7,8 | 5,7 |
| branco | `negative-fill` | 4,88 | 4,88 |
| `positive` | `bg-elevated` / `positive-soft` | 5,6 / 5,1 | 10,0 / 8,6 |
| `negative` | `bg-elevated` | 4,9 | 5,7 |
| `negative-on-soft` | `negative-soft` | 5,8 | 5,6 |
| `warning` | `bg-elevated` / tint 10% | 6,2 / 5,4 | 9,7 / 8,1 |
| **`info`** | `bg-elevated` / tint 10% | **3,56 / 3,17 ✗** | 7,7 / 6,6 |
| **`gold`** como texto | `bg-elevated` | **1,8 ✗** | 9,8 |

`content-tertiary` está no limite (4,51 e 4,52): não clareie. Os dois ✗ estão na seção D-02.

### Marca
- `brand` (#a50f25 claro, #f06e7d escuro) é o vermelho MaiLaife como texto, ícone, traço, aba ativa e anel de Dieta. Preenchimento de botão e barra usa `brand-fill`; hover `brand-fill-hover`; fundo tingido `brand-soft` com texto `brand-on-soft`. Texto sobre `brand-fill` é branco.
- `gold` (#f2b705, igual nos dois temas) é conquista: sol do logo, anel de Treino, linha de mínimo, medalha Ouro, chama de sequência. Use como **preenchimento, traço ou ícone**. No tema claro nunca como texto.
- `BrandCard` é o único gradiente: `brand-fill` → `brand-strong`, texto branco. Um por tela.

### Significado
- Ganho, receita, "no ritmo", IN: `positive` (fundo `positive-soft`).
- Perda, despesa, erro, OUT: `negative`; sobre `negative-soft` use `negative-on-soft`; botão de excluir em `negative-fill`.
- Atraso e cotação velha: `warning`. Informativo e pagamento de fatura: `info`.
- `positive` e `negative` diferem só no matiz: sempre com palavra, sinal ou ícone junto.

### Medalhas
Cada nível tem face, aro e glifo próprios, fixos nos dois temas: `medal-bronze-*`, `medal-prata-*`, `medal-ouro-*`, `medal-lendaria-*`. A Lendária é a marca: face `brand` claro, aro `gold`, glifo branco. Todos passam 4,5:1.

### Escala legada
`gray-50`…`gray-950` (neutros frios do iOS) ainda existem no código. Código novo usa os tokens semânticos. Usos aceitos hoje: trilho do Switch (`gray-300`/`gray-700`) e card escuro do Bitcoin (`gray-900`).

## Tipografia

Duas famílias do Google Fonts:
- **Space Grotesk** (`rounded`, 500/600/700) para títulos e valores de destaque. Todo `h1`–`h6` é Space Grotesk 600 com `letter-spacing: -0.015em`.
- **Inter** (`sans`, 400/500/600/700) para texto, controles e números de tabela. O peso mínimo é 400: o `font-light` do projeto foi remapeado para 400.

| Estilo | Família | Tamanho/linha | Peso | Uso |
|---|---|---|---|---|
| `amount-hero` | rounded | 48/48 | 700 | Valor no AmountInput |
| `display` | rounded | 30/36 | 700 | Valor principal do card |
| `heading` | rounded | 20/28 | 600 | Título do EmptyState |
| `title` | rounded | 18/28 | 600 | Título de card, seção e modal |
| `value` | sans | 24/32 | 700 | Valor da meta (GoalCard) |
| `stat` | sans | 18/28 | 700 | Valor do StatTile |
| `body-lg` | sans | 16/24 | 600 | Botão lg |
| `control` | sans | 15/22,5 | 400 | Campo, Select, botão md (600) |
| `body` | sans | 14/20 | 400 | Texto de apoio, dica, erro |
| `label` | sans | 14/20 | 500 | Rótulo de campo, item da sidebar |
| `caption` | sans | 12/16 | 400–600 | Legenda, rótulo de tile |
| `badge` | sans | 12/20 | 600 | Badge, chip de status |
| `nav` | sans | 11/16,5 | 400 | Rótulo da barra inferior |
| `micro` | sans | 10/10 | 700 | Selo "x3" da medalha |

Números que se comparam (tiles, tabelas, gráficos) levam `tabular-nums`.

## Espaço, raios e sombras

- **Espaço**: escala de 4px do Tailwind. Os passos usados são `space-1` (4), `space-1-5` (6), `space-2` (8), `space-3` (12), `space-4` (16), `space-5` (20), `space-6` (24) e `space-12` (48). `space-2-5` (10) e `space-3-5` (14) só existem dentro de controles.
- **Página**: gutter `space-4`, topo `space-6`, conteúdo até 768px (1280px no Board). O fundo da página reserva 112px para a barra inferior.
- **Card**: padding `sm` 12, `md` 16→20, `lg` 20→24 (a partir de 640px). Gap entre cards `space-3`.
- **Raios**: controles `radius-lg` (12); card, popover, botão lg `radius-xl` (16); modal no desktop, StatTile e menu "Mais" `radius-2xl` (24); bottom sheet `radius-sheet` (28) só em cima; pílulas e medalhas `radius-full`.
- **Sombras**: card `shadow-card`; tudo que flutua (modal, popover, hover de card) `shadow-floating`; botão cheio e segmento `shadow-sm`. No escuro o card não tem sombra: tem um anel 1px de `border` a 60%.

## Foco, estados e movimento

- **Foco de teclado**: contorno sólido 2px `brand` com 2px de afastamento (`:focus-visible`), 7,8:1 (claro) e 6,1:1 (escuro) sobre as superfícies. Campos e Select usam borda `brand` + halo `ring-focus`.
- **Hover**: botão cheio escurece (`brand-fill-hover`); fantasma e terciário ganham `bg-sunken`; card interativo sobe 2px com `shadow-floating`.
- **Pressionar**: escala 0,97 em 150ms.
- **Desabilitado**: `bg-sunken` + `content-tertiary`; Switch e segmented a 50%.
- **Toque**: alvo mínimo 44px (botão md, IconButton, campo); aba da barra 56px.
- **Movimento**: curto e com propósito. Sheet sobe em 320ms, popover em 140ms, anel do dia enche em 0,9s, medalha nova estoura em 0,6s com um pulso `gold`. Tudo desliga com `prefers-reduced-motion`.

## Layout

- **Celular primeiro.** Cabeçalho com marca e olho de privacidade; conteúdo em coluna única; **BottomNav** fixa com Metas, Extrato, Reservas, Dieta, Corpo e Mais.
- **Desktop (≥768px)**: sidebar de 224px com marca, olho e todos os destinos; sem barra inferior.
- **Painel**: DayRings no topo, depois GoalCards (os de treino lado a lado, compactos) e o card de Portfólio.
- Modal é bottom sheet no celular e card centralizado no desktop.

## Iconografia

- **Lucide** (`lucide-react` 0.424), traço 2 (2,25 no ícone de botão), pontas redondas, sempre `aria-hidden` ao lado de texto. Tamanhos: 16 (sm), 18 (md), 20 (lg e navegação), 28–32 (estados vazios).
- Ícones da navegação: `Home` (Metas), `ArrowLeftRight` (Extrato), `PiggyBank` (Reservas), `Flame` (Dieta), `Scale` (Corpo), `Dumbbell` (Treinos), `Award` (Medalhas), `KanbanSquare` (Board), `ChartColumn` (Relatórios), `Settings` (Ajustes), `MoreHorizontal` (Mais). Privacidade: `Eye` / `EyeOff`.
- Ícone herda a cor do texto (`currentColor`). Ícone sozinho precisa de `aria-label` (o IconButton já obriga).
- Sem emoji. Os glifos das medalhas ("1º", "25k", "★") são texto em Space Grotesk, não ícones.

## Logo

- O símbolo **Sol Nascente**: cinco raios e um meio-sol em `gold`, uma barra de horizonte em `brand` e uma segunda barra em `brand` a 45%. Grade de 112×112.
- No app, use o componente `BrandMark`: ele pinta com `gold` e `brand`, então acompanha o tema. O `logo.svg` (grupo Logos) tem as cores fixas do tema claro (#f2b705 e #a50f25) e é para fora do app.
- Assinatura: símbolo + "MaiLaife" em Inter bold (28px de símbolo no celular, 32px na sidebar).
- Ícones do PWA: `android-chrome-512x512.png`, `android-chrome-192x192.png` (maskable), `apple-touch-icon.png`, `favicon-32x32.png`. Cor do tema do navegador: `brand` claro (#a50f25).
- Não recolorir, não girar (a animação de "nivelar" do loader é a única exceção), não pôr sobre `brand`.

## Componentes

Prévias estáticas em HTML/CSS (`components/bundle.css`) feitas à mão a partir de `src/components/ui` e dos padrões do app. Não há bundle React: o código real continua no frontend.

- **Ações**: Button, IconButton.
- **Formulários**: Field, Select, Switch, SegmentedControl.
- **Superfícies**: Card, Modal, ConfirmDialog.
- **Status**: Chip (Badge + Chip), Skeleton, ErrorState (Empty + Error).
- **Navegação**: BottomNav, Header (com o olho de privacidade).
- **Metas**: ProgressBar, DayRings, Medal, StatTile.
- **Dados**: Chart (guia).

Fora daqui, mas existem no código: `MultiSelect`, `DatePicker`, `ListRow` / `ListGroup` / `IconBadge`, `Textarea`, `AmountInput` (descrito em Field) e `ToastContainer`.

## Recomendações para a D-02 ("aplicar o design base no app")

O que o código faz hoje e destoa do sistema. Os valores novos abaixo são **propostas**: ainda não estão nos tokens.

1. **`gold` como texto no claro (1,8:1).** Aparece em "Guardado" (Summary), "Você guardou X% da renda", linhas de sequência (Reservas, Bitcoin, Aportes) e na etiqueta da nova medalha. Proposta: token `gold-text` = #8a6500 no claro (5,3:1 em `bg-elevated`, 4,95:1 em `bg`) e #f2b705 no escuro; ou texto em `content` com marcador `gold` (como na prévia do StatTile).
2. **`info` como texto no claro (3,56:1; 3,17:1 no tint).** Valor de pagamento de fatura (TxRow) e Badge/Modal/Toast `info`. Proposta: `info` claro = #1570d6 (`blue-700` que já está no config; 4,86:1 no branco). No tint de 10% ainda dá 4,26:1, então o badge `info` deve usar um texto mais escuro (ex. #1565c0, 5,0:1) ou fundo `bg-sunken`.
3. **Card do Bitcoin fixo em `gray-900`, mas com tokens do tema.** No tema claro `text-negative` (#de1e11) dá 3,97:1 e `text-positive` (#0c7745) 3,45:1 sobre ele. Proposta: pôr `className="dark"` no card (os tokens trocam para os do escuro) ou criar `surface-inverse` + `on-inverse`.
4. **Classe inexistente `border-border`** nos tooltips de ContributionsChart e ReportsChart (o token se chama `line`): a borda cai no padrão do Tailwind. Trocar por `border-line`.
5. **Raios fora da escala**: `rounded-[5px]` (MultiSelect), `rounded-[10px]` e `rounded-[14px]` (IconBadge do ListRow), `rounded-[10px]` no item do cmdk (index.css), 2 usos de `rounded` (4px, em Field e ListRow) e `rounded-t-[28px]` no Modal. Proposta: 4/5/10/14 viram `radius-md` (8) ou `radius-lg` (12); 28 vira o token `radius-sheet` no Tailwind.
6. **StatTile vs Card**: tiles do Resumo usam `radius-2xl` + `shadow-sm` + anel; o Card usa `radius-xl` + `shadow-card`. Proposta: StatTile = Card `sm` (um só visual de superfície).
7. **Valor de meta em duas fontes**: GoalCard e Summary usam Inter bold; Portfólio usa Space Grotesk. Proposta: todo valor de destaque em `rounded` (`display` / `value`), tabela e lista em Inter tabular.
8. **Sombras padrão do Tailwind misturadas**: `shadow-sm` (9), `shadow-md` (2), `shadow-lg` (1, menu "Mais") ao lado de `shadow-card`/`shadow-floating`. Proposta: menu "Mais" → `shadow-floating`; ficar só com `shadow-card`, `shadow-floating`, `shadow-sm`.
9. **Contraste de controles (3:1, WCAG 1.4.11)**: `border` dá 1,3:1 sobre `bg-elevated` (o hover, `content-tertiary` a 60%, só 2,4:1) e o trilho do Switch desligado 1,55:1 (claro) e 1,29:1 (escuro). Proposta: um token `border-control` para campo e Select de pelo menos 3:1 (ex. #8e9096, o aro da Prata que já está no código: 3,2:1 no branco); trilho desligado #8e9096 no claro e `gray-500` (#6b6b78, 3,4:1) no escuro.
10. **Chip com cor de categoria** escreve o texto na própria cor sobre a cor a 12%, e branco sobre a cor cheia: o contraste depende da cor escolhida. Proposta: validar a paleta de categorias contra 4,5:1 ou usar texto `content` com bolinha de cor.
11. **Hex avulsos**: `#6B7280` (cor padrão de categoria em CategoriesSettings, cinza do Tailwind fora da escala do app) e `#FFFFFF` literal no Chip. Proposta: `gray-500` e um token `on-fill`.
12. **Sobras de identidades antigas**: `--recta-mark-top` (roxo, em dois temas, sem uso), `paper` #f6f3ec, `ink` #15131f, `lime` #c6f25b, `purple` no config, e comentários "Equilíbrio"/"Recta". O `site.webmanifest` usa `background_color: #F6F3EC` (paper) e o nome "MaiLaife - Gerenciador Financeiro", enquanto a página é `bg` #f6f6fb. Proposta: apagar as sobras, manifest com `#F6F6FB` e o nome "MaiLaife".
13. **Espaço fora do ritmo**: `space-2-5` e `space-3-5` (10 e 14px) e tamanhos soltos `text-[15px]`, `text-[13px]`, `text-[32px]`, `text-[40px]`. Proposta: transformar 15px no estilo `control` do Tailwind (`fontSize.control`) e mapear 13/32/40 para estilos da tabela.
14. **`text-red-300`** no resumo mensal da dieta (DietPage): escala crua no lugar de `negative`.
