import { useEffect, useState } from 'react';
import { Button, Card, Field, Input, SectionHeader, DatePicker } from '../../components/ui';
import { useAuth } from '../../auth/AuthProvider';
import { useDietSettings, useSaveDietSettings } from '../diet/api';
import { useToastContext } from '../../context/ToastContext';
import { parseMargin } from '../diet/nutrition';
import { GoalSettings } from '../goals/GoalSettings';
import { useSaveSettings, useSettings } from '../goals/api';
import { CategoriesSettings } from './CategoriesSettings';
import { PrivacySettings } from './PrivacySettings';
import { useCreateToken, useRevokeToken, useTokens } from './tokens-api';

export default function SettingsPage() {
  const { user, logout, resetPassword } = useAuth();
  const settings = useDietSettings();
  const save = useSaveDietSettings();
  const [margin, setMargin] = useState('5');
  const marginPct = parseMargin(margin);
  const toast = useToastContext();
  useEffect(() => { if (settings.data) setMargin(String(settings.data.marginPct)); }, [settings.data]);
  const tokens = useTokens();
  const create = useCreateToken();
  const revoke = useRevokeToken();
  const [fresh, setFresh] = useState<string | null>(null);
  const [mail, setMail] = useState('');
  const appSettings = useSettings();
  const saveSpain = useSaveSettings();
  const [spainDate, setSpainDate] = useState('');
  useEffect(() => { if (appSettings.data) setSpainDate(appSettings.data.spainDate); }, [appSettings.data]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ajustes</h1>

      <Card className="space-y-3">
        <SectionHeader title="Espanha" />
        <Field label="Data da mudança" hint="Usada na contagem regressiva do painel">
          <DatePicker value={spainDate} onChange={setSpainDate} />
        </Field>
        <Button onClick={() => saveSpain.mutate(spainDate)} isLoading={saveSpain.isPending} disabled={!spainDate}>Salvar data</Button>
        {saveSpain.isSuccess && <p role="status" className="text-sm text-positive">Data salva.</p>}
      </Card>

      <PrivacySettings />

      <GoalSettings />

      <CategoriesSettings />

      <Card className="space-y-3">
        <SectionHeader title="Dieta" />
        <Field label="Margem acima da meta (%)" hint="O dia conta como dentro da dieta até a meta + esta margem"
          error={marginPct === null ? 'Use um número de 0 a 30' : undefined}>
          <Input type="number" min={0} max={30} value={margin} onChange={(e) => setMargin(e.target.value)} />
        </Field>
        <Button disabled={marginPct === null} isLoading={save.isPending}
          onClick={() => marginPct !== null && save.mutate(marginPct, { onSuccess: () => toast.success('Margem salva'), onError: (e) => toast.error(e.message) })}>
          Salvar margem
        </Button>
      </Card>

      <Card className="space-y-3">
        <SectionHeader title="Token do board (Claude)" />
        <p className="text-sm text-content-secondary">Permite que o Claude crie e mova cards no board. Não dá acesso a dieta, corpo ou finanças, e não move nada para Feito.</p>
        {fresh && (
          <div className="space-y-2 rounded-xl bg-surface-sunken p-3">
            <p className="text-sm font-semibold">Copie agora; ele não aparece de novo:</p>
            <code className="block break-all text-sm">{fresh}</code>
            <Button size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(fresh)}>Copiar</Button>
          </div>
        )}
        <Button onClick={() => create.mutate('claude', { onSuccess: (r) => setFresh(r.token) })} isLoading={create.isPending}>Gerar token</Button>
        <ul className="divide-y divide-line">
          {tokens.data?.map((t) => (
            <li key={t.id} className="flex items-center justify-between py-2 text-sm">
              <span>{t.label} · {t.revokedAt ? 'revogado' : t.lastUsedAt ? `usado ${new Date(t.lastUsedAt).toLocaleString('pt-BR')}` : 'nunca usado'}</span>
              {!t.revokedAt && <Button size="sm" variant="ghost" onClick={() => revoke.mutate(t.id)}>Revogar</Button>}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="space-y-3">
        <SectionHeader title="Conta" />
        <p className="text-sm">{user?.email}</p>
        <Button variant="secondary" onClick={() => user?.email && resetPassword(user.email).then(() => setMail('E-mail de redefinição enviado.'))}>Trocar senha</Button>
        {mail && <p role="status" className="text-sm text-positive">{mail}</p>}
        <Button variant="destructive" onClick={logout}>Sair</Button>
      </Card>
    </div>
  );
}
