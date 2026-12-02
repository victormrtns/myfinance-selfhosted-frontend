# Design base: decisões

Registro das escolhas de design do MaiLaife (sprints 9 a 11, dez/2026). O guia completo está em [README.md](README.md), os tokens em [tokens.json](tokens.json) e as fichas de cada componente em [components/](components/).

## Origem

- O design system foi montado no Claude Design a partir do código (`src/index.css`, `tailwind.config.js`, `src/components/ui`), não do zero. Valores exatos do código; o que era inconsistente virou recomendação.
- Identidade "Sol Nascente": vermelho `#A50F25`, ouro `#F2B705`, Space Grotesk em títulos e valores, Inter no texto. Logo em `public/logo.svg`.
- A fonte da verdade agora é este repositório: os tokens vivem em `src/index.css` (variáveis CSS, claro e escuro) e `tailwind.config.js`. Os arquivos desta pasta são a referência; se divergirem, vale o código.

## Decisões aplicadas na D-02

| Tema | Decisão | Por quê |
|---|---|---|
| Ouro como texto | Token `gold-text` (`#8a6500` claro, `#f2b705` escuro). Ouro puro só em ícones, barras, anéis e marcadores | Ouro sobre fundo claro dava 1,8:1, ilegível |
| Info | `info` claro `#1570d6`; `info-on-soft` `#1565c0` para texto sobre o fundo info a 10% | O azul anterior reprovava (3,56:1); `#1570d6` sozinho dava 4,25:1 no fundo suave |
| Cards escuros fixos | Card do Bitcoin, card BTC das metas e painel da dieta levam a classe `dark` | Usavam tokens do tema claro sobre fundo escuro; verde e vermelho ficavam abaixo de 4,5:1 |
| Bordas de controle | Token `line-control` `#85878e` (claro), também no trilho do Switch desligado | Precisa de 3:1. O valor do README (`#8e9096`) dava 2,96:1 no fundo da página |
| Valores em destaque | Sempre Space Grotesk (`font-rounded`) | Misturava Inter e Space Grotesk |
| Tiles de número | StatTile = `Card padding="sm"` (raio 16, `shadow-card`) | Tinha raio e sombra próprios |
| Sombras | Só `shadow-card` e `shadow-floating` (menus, tooltips) | Misturava sombras padrão do Tailwind |
| Raios e tamanhos | Tudo na escala. Novos: raio `sheet` (28px, topo dos sheets) e fontes `control` 15px, `nav` 11px, `micro` 10px | Havia valores avulsos (5, 10, 14, 28px; 13, 15, 32, 40px) |
| Chips de categoria | Texto preto ou branco escolhido pela luminância da cor (`onFill()`) | Cor livre de categoria não garantia contraste |
| Contraste | Texto 4,5:1 nos dois temas; 3:1 para bordas de controle, foco e ícones | Critério WCAG AA, conferido token a token |
| Identidade antiga | Removidos `--recta-mark-top`, `paper`, `ink`, `lime`, `purple`; manifest "MaiLaife", fundo `#F6F6FB` | Sobras do Recta |
| Peso no Corpo | `text-4xl` (36px) | Igual aos outros números de destaque das páginas |

Correções de tema escuro fora da lista: o gradiente do BrandCard termina em `brand-fill-hover` (antes ficava rosa claro com texto branco, 2,1:1) e o dia "IN" do calendário da dieta usa `text-surface-elevated` (antes 1,8:1).

## Relatórios

- `/relatorios` em abas: Mês (padrão) | Metas | Dieta | Finanças, estado na URL (`?tab=`), com o `SegmentedControl` existente em vez das pílulas do mockup.
- Mês: nos 3 primeiros dias abre o mês anterior. Comparação com o mês anterior com sinal explícito, verde/vermelho; em peso, cair é verde.
- Metas: ordenadas do mais atrasado ao mais adiantado pela fração da distância total (kg e R$ comparáveis); projeção pelo ritmo dos últimos 60 dias; metas sem dado aparecem como "sem dados ainda" e não contam no "X de Y no ritmo".
- Peso, gordura, kcal e gramas não são dinheiro: não passam pela máscara do modo privacidade. Todo valor em R$, € e sats passa pelos formatadores de `src/lib/money.ts` (há teste que impede formatador novo fora dele).
- Os mockups de referência estão em [mockups-relatorios/](mockups-relatorios/). São o código-fonte do canvas do Claude Design (formato `.dc.html`, não abre sozinho no navegador); servem como referência de layout e texto.

## O que ficou de fora

- Sem cartão no design system: `MultiSelect`, `DatePicker`, `ListRow`/`ListGroup`/`IconBadge`, `Textarea`, `ToastContainer`.
- Cores das medalhas (`TIER_COLORS`) seguem como constantes em `src/features/achievements/logic.ts`.
- `package.json`, chaves `recta:` do localStorage, `sitemap.xml`, `robots.txt` e `.well-known` ainda dizem recta: renomear muda comportamento ou deploy.
- As prévias em `components/*/preview.html` dependiam do `tokens.css` gerado pela página do Claude Design; aqui servem como referência de marcação.
