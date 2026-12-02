import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { Button, Card, Field, Input } from '../components/ui';
import { BrandMark } from '../layout/BrandMark';

export default function LoginPage() {
  const { user, login, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/painel" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    try { await login(email, password); } catch { setError('E-mail ou senha incorretos.'); } finally { setBusy(false); }
  };
  const forgot = async () => {
    setError(''); setInfo('');
    if (!email) { setError('Digite seu e-mail primeiro.'); return; }
    try { await resetPassword(email); setInfo('Enviamos um link para redefinir a senha.'); } catch { setError('Não foi possível enviar o e-mail.'); }
  };

  return (
    <main id="main-content" className="min-h-screen bg-surface flex items-center justify-center px-4">
      <Card className="w-full max-w-sm space-y-6" padding="lg">
        <div className="flex items-center gap-3"><BrandMark className="h-10 w-10" /><span className="text-2xl font-bold text-content">MaiLaife</span></div>
        <form className="space-y-4" onSubmit={submit}>
          <Field label="E-mail"><Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Senha"><Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          {error && <p role="alert" className="text-sm text-negative">{error}</p>}
          {info && <p role="status" className="text-sm text-positive">{info}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</Button>
        </form>
        <Button variant="ghost" className="w-full" onClick={forgot}>Esqueci minha senha</Button>
      </Card>
    </main>
  );
}
