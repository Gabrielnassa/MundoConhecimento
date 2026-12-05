import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { getGuardianId } from '@/data/guardian';
import { repo } from '@/data/repo';
import { supabaseEnabled } from '@/data/supabase';
import { requestSync } from '@/store/syncStore';
import { CONSENT_SECTIONS, CONSENT_VERSION } from './consentText';

/** Privacidade: o termo em linguagem simples, a escolha da pesquisa e os direitos do responsável. */
export function PrivacyPage() {
  const qc = useQueryClient();
  const { data: consent } = useQuery({
    queryKey: ['consent'],
    queryFn: () => repo.currentConsent(CONSENT_VERSION),
  });

  const mudarPesquisa = async (research: boolean) => {
    await repo.addConsent({ guardianId: await getGuardianId(), version: CONSENT_VERSION, research });
    await qc.invalidateQueries({ queryKey: ['consent'] });
    requestSync();
  };

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 p-4 sm:p-6">
      <h1 className="text-2xl font-extrabold">Privacidade</h1>

      <Card className="flex flex-col gap-3">
        <CardTitle>Pesquisa do TCC</CardTitle>
        <CardDescription data-testid="estado-pesquisa">
          {consent?.research
            ? 'Você deixou os dados ANÔNIMOS (sem apelido) entrarem na pesquisa.'
            : 'Os dados destas crianças NÃO entram na pesquisa.'}
        </CardDescription>
        <div>
          <Button variant="secondary" onClick={() => void mudarPesquisa(!consent?.research)}>
            {consent?.research ? 'Não quero mais participar' : 'Quero participar (dados anônimos)'}
          </Button>
        </div>
        {consent && (
          <p className="text-sm text-tinta-suave">
            Termo versão {consent.version}, aceito em {new Date(consent.acceptedAt).toLocaleString('pt-BR')}.
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <CardTitle>Seus direitos, na prática</CardTitle>
        <ul className="list-disc space-y-2 pl-6 text-base">
          <li>
            <strong>Ver e corrigir:</strong> em{' '}
            <Link to="/adulto" className="text-azul underline">
              Crianças
            </Link>
            , toque em "Ver evolução" ou "Configurações".
          </li>
          <li>
            <strong>Levar os dados:</strong> em{' '}
            <Link to="/adulto/conta" className="text-azul underline">
              Conta e nuvem
            </Link>
            , "Baixar cópia".
          </li>
          <li>
            <strong>Apagar tudo:</strong> nas Configurações da criança, "Apagar todos os dados". Apaga neste
            aparelho
            {supabaseEnabled ? ' e na nuvem' : ''}.
          </li>
          <li>
            <strong>Sair da pesquisa:</strong> no botão acima, a qualquer hora.
          </li>
        </ul>
      </Card>

      <Card className="flex flex-col gap-4">
        <CardTitle>O termo, em palavras simples</CardTitle>
        {CONSENT_SECTIONS.map((s) => (
          <section key={s.title}>
            <h3 className="text-lg font-bold">{s.title}</h3>
            <p className="text-base">{s.body}</p>
          </section>
        ))}
      </Card>

      <Card className="flex flex-col gap-2">
        <CardTitle>O que o app NÃO faz</CardTitle>
        <ul className="list-disc space-y-1 pl-6 text-base">
          <li>Não mostra anúncios.</li>
          <li>Não usa rastreadores (Meta Pixel, Google Analytics, SDKs de propaganda).</li>
          <li>Não pede foto, nome completo, endereço, localização nem contatos da criança.</li>
          <li>Não carrega scripts nem fontes de outros sites.</li>
          <li>Não tem compras, chat nem contato com estranhos.</li>
        </ul>
      </Card>
    </main>
  );
}
