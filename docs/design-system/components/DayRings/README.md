# DayRings

"Anéis do dia" no topo do Painel: três anéis de 76px — Dieta (`brand`), Treino (`gold`), Reserva (`positive`) — que enchem ao montar.

Fonte: `src/features/panel/DayRings.tsx`, regras em `src/features/panel/rings.ts`, animação `.day-ring-arc` em `src/index.css`. Prévia estática.

## Anatomia
- Card `sm`, grade de 3 colunas, gap 8px. Título só para leitor de tela ("Anéis do dia").
- Anel: raio 30, traço 8, ponta redonda, começa às 12h. Trilha `bg-sunken`. Arco na cor do anel; vazio (0%) fica invisível.
- Completo: check 28px, traço 3, na cor do anel, no centro.
- Embaixo: nome (14px 600 `content`) e legenda (`caption` em `content-secondary`) com o número do dia.

## Regras
- Cores fixas por domínio: Dieta = `brand`, Treino = `gold`, Reserva = `positive`. Não troque.
- O anel é decorativo (`aria-hidden`); a legenda em texto carrega o valor.
- Animação 0,9s; nenhuma com movimento reduzido.
- Fechar o mês com tudo no ritmo ou bater recorde de sequência solta confete uma vez por dispositivo.
