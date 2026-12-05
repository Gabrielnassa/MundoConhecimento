import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Hint, Input, Label } from '@/components/adult/ui/field';
import { getSupabase, supabaseEnabled } from '@/data/supabase';
import type { Child } from '@/data/types';
import { requestSync, useSync } from '@/store/syncStore';
import { useAuthUser } from './useAuthUser';

/** Responsável coloca a criança na turma do professor com o código de convite. */
export function ClassroomJoin({ child }: { child: Child }) {
  const { user } = useAuthUser();
  const qc = useQueryClient();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!supabaseEnabled || !user)
    return (
      <Card className="mt-6 flex flex-col gap-2">
        <CardTitle>Turma da escola</CardTitle>
        <CardDescription>
          {supabaseEnabled ? (
            <>
              Para o professor acompanhar de outro aparelho,{' '}
              <Link to="/adulto/conta" className="text-azul underline">
                entre na sua conta
              </Link>{' '}
              e use o código da turma.
            </>
          ) : (
            <>
              Neste modo (sem nuvem) o professor acompanha neste mesmo aparelho, em{' '}
              <Link to="/adulto/turmas" className="text-azul underline">
                Turmas
              </Link>
              .
            </>
          )}
        </CardDescription>
      </Card>
    );

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    // A criança precisa estar na nuvem antes de entrar na turma.
    await useSync.getState().run();
    const sb = await getSupabase();
    const { error } = await sb!.rpc('join_classroom', {
      p_code: code.trim().toUpperCase(),
      p_child: child.id,
    });
    if (error) setMsg({ ok: false, text: 'Não deu certo. Confira o código com o professor.' });
    else {
      setMsg({ ok: true, text: `${child.nickname} entrou na turma.` });
      setCode('');
      requestSync(0);
      await qc.invalidateQueries();
    }
  };

  return (
    <Card className="mt-6">
      <form onSubmit={(e) => void entrar(e)} className="flex flex-col gap-3">
        <CardTitle>Turma da escola</CardTitle>
        <CardDescription>
          Com o código, o professor passa a VER a evolução de {child.nickname}. Ele não consegue mudar nem
          apagar nada.
        </CardDescription>
        <div>
          <Label htmlFor="codigoTurma">Código da turma</Label>
          <Input
            id="codigoTurma"
            value={code}
            maxLength={6}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            className="uppercase"
          />
          <Hint>6 letras e números, por exemplo SOL123.</Hint>
        </div>
        <Button type="submit" disabled={code.trim().length !== 6}>
          Entrar na turma
        </Button>
        {msg && (
          <p role="status" className={msg.ok ? 'font-bold text-verde' : 'font-bold text-tinta'}>
            {msg.text}
          </p>
        )}
      </form>
    </Card>
  );
}
