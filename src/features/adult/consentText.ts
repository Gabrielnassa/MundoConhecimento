/** Versão do termo. Mudou o texto? Mude a versão: o adulto aceita de novo. */
export const CONSENT_VERSION = '2026-12-v2';

/** Termo em linguagem simples (LGPD art. 14 + ECA Digital). */
export const CONSENT_SECTIONS: { title: string; body: string }[] = [
  {
    title: 'O que é',
    body: 'Um app de brincadeiras para crianças aprenderem cores, letras, números e coisas do dia a dia. Foi feito para crianças com síndrome de Down, mas qualquer criança pode usar.',
  },
  {
    title: 'O que guardamos',
    body: 'Só o apelido, o desenho (avatar) e a faixa de idade da criança. Também guardamos como ela brinca: quais atividades fez, quanto tempo levou e se precisou de ajuda. Nos exercícios de fala, guardamos só a palavra treinada, quanto tempo o som durou e, se você marcar, como foi. Não pedimos nome completo, foto, endereço, localização nem contatos.',
  },
  {
    title: 'Microfone (opcional)',
    body: 'Nos exercícios de fala, você pode ligar o microfone. Ele só mede, aqui no aparelho, se houve som ou sopro e quanto tempo durou. A voz da criança NÃO é gravada, não é guardada e não é enviada para lugar nenhum. O app não usa a câmera. Sem microfone, tudo funciona com o botão "Eu fiz!".',
  },
  {
    title: 'Onde fica',
    body: 'Neste aparelho. Se você entrar com e-mail e senha, também fica guardado na nuvem (Supabase), protegido: só você e o professor que você autorizar conseguem ver.',
  },
  {
    title: 'Para que usamos',
    body: 'Para o app se adaptar à criança e para mostrar a evolução para você e para o professor. Nada é usado para propaganda.',
  },
  {
    title: 'Sem anúncios e sem rastreadores',
    body: 'O app não tem anúncios, não usa Facebook, Google Analytics nem nenhum rastreador, e não vende nem passa dados para ninguém.',
  },
  {
    title: 'Pesquisa (opcional)',
    body: 'Este app faz parte de um Trabalho de Conclusão de Curso (TCC). Se você deixar, os dados de uso entram na pesquisa SEM o apelido: a criança vira um código, como C-7F3K. Você pode dizer não e usar o app do mesmo jeito.',
  },
  {
    title: 'Seus direitos',
    body: 'Você pode ver, corrigir e apagar todos os dados da criança quando quiser, na área do adulto. Apagar a criança apaga tudo dela.',
  },
];
