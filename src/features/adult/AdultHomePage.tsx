import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { buttonVariants } from '@/components/adult/ui/variants';
import { Avatar } from '@/components/child/Avatar';
import { repo } from '@/data/repo';
import type { Child } from '@/data/types';
import { useApp } from '@/store/appStore';
import { FAIXAS } from './labels';

/** Lista de crianças: de qualquer criança, o relatório fica a 1 toque. */
export function AdultHomePage() {
  const navigate = useNavigate();
  const { data: children = [] } = useQuery({ queryKey: ['children'], queryFn: () => repo.listChildren() });

  const jogar = async (c: Child) => {
    useApp.getState().selectChild(c, await repo.getSettings(c.id));
    useApp.getState().lockAdult();
    navigate('/mundo');
  };

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Crianças</h1>
        <Link to="/adulto/crianca/nova" className={buttonVariants({ size: 'lg' })}>
          + Adicionar criança
        </Link>
      </div>
      {!children.length && (
        <Card>
          <CardTitle>Nenhuma criança ainda</CardTitle>
          <CardDescription>
            Adicione a primeira criança. Só pedimos apelido, avatar e faixa de idade.
          </CardDescription>
        </Card>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {children.map((c) => (
          <li key={c.id}>
            <Card className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Avatar id={c.avatar} className="h-16 w-16" />
                <div>
                  <p className="text-xl font-extrabold">
                    {c.nickname}{' '}
                    {c.demo && <span className="text-sm font-bold text-tinta-suave">(demonstração)</span>}
                  </p>
                  <p className="text-tinta-suave">
                    {FAIXAS[c.ageBand]} · código {c.pseudonym}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/adulto/crianca/${c.id}`} className={buttonVariants()}>
                  📊 Ver evolução
                </Link>
                <Link
                  to={`/adulto/crianca/${c.id}/config`}
                  className={buttonVariants({ variant: 'secondary' })}
                >
                  ⚙️ Configurações
                </Link>
                <Button variant="secondary" onClick={() => void jogar(c)}>
                  ▶️ Jogar agora
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
