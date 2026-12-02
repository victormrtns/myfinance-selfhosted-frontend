import { useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { platformAuthenticatorIsAvailable, startAuthentication, startRegistration } from '@simplewebauthn/browser';
import { apiFetch } from '../../api/client';
import { usePrompt } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import { setHidden, useHidden } from '../../lib/privacy';

export type PrivacyCredential = { id: string; deviceName: string; createdAt: string; lastUsedAt: string | null };
export type PrivacyDto = { hideOnOpen: boolean; autoHideMinutes: number; hasPin: boolean; pinLockedUntil: string | null; credentials: PrivacyCredential[] };
type Options = Parameters<typeof startRegistration>[0]['optionsJSON'];
type AuthOptions = Parameters<typeof startAuthentication>[0]['optionsJSON'];

export const privacyQuery = { queryKey: ['privacy'], queryFn: () => apiFetch<PrivacyDto>('/privacy') };
export const usePrivacy = () => useQuery(privacyQuery);
export const isProtected = (p: Pick<PrivacyDto, 'hasPin' | 'credentials'>) => p.hasPin || p.credentials.length > 0;
export const PIN_RE = /^\d{4,8}$/;
/** For the PIN prompts: masked, numeric keypad, never offered to password managers. */
export const pinInput = { type: 'password', inputMode: 'numeric', autoComplete: 'off', maxLength: 8, pattern: '\\d*' } as const;

// Asked once per page load: Face ID / Touch ID / Windows Hello on this device and browser.
let platform: Promise<boolean> | undefined;
export const hasPlatformAuthenticator = () => (platform ??= platformAuthenticatorIsAvailable().catch(() => false));

/** Every write answers with the new privacy state. */
export function usePrivacyMutation<V>(mutationFn: (v: V) => Promise<PrivacyDto>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: (data) => qc.setQueryData(privacyQuery.queryKey, data) });
}
export const savePrivacy = (body: Partial<Pick<PrivacyDto, 'hideOnOpen' | 'autoHideMinutes'>>) => apiFetch<PrivacyDto>('/privacy', { method: 'PATCH', body });
export const savePin = (pin: string | null) => apiFetch<PrivacyDto>('/privacy/pin', { method: 'PUT', body: { pin } });
export const removeCredential = (id: string) => apiFetch<PrivacyDto>(`/privacy/webauthn/credentials/${id}`, { method: 'DELETE' });
export async function registerDevice(deviceName: string) {
  const optionsJSON = await apiFetch<Options>('/privacy/webauthn/register/options', { method: 'POST' });
  const response = await startRegistration({ optionsJSON });
  return apiFetch<PrivacyDto>('/privacy/webauthn/register/verify', { method: 'POST', body: { response, deviceName } });
}

/**
 * Proves it is the owner before values show again: biometrics when this device has them, the PIN otherwise.
 * Resolves true straight away when nothing is registered. The check runs on the server; this only asks.
 */
export function useUnlock() {
  const qc = useQueryClient();
  const prompt = usePrompt();
  const toast = useToastContext();
  return useCallback(async (): Promise<boolean> => {
    try {
      const p = await qc.fetchQuery(privacyQuery);
      if (!isProtected(p)) return true;
      if (p.credentials.length && await hasPlatformAuthenticator()) {
        try {
          const optionsJSON = await apiFetch<AuthOptions>('/privacy/webauthn/auth/options', { method: 'POST' });
          const response = await startAuthentication({ optionsJSON });
          await apiFetch('/privacy/webauthn/auth/verify', { method: 'POST', body: { response } });
          return true;
        } catch {
          // Cancelled, or the passkey lives on another device: fall back to the PIN when there is one.
          if (!p.hasPin) { toast.error('Não foi possível confirmar a biometria.'); return false; }
        }
      }
      if (!p.hasPin) { toast.error('Este aparelho não tem biometria cadastrada. Defina um PIN em um aparelho já cadastrado.'); return false; }
      const pin = await prompt({ title: 'Digite o PIN', message: 'Para mostrar os valores.', label: 'PIN', confirmLabel: 'Mostrar', inputProps: pinInput });
      if (pin === null) return false;
      if (!PIN_RE.test(pin)) { toast.error('O PIN tem de 4 a 8 dígitos.'); return false; }
      await apiFetch('/privacy/pin/verify', { method: 'POST', body: { pin } });
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível confirmar.');
      return false;
    }
  }, [qc, prompt, toast]);
}

let opened = false; // "ocultar ao abrir" is decided once per page load

/** Mount once: hides again after the chosen minutes and whenever the app leaves the screen. */
export function usePrivacyGuard() {
  const hidden = useHidden();
  const { data } = usePrivacy();
  useEffect(() => {
    if (!data || opened) return;
    opened = true;
    if (!data.hideOnOpen) setHidden(false);
  }, [data]);
  useEffect(() => {
    const hide = () => setHidden(true);
    const onVisibility = () => { if (document.visibilityState === 'hidden') hide(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', hide);
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pagehide', hide); };
  }, []);
  const minutes = data?.autoHideMinutes ?? 5;
  useEffect(() => {
    if (hidden) return;
    const t = setTimeout(() => setHidden(true), minutes * 60_000);
    return () => clearTimeout(t);
  }, [hidden, minutes]);
}
