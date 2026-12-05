import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Choice } from '@/components/adult/ui/field';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import type { SusResponse } from '@/data/types';
import { buildResearchCsv, buildSusCsv, susScore } from '@/engine/research';
import { cn } from '@/lib/cn';
import { requestSync } from '@/store/syncStore';
import { CONSENT_VERSION } from './consentText';
import { SUS_ESCALA, SUS_ITENS, susLeitura } from './susText';

function baixar(nome: string, conteudo: string) {
  // BOM para o Excel abrir acentos corretamente.
  const url = URL.createObjectURL(new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

/** Pesquisa do TCC: exportação anônima (CSV) e questionário SUS. */
export function ResearchPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-4 sm:p-6">
      <h1 className="text-2xl font-extrabold">Pesquisa</h1>
      <ExportCard />
      <SusCard />
    </main>
  );
}

function ExportCard() {
  const { data } = useQuery({
    queryKey: ['pesquisa'],
    queryFn: async () => {
      const [children, sessions, attempts, speech, guardianId, consent] = await Promise.all([
        repo.listChildren(),
        repo.listAllSessions(),
        repo.listAllAttempts(),
        repo.listAllSpeechTrials(),
        getGuardianId(),
        repo.currentConsent(CONSENT_VERSION),
      ]);
      const research = consent?.research ?? false;
      return {
        research,
        ...buildResearchCsv({ children, sessions, attempts, speech, guardianId, researchConsent: research }),
      };
    },
    staleTime: 0,
  });
  if (!data) return null;
  const hoje = new Date().toISOString().slice(0, 10);

  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Dados de uso (CSV anônimo)</CardTitle>
      {!data.research ? (
        <CardDescription data-testid="sem-aceite">
          O responsável não aceitou a pesquisa, então nada é exportado. Dá para mudar em{' '}
          <Link to="/adulto/privacidade" className="text-azul underline">
            Privacidade
          </Link>
          .
        </CardDescription>
      ) : (
        <>
          <CardDescription>
            {data.criancas} criança(s), {data.linhas} atividade(s) e {data.linhasFala} tentativa(s) de fala.
            Sem apelido e sem e-mail: cada criança vira um código (ex.: C-7F3K) com a faixa de idade. Perfis
            de demonstração ficam de fora.
          </CardDescription>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => baixar(`tentativas-${hoje}.csv`, data.tentativas)} disabled={!data.linhas}>
              ⬇️ tentativas.csv
            </Button>
            <Button
              variant="secondary"
              onClick={() => baixar(`sessoes-${hoje}.csv`, data.sessoes)}
              disabled={!data.criancas}
            >
              ⬇️ sessoes.csv
            </Button>
            <Button
              variant="secondary"
              onClick={() => baixar(`fala-${hoje}.csv`, data.fala)}
              disabled={!data.linhasFala}
            >
              ⬇️ fala.csv
            </Button>
          </div>
        </>
      )}
      <p className="text-sm text-tinta-suave">
        As colunas e as métricas estão explicadas em docs/metricas.md. Só entram crianças cadastradas por este
        responsável.
      </p>
    </Card>
  );
}

function SusCard() {
  const qc = useQueryClient();
  const { data: respostas = [] } = useQuery({ queryKey: ['sus'], queryFn: () => repo.listSus() });
  const [papel, setPapel] = useState<SusResponse['respondentRole']>('responsavel');
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array<null>(10).fill(null));
  const [resultado, setResultado] = useState<number | null>(null);
  const completo = answers.every((a) => a !== null);
  const media = respostas.length ? respostas.reduce((s, r) => s + r.score, 0) / respostas.length : null;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completo) return;
    const a = answers as number[];
    const score = susScore(a);
    await repo.addSus({ respondentRole: papel, answers: a, score });
    setResultado(score);
    setAnswers(Array<null>(10).fill(null));
    requestSync();
    await qc.invalidateQueries({ queryKey: ['sus'] });
  };

  return (
    <Card>
      <form onSubmit={(e) => void enviar(e)} className="flex flex-col gap-4" aria-describedby="sus-desc">
        <CardTitle>Questionário de usabilidade (SUS)</CardTitle>
        <CardDescription id="sus-desc">
          10 frases sobre o app. Para cada uma, diga o quanto concorda. Leva uns 2 minutos. Responda pensando
          no seu uso, não no da criança.
        </CardDescription>
        <Choice
          legend="Quem responde"
          name="papel"
          value={papel}
          onChange={setPapel}
          options={[
            { value: 'responsavel', label: 'Responsável' },
            { value: 'professor', label: 'Professor(a)' },
            { value: 'outro', label: 'Outro' },
          ]}
        />
        <ol className="flex flex-col gap-4">
          {SUS_ITENS.map((item, i) => (
            <li key={i}>
              <fieldset>
                <legend className="mb-2 text-base font-bold">
                  {i + 1}. {item}
                </legend>
                <div className="grid grid-cols-5 gap-1">
                  {SUS_ESCALA.map((o) => (
                    <label
                      key={o.value}
                      className={cn(
                        'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-center text-xs leading-tight font-bold has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-azul sm:text-sm',
                        answers[i] === o.value
                          ? 'border-azul bg-azul-claro'
                          : 'border-tinta/20 bg-white text-tinta-suave',
                      )}
                    >
                      <input
                        type="radio"
                        name={`sus-${i}`}
                        className="sr-only"
                        checked={answers[i] === o.value}
                        onChange={() => setAnswers((cur) => cur.map((v, j) => (j === i ? o.value : v)))}
                      />
                      <span className="text-base">{o.value}</span>
                      {o.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!completo}>
            Enviar respostas
          </Button>
          {!completo && <span className="text-sm text-tinta-suave">Responda as 10 frases.</span>}
        </div>
        {resultado !== null && (
          <p role="status" className="rounded-xl bg-verde-claro p-3 text-base" data-testid="sus-resultado">
            Obrigado! Pontuação desta resposta: <strong>{resultado}</strong> de 100 ({susLeitura(resultado)}).
          </p>
        )}
        <div className="border-t-2 border-tinta/10 pt-3 text-base">
          {respostas.length ? (
            <>
              {respostas.length} resposta(s) neste aparelho · média <strong>{media!.toFixed(1)}</strong> (
              {susLeitura(media!)}).{' '}
              <Button variant="link" onClick={() => baixar('sus.csv', buildSusCsv(respostas))}>
                Baixar sus.csv
              </Button>
            </>
          ) : (
            'Nenhuma resposta ainda neste aparelho.'
          )}
        </div>
      </form>
    </Card>
  );
}
