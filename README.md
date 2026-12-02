# Simulado Salesforce Administrator e MuleSoft MCPA

Site estático (HTML, CSS e JavaScript puro, sem build) com dois simulados no formato dos exames reais:

| Simulado | Questões | Tempo | Nota para passar |
|---|---|---|---|
| Salesforce Administrator | 65 pontuadas + 5 não pontuadas | 105 min | 65% |
| MuleSoft Platform Architect (MCPA) | 60 pontuadas + 5 não pontuadas | 120 min | 70% |

As questões estão em inglês. Cada uma tem o botão **Traduzir para português**. Não são questões oficiais.

## Estrutura

```
index.html
css/styles.css
js/auth.js              login, cadastro e recuperação de senha
js/app.js               prova, cronômetro, relatório e histórico
js/questions-admin.js   banco de questões do Administrator
js/questions-mcpa.js    banco de questões do MCPA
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
3. *Deploy*.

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
- Para proteção real na Vercel, ative *Password Protection* (plano Pro) ou use um serviço de autenticação.
- Senhas redefinidas e o histórico de tentativas ficam só no navegador onde foram feitos.

## Atualizar as questões

Cada linha dos bancos é `[tópico, [EN, PT] pergunta, [EN, PT] correta, [EN, PT] errada, ...]`. A primeira opção é sempre a correta, e a ordem é embaralhada na prova.
