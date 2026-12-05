import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Choice, Hint, Input, Label } from '@/components/adult/ui/field';
import { exportBackup, importBackup } from '@/data/backup';
import { repo } from '@/data/repo';
import { getSupabase, supabaseEnabled } from '@/data/supabase';
import { useSync } from '@/store/syncStore';
import { useAuthUser } from './useAuthUser';

/** Conta e nuvem: login opcional (Supabase), sincronização e cópia dos dados. */
export function AccountPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 p-4 sm:p-6">
      <h1 className="text-2xl font-extrabold">Conta e nuvem</h1>
      {supabaseEnabled ? <CloudCard /> : <LocalModeCard />}
      <BackupCard />
    </main>
  );
}

function LocalModeCard() {
  return (
    <Card className="flex flex-col gap-2">
      <CardTitle>Modo local (sem nuvem)</CardTitle>
      <CardDescription>
        Tudo fica guardado só neste aparelho e o app funciona sem internet. Não há login e nenhum dado sai
        daqui.
      </CardDescription>
      <Hint>
        Para usar login e acompanhar de outro aparelho, quem instala o app configura o Supabase (veja
        docs/supabase.md no código do projeto).
      </Hint>
    </Card>
  );
}

function CloudCard() {
  const { user, ready } = useAuthUser();
  const { running, last, pending, run, refreshPending } = useSync();
  const [lastSync, setLastSync] = useState<string | null>(null);
  useEffect(() => {
    void refreshPending();
    void repo.getMeta<string>('lastSync').then((v) => setLastSync(v ?? null));
  }, [refreshPending, last]);

  if (!ready) return null;
  if (!user) return <LoginCard />;

  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Você está na nuvem</CardTitle>
      <CardDescription>
        Entrou como <strong>{user.email}</strong> (
        {user.role === 'professor' ? 'professor(a)' : 'responsável'}).
      </CardDescription>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
        <dt className="font-bold">Esperando envio</dt>
        <dd data-testid="pendentes">{pending} registro(s)</dd>
        <dt className="font-bold">Última sincronização</dt>
        <dd>{lastSync ? new Date(lastSync).toLocaleString('pt-BR') : 'ainda não'}</dd>
      </dl>
      {last?.status === 'erro' && (
        <p role="alert" className="rounded-xl bg-estrela-claro p-3 text-base">
          Parte dos dados não foi enviada. O app tenta de novo sozinho. ({last.errors[0]})
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => void run()} disabled={running}>
          {running ? 'Sincronizando…' : '🔄 Sincronizar agora'}
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            void getSupabase().then(async (sb) => {
              await sb?.auth.signOut();
              await repo.setMeta('authUserId', null);
            })
          }
        >
          Sair da conta
        </Button>
      </div>
      <Hint>Os dados continuam neste aparelho depois de sair da conta.</Hint>
    </Card>
  );
}

function LoginCard() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [role, setRole] = useState<'responsavel' | 'professor'>('responsavel');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const act = async (kind: 'entrar' | 'criar' | 'link') => {
    setMsg(null);
    if (!email.includes('@')) return setMsg('Escreva um e-mail válido.');
    if (kind !== 'link' && senha.length < 8) return setMsg('A senha precisa de pelo menos 8 caracteres.');
    setBusy(true);
    const sb = await getSupabase();
    try {
      if (!sb) return;
      if (kind === 'entrar') {
        const { error } = await sb.auth.signInWithPassword({ email, password: senha });
        if (error) setMsg('E-mail ou senha não conferem.');
        else void useSync.getState().run();
      } else if (kind === 'criar') {
        const { error } = await sb.auth.signUp({ email, password: senha, options: { data: { role } } });
        setMsg(
          error
            ? `Não deu para criar a conta: ${error.message}`
            : 'Conta criada! Confira seu e-mail se for pedido.',
        );
      } else {
        const { error } = await sb.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: `${location.origin}/adulto/conta`, data: { role } },
        });
        setMsg(error ? `Não deu para enviar: ${error.message}` : 'Enviamos um link para o seu e-mail.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void act('entrar');
        }}
      >
        <CardTitle>Entrar (opcional)</CardTitle>
        <CardDescription>
          Com a conta, os dados ficam guardados na nuvem com segurança e você acompanha de outro aparelho. Sem
          conta, o app funciona do mesmo jeito, só neste aparelho.
        </CardDescription>
        <div>
          <Label htmlFor="email">E-mail do adulto</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="senha">Senha</Label>
          <Input
            id="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <Hint>Pelo menos 8 caracteres. Para entrar só com link no e-mail, deixe em branco.</Hint>
        </div>
        <Choice
          legend="Na conta nova, eu sou"
          name="papel"
          value={role}
          onChange={setRole}
          options={[
            { value: 'responsavel', label: 'Responsável' },
            { value: 'professor', label: 'Professor(a)' },
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            Entrar
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => void act('criar')}>
            Criar conta
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => void act('link')}>
            Receber link no e-mail
          </Button>
        </div>
        {msg && (
          <p role="status" className="text-base font-bold">
            {msg}
          </p>
        )}
      </form>
    </Card>
  );
}

function BackupCard() {
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const baixar = async () => {
    const b = await exportBackup();
    const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `mundo-do-conhecimento-copia-${b.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const restaurar = async (f: File) => {
    try {
      const n = await importBackup(JSON.parse(await f.text()));
      await qc.invalidateQueries();
      setMsg(`Pronto! ${n} registro(s) restaurados.`);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Cópia dos dados</CardTitle>
      <CardDescription>
        Baixe um arquivo com tudo o que está neste aparelho (é seu direito). Serve também para levar os dados
        para outro aparelho.
      </CardDescription>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => void baixar()}>
          ⬇️ Baixar cópia
        </Button>
        <Button variant="secondary" onClick={() => file.current?.click()}>
          ⬆️ Restaurar cópia
        </Button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Arquivo de cópia"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void restaurar(f);
            e.target.value = '';
          }}
        />
      </div>
      <Hint>O arquivo tem o apelido das crianças: guarde em lugar seguro.</Hint>
      {msg && (
        <p role="status" className="text-base font-bold">
          {msg}
        </p>
      )}
    </Card>
  );
}
