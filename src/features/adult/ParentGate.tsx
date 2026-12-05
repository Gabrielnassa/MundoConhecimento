import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/adult/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/adult/ui/card';
import { Input, Label } from '@/components/adult/ui/field';
import { HoldButton } from '@/components/child/HoldButton';
import { useApp } from '@/store/appStore';

function novaConta() {
  const a = 5 + Math.floor(Math.random() * 5);
  const b = 4 + Math.floor(Math.random() * 6);
  return { a, b };
}

/**
 * Portão parental: segurar um botão por 3 s + uma conta fácil para adulto.
 * Evita que a criança entre sem querer nas configurações.
 */
export function ParentGate() {
  const [step, setStep] = useState<'segurar' | 'conta'>('segurar');
  const [conta, setConta] = useState(novaConta);
  const [resposta, setResposta] = useState('');
  const [aviso, setAviso] = useState('');

  const conferir = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(resposta) === conta.a + conta.b) {
      useApp.getState().unlockAdult();
    } else {
      setAviso('Não foi dessa vez. Tente esta outra conta.');
      setConta(novaConta());
      setResposta('');
    }
  };

  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-6 p-6">
      <Card className="flex flex-col items-center gap-5 text-center">
        <CardTitle>Área do adulto</CardTitle>
        {step === 'segurar' ? (
          <>
            <CardDescription>Segure o botão abaixo por 3 segundos.</CardDescription>
            <HoldButton
              holdMs={3000}
              label="Segure por 3 segundos"
              onConfirm={() => setStep('conta')}
              className="h-24 w-24"
            >
              🔒
            </HoldButton>
          </>
        ) : (
          <form onSubmit={conferir} className="flex w-full flex-col gap-3 text-left">
            <Label htmlFor="conta">
              Quanto é {conta.a} + {conta.b}?
            </Label>
            <Input
              id="conta"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={resposta}
              onChange={(e) => setResposta(e.target.value.replace(/\D/g, ''))}
            />
            {aviso && (
              <p role="status" className="text-base text-tinta-suave">
                {aviso}
              </p>
            )}
            <Button type="submit" size="lg">
              Entrar
            </Button>
          </form>
        )}
      </Card>
      <Link to="/" className="text-center text-base font-bold text-azul underline">
        Voltar para as crianças
      </Link>
    </main>
  );
}
