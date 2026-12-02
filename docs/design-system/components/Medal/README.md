# Medal

Medalha redonda com glifo curto em Space Grotesk bold: cores do nível quando desbloqueada, cinza quando bloqueada, tracejada quando o dado ainda não existe.

Fonte: `src/features/achievements/Medal.tsx`, cores em `TIER_COLORS` (`src/features/achievements/logic.ts`), animação `medalPop` / `.medal-glow` em `src/index.css`. Prévia estática.

## Níveis
| Nível | Face | Aro | Glifo | Contraste |
|---|---|---|---|---|
| Bronze | `medal-bronze-fill` | `medal-bronze-ring` | `medal-bronze-text` | 5,9:1 |
| Prata | `medal-prata-fill` | `medal-prata-ring` | `medal-prata-text` | 9,6:1 |
| Ouro | `medal-ouro-fill` | `medal-ouro-ring` | `medal-ouro-text` | 7,6:1 |
| Lendária | `medal-lendaria-fill` (= vermelho da marca) | `medal-lendaria-ring` (= ouro) | branco | 7,8:1 |

## O que o consumidor fornece
`medal` (`tier`, `glyph`, `count`, `unlockedAt`, `available`) e `size` (`md` 64px, aro 4px · `lg` 112px, aro 6px).

## Estados
- Desbloqueada: cores do nível + `shadow-card`. Ganha mais de uma vez: selo "x3" no canto.
- Bloqueada: `bg-sunken`, aro `border`, glifo `content-tertiary`.
- Em breve (sem dado): igual, aro tracejado e 60% de opacidade.
- Medalha secreta bloqueada: só "???".

## Regras
- Glifo de 1 a 4 caracteres ("1º", "25k", "−1", "★"). Nome e regra ficam em texto ao lado.
- Nova medalha: `medalPop` 0,6s + um pulso de brilho `gold`, menos de 1,2s; nada com movimento reduzido.
