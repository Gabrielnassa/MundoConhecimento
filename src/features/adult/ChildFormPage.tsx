import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Choice, Hint, Input, Label, Switch } from '@/components/adult/ui/field';
import { Avatar } from '@/components/child/Avatar';
import { AVATARES } from '@/components/child/avatars';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import { AGE_BANDS, type AgeBand, type Child } from '@/data/types';
import type { Tratamento } from '@/engine/feedback';
import { cn } from '@/lib/cn';
import { FAIXAS } from './labels';

/** Cadastrar/editar criança: apelido, avatar, faixa de idade e preferências sensoriais iniciais. */
export function ChildFormPage() {
  const { childId } = useParams();
  const { data: existing, isLoading } = useQuery({
    queryKey: ['child', childId],
    queryFn: () => (childId ? repo.getChild(childId) : Promise.resolve(null)),
    enabled: !!childId,
  });
  if (childId && isLoading) return null;
  return <ChildForm existing={existing ?? null} key={existing?.id ?? 'nova'} />;
}

function ChildForm({ existing }: { existing: Child | null }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [nickname, setNickname] = useState(existing?.nickname ?? '');
  const [avatar, setAvatar] = useState(existing?.avatar ?? AVATARES[0].id);
  const [ageBand, setAgeBand] = useState<AgeBand>(existing?.ageBand ?? '4-5');
  const [tratamento, setTratamento] = useState<Tratamento>(existing?.tratamento ?? 'neutro');
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceRate, setVoiceRate] = useState(1);
  const [musicOn, setMusicOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nome = nickname.trim();
    if (!nome) return setErro('Escreva um apelido.');
    if (nome.length > 20) return setErro('Use um apelido de até 20 letras.');
    if (existing) {
      await repo.updateChild({ ...existing, nickname: nome, avatar, ageBand, tratamento });
    } else {
      await repo.createChild(
        { nickname: nome, avatar, ageBand, tratamento, guardianId: await getGuardianId() },
        { voiceOn, voiceRate, musicOn, reducedMotion },
      );
    }
    await qc.invalidateQueries({ queryKey: ['children'] });
    await qc.invalidateQueries({ queryKey: ['child'] });
    navigate('/adulto');
  };

  return (
    <main className="mx-auto max-w-2xl p-4 sm:p-6">
      <form onSubmit={(e) => void salvar(e)} className="flex flex-col gap-5">
        <Card className="flex flex-col gap-5">
          <CardTitle>{existing ? `Editar ${existing.nickname}` : 'Nova criança'}</CardTitle>
          <CardDescription>Pedimos só o necessário. Não use nome completo nem foto.</CardDescription>
          <div>
            <Label htmlFor="apelido">Apelido</Label>
            <Input
              id="apelido"
              value={nickname}
              maxLength={20}
              onChange={(e) => setNickname(e.target.value)}
              autoComplete="off"
            />
            <Hint>A voz vai chamar a criança por este apelido (ex.: "Muito bem, Gabi!").</Hint>
          </div>
          <fieldset>
            <legend className="mb-2 text-base font-bold">Avatar</legend>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
              {AVATARES.map((a) => (
                <label
                  key={a.id}
                  className="cursor-pointer has-[:focus-visible]:rounded-full has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-azul"
                >
                  <input
                    type="radio"
                    name="avatar"
                    className="sr-only"
                    checked={avatar === a.id}
                    onChange={() => setAvatar(a.id)}
                    aria-label={a.nome}
                  />
                  <Avatar
                    id={a.id}
                    className={cn(
                      'h-16 w-16 transition-transform',
                      avatar === a.id ? 'scale-110 ring-4 ring-azul ring-offset-2' : 'opacity-80',
                    )}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <Choice
            legend="Faixa de idade"
            name="faixa"
            value={ageBand}
            onChange={setAgeBand}
            options={AGE_BANDS.map((b) => ({ value: b, label: FAIXAS[b] ?? b }))}
          />
          <div>
            <Choice
              legend="Como a voz fala com a criança"
              name="tratamento"
              value={tratamento}
              onChange={setTratamento}
              options={[
                { value: 'menina', label: 'Menina ("esperta")' },
                { value: 'menino', label: 'Menino ("esperto")' },
                { value: 'neutro', label: 'Neutro' },
              ]}
            />
            <Hint>Só para concordar as palavras dos elogios. "Neutro" usa só frases sem gênero.</Hint>
          </div>
        </Card>
        {!existing && (
          <Card className="flex flex-col gap-2">
            <CardTitle>Preferências de som e movimento</CardTitle>
            <CardDescription>Dá para mudar depois em Configurações.</CardDescription>
            <Switch
              id="voz"
              label="Voz ligada"
              description="A voz lê as perguntas e comemora os acertos."
              checked={voiceOn}
              onChange={setVoiceOn}
            />
            <Choice
              legend="Velocidade da voz"
              name="velocidade"
              value={voiceRate}
              onChange={setVoiceRate}
              options={[
                { value: 0.8, label: 'Devagar' },
                { value: 1, label: 'Normal' },
                { value: 1.15, label: 'Rápida' },
              ]}
            />
            <Switch
              id="musica"
              label="Música de fundo"
              description="Desligada por padrão. Abaixa sozinha quando a voz fala."
              checked={musicOn}
              onChange={setMusicOn}
            />
            <Switch
              id="movimento"
              label="Animações reduzidas"
              description="Menos movimento e sem confete."
              checked={reducedMotion}
              onChange={setReducedMotion}
            />
          </Card>
        )}
        {erro && (
          <p role="alert" className="rounded-xl bg-estrela-claro p-3 text-base font-bold">
            {erro}
          </p>
        )}
        <div className="flex gap-3">
          <Button type="submit" size="lg">
            Salvar
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/adulto')}>
            Cancelar
          </Button>
        </div>
      </form>
    </main>
  );
}
