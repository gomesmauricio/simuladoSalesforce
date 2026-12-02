# Simulado Salesforce Administrator e MuleSoft MCPA

Site estático (HTML, CSS e JavaScript puro, sem build) com dois simulados no formato dos exames reais:

| Simulado | Questões | Tempo | Nota para passar |
|---|---|---|---|
| Salesforce Administrator | 65 pontuadas + 5 não pontuadas | 105 min | 65% |
| MuleSoft Platform Architect (MCPA) | 60 pontuadas + 5 não pontuadas | 120 min | 70% |

As questões estão em inglês. Cada uma tem o botão **Traduzir para português**. Não são questões oficiais.

## Modos

- **Simulado** (padrão): prova completa no formato real, com a quantidade de questões e o tempo oficiais, tópicos pelos pesos do exame, sem dicas nem feedback. Cerca de 1 a cada 14 questões é "não pontuada" e só é identificada no relatório final.
- **Estudo**: você escolhe de 1 a 70 questões e um tópico de ênfase (cerca de metade das questões vem dele; se o tópico tiver poucas questões, a sobra é redistribuída). Há botão *Mostrar dica* antes de responder e, depois, a explicação de por que a resposta está certa ou errada (a resposta fica travada).

Em ambos os modos: botão **Traduzir para português** em cada questão, **Pausar** (o tempo pausado não conta) e relatório final por tópico, com histórico de tentativas.

## Estrutura

```
index.html
css/styles.css
js/auth.js              login, cadastro e recuperação de senha
js/app.js               prova, cronômetro, relatório e histórico
js/questions-admin.js   banco base do Administrator (+ questions-admin-2.js e -3.js)
js/questions-mcpa.js    banco base do MCPA (+ questions-mcpa-2.js)
tools/gerar-hash.js     gera os hashes para cadastrar um usuário
vercel.json             configuração da Vercel
.github/workflows/pages.yml   deploy no GitHub Pages
```

## Rodar localmente

Abra o `index.html` no navegador, ou sirva a pasta:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Deploy

**GitHub Pages**
1. Crie o repositório e envie os arquivos para a branch `main`.
2. Em *Settings → Pages*, escolha *Source: GitHub Actions*.
3. O workflow `pages.yml` publica a cada push.

**Vercel**
1. *Add New → Project* e importe o repositório.
2. Framework Preset: *Other*. Deixe build command e output directory vazios.
3. Antes do primeiro *Deploy*, em *Environment Variables*, crie `BASIC_AUTH` com `usuario:senha` (veja "Proteção por senha na Vercel" abaixo).
4. *Deploy*.

## Proteção por senha na Vercel

O arquivo `middleware.js` pede usuário e senha (HTTP Basic Auth) **no servidor, antes de entregar qualquer arquivo**, inclusive o banco de questões. As credenciais ficam só nas variáveis de ambiente da Vercel, fora do código e do repositório. Funciona no plano gratuito.

1. Na Vercel: *Project → Settings → Environment Variables*.
2. Nome: `BASIC_AUTH`. Valor: `usuario:senha`, ou vários acessos separados por vírgula: `ana:senha1,beto:senha2`. Não use vírgula nem dois-pontos dentro da senha.
3. Marque Production e Preview e faça um novo deploy (variáveis só valem em deploys feitos depois de criadas).
4. Ao abrir o site, o navegador mostra a janela de usuário e senha; só depois aparece a tela de login do simulado.

Se `BASIC_AUTH` não existir, o site responde 503 e não abre (de propósito, para nunca ficar público por esquecimento). Para trocar a senha, altere a variável e faça redeploy. No GitHub Pages este arquivo não tem efeito.

## Usuários

Os usuários ficam em `SEED`, no início de `js/auth.js`, só como hashes PBKDF2-SHA256. Para adicionar um:

```bash
node tools/gerar-hash.js "usuario-ou-email" "senha" "CODIGO-DE-RECUPERACAO"
```

Cole o bloco impresso dentro de `SEED`. O código de recuperação é usado em *Esqueci a senha*.

## Limites de segurança

O login roda no navegador. Quem abre o site tem acesso ao código e aos hashes, então ele só impede o acesso casual e não protege os dados de verdade.

- Use senhas longas e únicas, já que os hashes ficam públicos se o repositório for público.
- Prefira um repositório **privado**. O GitHub Pages em repositório privado exige plano pago; a Vercel aceita repositório privado no plano gratuito.
- Para proteção real na Vercel, use o `BASIC_AUTH` acima (grátis). A *Password Protection* nativa da Vercel é paga (Pro).
- Senhas redefinidas e o histórico de tentativas ficam só no navegador onde foram feitos.

## Atualizar as questões

Os arquivos `-2.js` apenas acrescentam questões ao banco base; crie outros no mesmo formato e carregue no `index.html`. Cada linha é `[tópico, [EN, PT] pergunta, [EN, PT] correta, [EN, PT] errada x3, [EN, PT] dica, [EN, PT] explicação]`. A primeira opção é sempre a correta, e a ordem é embaralhada na prova.
