import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { MeterList } from '@/components/adult/charts/MeterList';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { buttonVariants } from '@/components/adult/ui/variants';
import { Avatar } from '@/components/child/Avatar';
import { getTrail, skillName } from '@/content';
import { dicasDaSemana, preencherDica } from '@/content/dicasCasa';
import { silabasDoTexto } from '@/content/silabas';
import { repo } from '@/data/repo';
import type { Child } from '@/data/types';
import { parentSummary, type ParentSummary } from '@/engine/parentReport';
import { buildReport, fmtMinutes, weekStart, type Report } from '@/engine/report';
import { cn } from '@/lib/cn';
import { storedChildId, useApp } from '@/store/appStore';

const SEMANA_MS = 7 * 86_400_000;

/** A palavra da dica das palmas: a mais comprida da fala mais recente ("Dois peixes" → peixes). */
function palavraParaPalmas(s: ParentSummary) {
  const texto = s.palavras[0]?.texto;
  if (!texto) return null;
  const maior = silabasDoTexto(texto).reduce<{ palavra: string; silabas: string[] } | null>(
    (m, p) => (!m || p.silabas.length > m.silabas.length ? p : m),
    null,
  );
  return maior && maior.silabas.length > 1
    ? { palavra: maior.palavra.toLowerCase(), silabas: maior.silabas.join('-').toLowerCase() }
    : null;
}

/**
 * Aba "Relatório" da área dos pais: a semana em frases simples, as palavras
 * que a criança tentou falar, como vai em cada lugar e o que fazer junto em casa.
 * Os números completos continuam em "Ver evolução" e na página da fala.
 */
export function ParentsReportPage() {
  const { childId } = useParams();
  const { data: children } = useQuery({ queryKey: ['children'], queryFn: () => repo.listChildren() });
  if (!children) return null;
  if (!children.length)
    return (
      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        <Card className="flex flex-col gap-3">
          <CardTitle>Relatório</CardTitle>
          <CardDescription>Adicione uma criança para ver aqui como ela está indo.</CardDescription>
          <Link to="/adulto/crianca/nova" className={cn(buttonVariants(), 'self-start')}>
            + Adicionar criança
          </Link>
        </Card>
      </main>
    );
  const atual =
    children.find((c) => c.id === childId) ?? children.find((c) => c.id === storedChildId()) ?? children[0]!;
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 p-4 sm:p-6" data-testid="relatorio-pais">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-extrabold">Relatório</h1>
        {children.length > 1 && (
          <nav aria-label="Escolher criança" className="flex flex-wrap gap-2">
            {children.map((c) => (
              <Link
                key={c.id}
                to={`/adulto/relatorio/${c.id}`}
                aria-current={c.id === atual.id ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-full border-2 px-3 py-1 text-base font-bold',
                  c.id === atual.id ? 'border-azul bg-azul-claro' : 'border-tinta/15 bg-cartao',
                )}
              >
                <Avatar id={c.avatar} className="h-8 w-8" />
                {c.nickname}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <RelatorioCrianca key={atual.id} child={atual} />
    </main>
  );
}

function RelatorioCrianca({ child }: { child: Child }) {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['relatorio-pais', child.id],
    queryFn: async () => {
      const [sessions, attempts, progressMap, trials] = await Promise.all([
        repo.listSessions(child.id),
        repo.listAttempts(child.id),
        repo.getProgressMap(child.id),
        repo.listSpeechTrials(child.id),
      ]);
      const progress = Object.values(progressMap);
      return {
        resumo: parentSummary({ sessions, attempts, trials, progress }),
        report: buildReport({ sessions, attempts, progress }),
      };
    },
    staleTime: 0,
  });
  if (!data) return null;
  const { resumo, report } = data;
  const nome = child.nickname;

  const jogar = async () => {
    useApp.getState().selectChild(child, await repo.getSettings(child.id));
    navigate('/mundo');
  };

  return (
    <>
      <SemanaCard nome={nome} resumo={resumo} />
      {resumo.novidades.length > 0 && (
        <Card className="flex flex-col gap-2" data-testid="novidades">
          <CardTitle>🌟 Novidades</CardTitle>
          <CardDescription>Nos últimos 14 dias, {nome} passou a acertar sozinho(a):</CardDescription>
          <ul className="flex flex-wrap gap-2">
            {resumo.novidades.map((s) => (
              <li key={s} className="rounded-full bg-verde-claro px-3 py-1 text-base font-bold">
                ✓ {skillName(s)}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <PalavrasCard nome={nome} resumo={resumo} />
      <LugaresCard report={report} />
      <DicasCard nome={nome} resumo={resumo} />
      <Card className="flex flex-col gap-3">
        <CardTitle>Acompanhamento</CardTitle>
        <CardDescription>
          Brinquem juntos de 10 a 15 minutos por dia, sentados lado a lado. Vale mais um pouco todo dia do que
          muito de uma vez. Leve este relatório para a fono ou a escola, se quiser.
        </CardDescription>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void jogar()}>▶️ Jogar agora</Button>
          <Link to={`/adulto/crianca/${child.id}`} className={buttonVariants({ variant: 'secondary' })}>
            📈 Evolução completa
          </Link>
          <Link to={`/adulto/crianca/${child.id}/fala`} className={buttonVariants({ variant: 'secondary' })}>
            🗣️ Fala (para a fono)
          </Link>
          <Link
            to={`/adulto/crianca/${child.id}/config`}
            className={buttonVariants({ variant: 'secondary' })}
          >
            ⚙️ Configurações
          </Link>
        </div>
      </Card>
    </>
  );
}

function SemanaCard({ nome, resumo }: { nome: string; resumo: ParentSummary }) {
  const { semana, dias } = resumo;
  return (
    <Card className="flex flex-col gap-4" data-testid="semana">
      <CardTitle>Esta semana</CardTitle>
      {semana.dias === 0 ? (
        <p className="text-lg">
          {nome} ainda não brincou nos últimos 7 dias. Que tal 10 minutinhos hoje, juntos?
        </p>
      ) : (
        <p className="text-lg" data-testid="frase-semana">
          {nome} brincou em <strong>{semana.dias}</strong> {semana.dias === 1 ? 'dia' : 'dias'} dos últimos 7
          {semana.minutos > 0 && <> ({fmtMinutes(semana.minutos)} no total)</>}. Fez{' '}
          <strong>{semana.atividades}</strong> {semana.atividades === 1 ? 'atividade' : 'atividades'}
          {semana.falas > 0 && (
            <>
              {' '}
              e tentou falar <strong>{semana.falas}</strong> {semana.falas === 1 ? 'vez' : 'vezes'}
            </>
          )}
          .
        </p>
      )}
      <ol className="grid grid-cols-7 gap-1 sm:gap-2" aria-label="Dias em que brincou">
        {dias.map((d) => {
          const dia = d.data.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
          return (
            <li
              key={d.data.toISOString()}
              className="flex flex-col items-center gap-1 text-sm text-tinta-suave"
              aria-label={`${dia} ${d.data.getDate()}: ${d.brincou ? 'brincou' : 'não brincou'}`}
            >
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-lg',
                  d.brincou ? 'border-verde bg-verde-claro' : 'border-tinta/15 bg-cartao',
                )}
                aria-hidden="true"
              >
                {d.brincou ? '⭐' : ''}
              </span>
              <span aria-hidden="true">{dia}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function PalavrasCard({ nome, resumo }: { nome: string; resumo: ParentSummary }) {
  return (
    <Card className="flex flex-col gap-3" data-testid="palavras-faladas">
      <CardTitle>🗣️ Palavras que {nome} tentou falar</CardTitle>
      {resumo.palavras.length === 0 ? (
        <CardDescription>
          Ainda nenhuma. Depois de um acerto, o app convida: "Agora fale!". A palavra aparece em bolinhas, uma
          por sílaba, e {nome} toca nelas enquanto fala.
        </CardDescription>
      ) : (
        <>
          <CardDescription>
            Últimos 30 dias. Cada bolinha é uma sílaba: falem juntos, devagar, batendo uma palma por bolinha.
          </CardDescription>
          <ul className="flex flex-wrap gap-2">
            {resumo.palavras.map((p) => (
              <li
                key={p.texto}
                className="rounded-2xl border-2 border-tinta/15 bg-[#F7F4EE] px-3 py-2"
                data-palavra={p.texto}
              >
                <span className="block text-lg font-extrabold">{p.texto}</span>
                <span className="text-sm text-tinta-suave">
                  {silabasDoTexto(p.texto)
                    .map((w) => w.silabas.join(' · '))
                    .join('  ')}
                  {p.vezes > 1 && ` · ${p.vezes} vezes`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

function LugaresCard({ report }: { report: Report }) {
  if (!report.byTrail.length) return null;
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <CardTitle>Como vai em cada lugar</CardTitle>
        <CardDescription>
          Acertos sem ajuda, desde o começo. Acertar com ajuda também é aprender: o app dá mais apoio quando
          precisa e tira aos poucos.
        </CardDescription>
      </div>
      <MeterList
        label="Acertos sem ajuda por lugar"
        rows={report.byTrail.map((t) => ({
          id: t.trail,
          name: getTrail(t.trail)?.name ?? t.trail,
          detail: `${t.attempts} atividade${t.attempts === 1 ? '' : 's'}`,
          value: t.unaided,
        }))}
      />
    </Card>
  );
}

function DicasCard({ nome, resumo }: { nome: string; resumo: ParentSummary }) {
  const palmas = palavraParaPalmas(resumo);
  const semana = Math.floor(weekStart(new Date()).getTime() / SEMANA_MS);
  const dicas = dicasDaSemana(semana, !!palmas);
  return (
    <Card className="flex flex-col gap-3" data-testid="dicas-casa">
      <div>
        <CardTitle>🏡 Para fazer junto em casa</CardTitle>
        <CardDescription>Três ideias desta semana. Escolha uma e brinque no dia a dia.</CardDescription>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {dicas.map((d) => (
          <li key={d.id} className="flex flex-col gap-1 rounded-2xl bg-azul-claro/50 p-4" data-dica={d.id}>
            <span className="text-3xl" aria-hidden="true">
              {d.emoji}
            </span>
            <span className="text-lg font-extrabold">{d.titulo}</span>
            <span className="text-base">
              {preencherDica(d.texto, { nome, palavra: palmas?.palavra, silabas: palmas?.silabas })}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
