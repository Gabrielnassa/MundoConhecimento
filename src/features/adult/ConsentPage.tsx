import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/adult/ui/button';
import { Card, CardTitle } from '@/components/adult/ui/card';
import { repo } from '@/data/repo';
import { CONSENT_SECTIONS, CONSENT_VERSION } from './consentText';

/** Termo de consentimento com aceite explícito do responsável. */
export function ConsentPage({ guardianId }: { guardianId: string }) {
  const qc = useQueryClient();
  const [aceito, setAceito] = useState(false);
  const [pesquisa, setPesquisa] = useState(false);

  const salvar = async () => {
    await repo.addConsent({ guardianId, version: CONSENT_VERSION, research: pesquisa });
    await qc.invalidateQueries({ queryKey: ['consent'] });
  };

  return (
    <main className="mx-auto max-w-2xl p-5">
      <Card className="flex flex-col gap-5">
        <CardTitle>Antes de começar: combinado sobre os dados</CardTitle>
        {CONSENT_SECTIONS.map((s) => (
          <section key={s.title}>
            <h3 className="text-lg font-extrabold">{s.title}</h3>
            <p className="text-base leading-relaxed">{s.body}</p>
          </section>
        ))}
        <label className="flex items-start gap-3 rounded-xl border-2 border-tinta/20 p-3 text-base font-bold">
          <input
            type="checkbox"
            className="mt-1 h-6 w-6"
            checked={aceito}
            onChange={(e) => setAceito(e.target.checked)}
          />
          Sou o responsável (ou o professor autorizado pelo responsável) e aceito este combinado.
        </label>
        <label className="flex items-start gap-3 rounded-xl border-2 border-tinta/20 p-3 text-base">
          <input
            type="checkbox"
            className="mt-1 h-6 w-6"
            checked={pesquisa}
            onChange={(e) => setPesquisa(e.target.checked)}
          />
          (Opcional) Deixo os dados de uso, sem o apelido, entrarem na pesquisa do TCC.
        </label>
        <Button size="lg" disabled={!aceito} onClick={() => void salvar()}>
          Aceito e quero continuar
        </Button>
        <p className="text-sm text-tinta-suave">Versão do termo: {CONSENT_VERSION}</p>
      </Card>
    </main>
  );
}
