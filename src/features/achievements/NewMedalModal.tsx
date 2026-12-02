import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal } from '../../components/ui';
import { useConfetti } from '../../context/ConfettiContext';
import { useMarkAchievementsSeen, useUnseenAchievements, type Achievement } from './api';
import { Medal } from './Medal';
import { TIER_LABEL } from './logic';
import { enqueue, showingKey } from './queue';

/**
 * "Medalha nova!" (A-02). Mounted once in the authenticated layout. Unseen medals (on app open and
 * after any mutation, see lib/queryClient) become a queue shown one at a time; closing the queue in
 * any way (Continuar on the last one, Pular, Ver estante, X, Esc, backdrop) marks them all as seen.
 */
export function NewMedalModal() {
  const { data } = useUnseenAchievements();
  const markSeen = useMarkAchievementsSeen();
  const { burst } = useConfetti();
  const navigate = useNavigate();
  const handled = useRef(new Set<string>());
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => { if (data) setQueue((q) => enqueue(q, data, handled.current)); }, [data]);

  const current = queue[index];
  useEffect(() => { if (current) burst(); }, [current?.code, burst]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!current) return null;

  const close = (to?: string) => {
    const codes = queue.map((m) => m.code);
    queue.forEach((m) => handled.current.add(showingKey(m)));
    markSeen.mutate(codes);
    setQueue([]);
    setIndex(0);
    if (to) navigate(to);
  };
  const last = index === queue.length - 1;

  return (
    <Modal
      isOpen onClose={() => close()} size="sm"
      title={current.name}
      description={`${current.group} · ${TIER_LABEL[current.tier]}`}
      footer={
        <>
          {!last && <Button variant="ghost" onClick={() => close()}>Pular</Button>}
          <Button variant="tertiary" onClick={() => close('/medalhas')}>Ver estante</Button>
          <Button onClick={() => (last ? close() : setIndex(index + 1))}>Continuar</Button>
        </>
      }
    >
      <div key={current.code} className="flex flex-col items-center gap-4 pt-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-gold-text">
          {current.count > 1 ? `De novo! x${current.count}` : 'Medalha nova!'}{queue.length > 1 && ` · ${index + 1} de ${queue.length}`}
        </p>
        <span className="medal-glow relative rounded-full">
          <span className="block animate-medal-pop"><Medal medal={current} size="lg" /></span>
        </span>
        <p className="text-control text-content">{current.rule}</p>
      </div>
    </Modal>
  );
}
