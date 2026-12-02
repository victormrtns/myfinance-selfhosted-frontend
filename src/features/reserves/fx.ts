/** Live effective rate in the "Comprar euro" modal: R$ per €, null until both amounts are valid. */
export const effectiveRate = (eurAmount: string | null, brlAmount: string | null): number | null =>
  eurAmount && brlAmount && Number(eurAmount) > 0 ? Number(brlAmount) / Number(eurAmount) : null;

import { mask } from '../../lib/privacy';

const rateFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
/** 6.15 → "R$ 6,1500 / €" */
export const formatRate = (r: string | number) => mask(`R$ ${rateFmt.format(Number(r))} / €`);
