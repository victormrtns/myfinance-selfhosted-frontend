import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { IconButton } from '../../components/ui';
import { setHidden, useHidden } from '../../lib/privacy';
import { useUnlock } from './api';

/** The eye in the header: hiding is instant, showing asks for biometrics or the PIN when one is registered. */
export function PrivacyToggle({ className }: { className?: string }) {
  const hidden = useHidden();
  const unlock = useUnlock();
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    if (!hidden) return setHidden(true);
    setBusy(true);
    try {
      if (await unlock()) setHidden(false);
    } finally {
      setBusy(false);
    }
  };
  return <IconButton icon={hidden ? EyeOff : Eye} label={hidden ? 'Mostrar valores' : 'Ocultar valores'} aria-pressed={hidden} disabled={busy} onClick={toggle} className={className} />;
}
