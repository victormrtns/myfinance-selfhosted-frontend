import { createContext, useContext, useCallback, ReactNode, useMemo } from 'react';
import canvasConfetti from 'canvas-confetti';

// Garantir que temos a função correta, lidando com diferentes formas de importação em prod/dev
const confetti = (canvasConfetti as any)?.default || canvasConfetti;

/** Users who ask the OS for less motion get no confetti anywhere (A-02). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface ConfettiContextType {
  showConfetti: () => void;
  /** One short burst (about 1 s), for the new-medal modal and the special moments. */
  burst: (opts?: canvasConfetti.Options) => void;
}

const ConfettiContext = createContext<ConfettiContextType>({} as ConfettiContextType);

export const useConfetti = (): ConfettiContextType => useContext(ConfettiContext);

interface ConfettiProviderProps {
  children: ReactNode;
}

export const ConfettiProvider = ({ children }: ConfettiProviderProps) => {
  const showConfetti = useCallback(() => {
    if (prefersReducedMotion()) return;
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100000 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    // Disparo inicial mais forte
    try {
      if (typeof confetti === 'function') {
        confetti({
          ...defaults,
          particleCount: 150,
          origin: { y: 0.6 }
        });
      } else {
        // Confetti function is not available
      }
    } catch (err) {
      // Error showing confetti
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      const particleCount = 100 * (timeLeft / duration);

      try {
        if (typeof confetti === 'function') {
          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
          });
          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
          });
        }
      } catch (err) {
        // Error showing interval confetti
      }
    }, 250);
  }, []);

  const burst = useCallback((opts?: canvasConfetti.Options) => {
    if (prefersReducedMotion() || typeof confetti !== 'function') return;
    try {
      confetti({ particleCount: 90, spread: 75, startVelocity: 42, ticks: 60, origin: { y: 0.55 }, zIndex: 100000, ...opts });
    } catch { /* canvas unavailable */ }
  }, []);

  const value: ConfettiContextType = useMemo(() => ({
    showConfetti,
    burst,
  }), [showConfetti, burst]);

  return (
    <ConfettiContext.Provider value={value}>
      {children}
    </ConfettiContext.Provider>
  );
};

