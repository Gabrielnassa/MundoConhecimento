# Supabase (opcional)

Sem configuração nenhuma, o app funciona **100% local**: os dados ficam no
IndexedDB do aparelho, não há login e nenhuma requisição sai para a internet.

Com o Supabase ligado, a área do adulto ganha **login** (e-mail e senha ou link
no e-mail), os dados são **sincronizados** e o professor pode acompanhar as
crianças da turma em outro aparelho.

## Como ligar

1. Crie um projeto em supabase.com (região São Paulo, `sa-east-1`, de
   preferência — dados no Brasil).
2. No SQL Editor, rode `supabase/migrations/0001_schema.sql` e depois
   `0002_fala.sql` (tentativas de fala), cada um inteiro (ou `supabase db push`
   com a CLI).
3. Em _Authentication → URL Configuration_, coloque o endereço do app em
   _Site URL_ e em _Redirect URLs_ (`https://seu-endereco/adulto/conta`).
4. Copie `.env.example` para `.env.local` e preencha:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=chave-anon-publica
   ```
5. `npm run build` de novo.

A chave _anon_ é pública por natureza; quem protege os dados são as políticas
de **Row Level Security** do SQL.

## Quem vê o quê (RLS)

| Quem        | Crianças                                       | Brincadeiras    | Configurações   | Turmas         |
| ----------- | ---------------------------------------------- | --------------- | --------------- | -------------- |
| Responsável | as suas (tudo)                                 | das suas (tudo) | das suas (tudo) | —              |
| Professor   | só as que o responsável colocou na turma (ler) | ler e registrar | ler             | as suas (tudo) |
| Sem login   | nada                                           | nada            | nada            | nada           |

- O responsável coloca a criança na turma com o **código de 6 letras** do
  professor (Configurações da criança → Turma da escola). Isso chama a função
  `join_classroom`, que confere se quem chama é mesmo o responsável.
- O professor **não consegue** alterar nem apagar a criança.
- Apagar a criança apaga tudo dela em cascata.
- Tentativas de fala (`speech_trials`, migração 0002) seguem a mesma regra das
  brincadeiras: o responsável vê e apaga; o professor da turma lê e registra.
  Não há áudio na tabela: só o alvo, durações em ms e a nota do adulto.

As políticas são testadas num Postgres de verdade (PGlite) em
`supabase/tests/rls.test.ts` (`npm run test`).

## Sincronização

`src/data/sync.ts`:

1. Crianças, consentimentos e turmas criados antes do login passam a pertencer à conta.
2. Exclusões pendentes são repetidas na nuvem.
3. Envia tudo com `synced = 0` (em ordem de chave estrangeira) e marca como
   enviado só o que não mudou durante o envio.
4. Baixa da nuvem o que falta no aparelho. Alteração local ainda não enviada
   nunca é sobrescrita; para criança, configurações e progresso vence a mais
   recente (`updatedAt`).

Quando sincroniza: ao abrir o app, ao voltar a internet, a cada 5 minutos, no
fim de cada sessão e no botão "Sincronizar agora".
