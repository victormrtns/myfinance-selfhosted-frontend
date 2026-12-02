# Header

Cabeçalho do celular: marca à esquerda (símbolo 28px + "MaiLaife" bold) e o olho de privacidade à direita.

Fonte: `src/layout/AppLayout.tsx`, `src/layout/BrandMark.tsx`, `src/features/privacy/PrivacyToggle.tsx`, `src/lib/privacy.ts`. Prévia estática.

## O olho de privacidade
- `IconButton` ghost com `Eye` / `EyeOff`, rótulo "Ocultar valores" / "Mostrar valores", `aria-pressed` = oculto.
- Ocultar é instantâneo. Mostrar pede biometria (WebAuthn) ou PIN quando cadastrados (PRIV-01); o botão fica desabilitado enquanto pede.
- Oculto, todo valor em R$, €, sats e progresso de medalha vira `••••` (`MASK`), pela função `mask()`. Todo formatador de dinheiro novo passa por ela (há teste que varre isso).

## Regras
- O símbolo usa os tokens (`gold`, `brand`), então acompanha o tema; o `logo.svg` estático não.
- Respeita `safe-area-inset-top`. Fundo `bg`, sem borda.
