<!--
  @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
  @module Documentação do repositório (README)
  @author amaro-netto / Amaro Amarante da Silva Netto
  @company CTRL+3 · ctrl3.com.br (desenvolvedor da empresa)
  @contact contato@amaronetto.com.br
  @date 10/12/2026
  * Direitos patrimoniais: CTRL+3. Ficam resguardados os direitos morais do
  * autor original, sendo vedada a remoção deste aviso (Lei 9.609/1998).
-->
# GrafDev — Gráfico de Linguagens do GitHub

![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/SVG-Pr%C3%B3prio-FFB13B?style=for-the-badge&logo=svg&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?style=for-the-badge&logo=vercel&logoColor=white)
![GitHub API](https://img.shields.io/badge/GitHub-REST%20API-181717?style=for-the-badge&logo=github&logoColor=white)
![Upstash Redis](https://img.shields.io/badge/Upstash-Redis-00E9A3?style=for-the-badge&logo=upstash&logoColor=black)
![Status](https://img.shields.io/badge/Status-Em%20Produ%C3%A7%C3%A3o-brightgreen?style=for-the-badge)

<p>&nbsp;</p>

<div align="center">
  <img src="public/brand/ctrl3-icone.svg" alt="Logo CTRL+3" width="110">
  <h3>Três formas de mostrar o seu GitHub: gráfico de linguagens para o README, card de dev para o LinkedIn e monstrinhos que evoluem e batalham.</h3>

  <a href="https://grafdev.amaronetto.com.br/">
    <img src="https://grafdev.amaronetto.com.br/api/generate-chart?username=amaro-netto&theme=dark" alt="Linguagens mais usadas por amaro-netto no GitHub" width="460">
  </a>
</div>

<p>&nbsp;</p>

### **Índice**

1. [📝 Descrição do Projeto](#-descrição-do-projeto)
2. [⚙️ Arquitetura e Tecnologias](#️-arquitetura-e-tecnologias)
3. [📁 Estrutura do Projeto](#-estrutura-do-projeto)
4. [🔄 Fluxo de Funcionamento](#-fluxo-de-funcionamento)
5. [🚀 Funcionalidades](#-funcionalidades)
6. [📡 Integração com a API do GitHub](#-integração-com-a-api-do-github)
7. [💻 Como Executar o Projeto](#-como-executar-o-projeto)
8. [🌐 Domínio e Publicação](#-domínio-e-publicação)
9. [🔒 Segurança e LGPD](#-segurança-e-lgpd)
10. [🛠️ Solução de Problemas](#️-solução-de-problemas)
11. [🧭 Próximos Passos](#-próximos-passos)
12. [👥 Equipe do Projeto](#-equipe-do-projeto)
13. [✅ Conclusão](#-conclusão)
14. [📸 Prévia do Projeto](#-prévia-do-projeto)
15. [⚖️ Autoria e Direitos de Uso](#️-autoria-e-direitos-de-uso)

<p>&nbsp;</p>

## 📝 **Descrição do Projeto**

O **GrafDev** reúne **três áreas separadas**, cada uma com a sua página, todas a partir dos repositórios públicos de um perfil do GitHub:

| Área | Página | O que entrega |
| :--- | :--- | :--- |
| 📊 **Gráfico** | `/grafico` | Radar das linguagens mais usadas, para o README |
| 🃏 **Card** | `/card` e `/u/<usuario>` | Figurinha com nota, classe, raridade e atributos, para o LinkedIn |
| 🐣 **Monstrinhos** | `/monstrinhos`, `/time/<usuario>`, `/batalha/<a>/<b>` e `/ranking` | Time de criaturas que evoluem com o código, insígnias, batalhas e ranking |

A página inicial (`/`) é uma vitrine que leva a cada área. O **gráfico** transforma os repositórios num **gráfico de radar** com as linguagens mais usadas, medido em **bytes de código**, do mesmo jeito que o GitHub calcula. O resultado é uma imagem SVG que pode ser colada no `README.md` do perfil, com as demais linguagens listadas logo abaixo do radar.

A imagem é gerada na hora por uma função serverless na Vercel, que consulta a API do GitHub, soma as linguagens e desenha o SVG sem depender de serviços externos de gráficos. Como o código colado no README aponta para essa função, o gráfico acompanha os novos projetos sem nenhuma ação manual. A ideia nasceu dos "troféus" e "stats" dinâmicos de perfil, com foco só nas linguagens e num visual personalizável.

### **Principais Diferenciais**

* 🔄 **Atualização automática:** o README mostra dados de no máximo 1 hora atrás.
* 🎨 **Temas prontos:** `classic`, `light`, `dark` e `ctrl3`, além de cada cor ajustável em hexadecimal.
* 🖼️ **SVG próprio:** imagem nítida em qualquer tela, fundo transparente e sem dependências npm.
* 🙈 **Ocultar linguagens:** `hide=HTML,CSS` recalcula os percentuais sem elas.
* 🧯 **Erros legíveis:** quando algo falha, a própria imagem explica o motivo em vez de aparecer quebrada.
* 🧭 **Três áreas, um site:** gráfico, card e monstrinhos ficam separados, sem misturar informação.
* 🃏 **Card de dev:** figurinha com nota de 30 a 99, classe, raridade e 6 atributos, em SVG e PNG.
* 🐣 **Monstrinhos que evoluem:** cada linguagem vira uma criatura original que vai de Ovo a Lendário conforme o código.
* 🏅 **Insígnias:** Poliglota, Maratonista, Veterano, Open Source, Influente, Construtor e selos de Mestre por linguagem.
* ⚔️ **Batalhas e ranking:** os 3 primeiros monstrinhos de cada time lutam; o ranking da temporada é pelo poder do time.
* 💼 **Pronto pro LinkedIn:** `/u/<usuario>` e `/time/<usuario>` usam o card e o time como imagem de compartilhamento.
* 🔐 **Sem login:** só dados públicos, nenhum token pedido ao usuário.

<p>&nbsp;</p>

## ⚙️ **Arquitetura e Tecnologias**

```mermaid
graph LR
  subgraph Navegador
    P["Página do gerador<br/>public/index.html"]
    R[README no GitHub]
  end
  subgraph Vercel
    A1["/api/generate-chart<br/>SVG"]
    A2["/api/languages<br/>JSON"]
    L["lib/github.js<br/>cache 1h"]
    S["lib/radar-svg.js"]
    D["/u, /time, /batalha e /ranking<br/>páginas no servidor"]
    I["/api/inscricao<br/>opt-in pelo README"]
  end
  G[(API REST do GitHub)]
  K[(Upstash Redis<br/>ranking)]
  P -->|fetch| A2
  P -->|prévia img| A1
  R -->|img| A1
  A1 --> L
  A2 --> L
  A1 --> S
  L -->|repos + languages| G
  D --> L
  D --> K
  I -->|README do perfil| G
  I --> K
```

#### **Tecnologias Utilizadas**

| Camada | Tecnologia | Função |
| :--- | :--- | :--- |
| Backend | Node.js 24.x (funções serverless da Vercel) | Endpoints `/api/generate-chart` e `/api/languages` |
| Gráfico | SVG gerado em `lib/radar-svg.js` | Desenho do radar, rótulos, escala e "Outras" |
| Dados | API REST do GitHub | Lista de repositórios e bytes por linguagem |
| Frontend | HTML, CSS e JavaScript puro | Gerador, prévia ao vivo e cópia do código |
| Figurinha | `lib/card-score.js`, `lib/card-svg.js` | Nota, classe, raridade e desenho do card |
| PNG | `@resvg/resvg-js` + fontes em `fonts/` | Converte o SVG da figurinha em PNG |
| Ranking | Upstash Redis (integração da Vercel) | Temporadas mensais em sorted sets; o site funciona sem ele |
| Métricas | Vercel Web Analytics | Visitas, carregado só após consentimento |
| Testes | `node --test` | Validação, agregação e renderização |

<p>&nbsp;</p>

## 📁 **Estrutura do Projeto**

```bash
grafico_dev_linguagem/
├── api/
│   ├── card.js               # 🃏 Figurinha em SVG ou PNG (card, og, post)
│   ├── batalha.js            # ⚔️ Página /batalha/<a>/<b> e imagem da batalha
│   ├── generate-chart.js     # 🖼️ Rota que devolve o radar em SVG
│   ├── inscricao.js          # ✍️ Entrar e sair do ranking (POST, prova pelo README)
│   ├── languages.js          # 📊 Rota que devolve as linguagens em JSON
│   ├── ranking.js            # 🏆 Página /ranking (geral, elemento, linguagem, temporada)
│   ├── team.js               # 🐣 Time em SVG/PNG (README e LinkedIn) e monstrinho avulso
│   ├── time.js               # 🐣 Página /time/<usuario>: time, insígnias e batalha
│   └── u.js                  # 🃏 Página /u/<usuario>: só o card
├── fonts/                    # 🔤 Inter, Sora e JetBrains Mono (OFL) para o PNG
├── lib/
│   ├── badges.js             # 🏅 Insígnias e selos de mestre
│   ├── card-data.js          # 🧩 Junta perfil, linguagens, nota e foto
│   ├── card-score.js         # 🧮 Regras de nota, classe e raridade
│   ├── card-svg.js           # 🎨 Desenho da figurinha
│   ├── duel.js               # ⚔️ Regras da batalha (poder, elementos) e imagem
│   ├── chart-data.js         # 🧩 Lê os parâmetros e separa top N e "Outras"
│   ├── error-svg.js          # 🧯 Imagem SVG de erro
│   ├── github.js             # 🐙 Busca na API do GitHub, paginação e cache
│   ├── radar-svg.js          # 🎨 Renderizador do radar e temas
│   ├── linguagens.js         # 🎨 Cores e categorias das linguagens
│   ├── page-template.js      # 📄 HTML base das páginas do servidor (gerado)
│   ├── pagina.js             # 📄 Preenche o template (título, OG, scripts)
│   ├── monsters.js           # 🐣 Nomes, evolução e desenho procedural dos monstrinhos
│   ├── png.js                # 🖨️ Converte SVG em PNG com as fontes do projeto
│   ├── ranking.js            # 🏆 Temporadas, inscrição e consulta do ranking
│   ├── store.js              # 🗄️ Cliente REST do Upstash Redis (opcional)
│   ├── treinador.js          # 🧩 Junta perfil, time, poder e insígnias
│   └── validate.js           # ✅ Validação de usuário, cores e opções
├── public/
│   ├── assets/               # 💅 site.css, app.js (gerador), copiar.js, ranking.js e consent.js
│   ├── brand/                # 🏷️ Logos CTRL+3 e Amaro Netto e prévias das 3 áreas
│   ├── index.html            # 🏠 Vitrine com as 3 áreas
│   ├── grafico.html          # 📊 Gerador do gráfico
│   ├── card.html             # 🃏 Apresentação do card
│   ├── monstrinhos.html      # 🐣 Evolução, batalha, roda de elementos e galeria
│   ├── obrigado.html         # 🙏 Como colar no perfil
│   ├── privacidade.html      # 🔒 Política de privacidade
│   ├── termos.html           # 📜 Termos de uso
│   ├── 404.html              # 🧭 Página não encontrada
│   ├── robots.txt            # 🤖 Regras para buscadores e robôs de IA
│   ├── sitemap.xml           # 🗺️ Páginas públicas
│   └── og-image.png          # 🖼️ Imagem de compartilhamento
├── test/                     # 🧪 Testes com node --test (+ Redis falso em memória)
├── docs/img/                 # 📸 Capturas usadas neste README
├── vercel.json               # ⚙️ URLs limpas, headers e redirecionamento
├── AUTHORS.md                # ⚖️ Autoria
└── package.json              # 📦 Scripts e versão do Node
```

<p>&nbsp;</p>

## 🔄 **Fluxo de Funcionamento**

```mermaid
sequenceDiagram
  participant R as README / Página
  participant F as /api/generate-chart
  participant C as Cache (1h)
  participant G as API do GitHub
  R->>F: GET ?username=amaro-netto&theme=dark
  F->>F: Valida usuário, cores e opções
  F->>C: Já tenho as linguagens?
  alt Cache vazio ou vencido
    F->>G: /users/:user/repos (até 3 páginas)
    F->>G: /repos/:repo/languages (8 por vez)
    G-->>F: Bytes por linguagem
    F->>C: Guarda por 1 hora
  end
  F->>F: Oculta linguagens, separa top N e desenha o SVG
  F-->>R: image/svg+xml (cache da CDN por 1h)
```

### **Detalhamento**

1. **Validação:** o usuário precisa seguir a regra do GitHub (até 39 caracteres, letras, números e hífen). Cores inválidas voltam ao padrão do tema.
2. **Coleta:** lê até 300 repositórios do próprio usuário, ignora forks e repositórios vazios, a menos que `forks=true`.
3. **Agregação:** soma os bytes de cada linguagem e calcula os percentuais. Com `hide`, os percentuais são recalculados.
4. **Desenho:** o radar usa de 3 a 8 eixos, com escala em degraus redondos (10 em 10 até 50%, depois 20 em 20).
5. **Cache:** o resultado fica 1 hora em memória e 1 hora na CDN da Vercel, o que poupa o limite da API do GitHub.

<p>&nbsp;</p>

## 🚀 **Funcionalidades**

### **1. 🖼️ Imagem para o README**

* Radar em SVG com nome e percentual de cada linguagem.
* Linha "Outras: ..." com as demais linguagens, sempre atualizada.
* Fundo transparente ou sólido, título personalizado.

### **2. ⚙️ Parâmetros da URL**

| Parâmetro | Exemplo | Efeito |
| :--- | :--- | :--- |
| `username` | `amaro-netto` | Usuário do GitHub (obrigatório) |
| `theme` | `classic`, `light`, `dark`, `ctrl3` | Tema pronto |
| `lineColor`, `fillColor`, `pointColor`, `textColor`, `gridColor`, `angleLineColor` | `00d6c9` | Cores em hex, sobrescrevem o tema |
| `bg` | `transparent` ou `101820` | Fundo do cartão |
| `count` | `3` a `8` | Linguagens no radar (padrão `5`) |
| `others` | `false` | Esconde a linha "Outras" |
| `hide` | `HTML,CSS` | Oculta linguagens |
| `forks` | `true` | Inclui forks |
| `title` | `Minhas linguagens` | Título personalizado |

### **3. 🧰 Página do gerador (`/grafico`)**

* Formulário com validação e mensagens de erro em cada campo.
* Prévia ao vivo e código pronto em Markdown, HTML ou só a URL.
* Link para a página `/obrigado` com o passo a passo de como colar no perfil.

### **4. 🃏 Card de dev (`/card`)**

* `GET /api/card?username=amaro-netto` devolve o card 600×840 em SVG.
* `layout=og` (1200×630) e `layout=post` (1080×1350), com `format=png` para o LinkedIn e `download=1` para baixar.
* Página `/u/amaro-netto` só com o card: atributos explicados, botão de compartilhar no LinkedIn, texto pronto para o post e Markdown para o README. Os monstrinhos ficam na área própria.

| Atributo | O que mede | Peso na nota |
| :--- | :--- | :---: |
| `COD` Código | Volume de código em bytes (escala logarítmica) | 25% |
| `ATV` Atividade | Repositórios com push nos últimos 90 dias | 20% |
| `VAR` Variedade | Linguagens com pelo menos 1% do código | 15% |
| `POP` Popularidade | Estrelas recebidas + seguidores | 15% |
| `EXP` Experiência | Anos desde a criação da conta | 15% |
| `REP` Repositórios | Repositórios próprios com código | 10% |

**Raridade:** Bronze até 64 · Prata 65 a 77 · Ouro 78 a 87 · Lendária a partir de 88.

### **5. 🐣 Monstrinhos e insígnias**

* Cada linguagem tem um **elemento** (Pixel, Engrenagem, Cristal, Vento, Névoa, Metal, Estrela ou Código) e evolui pelos bytes de código:

| Estágio | Bytes na linguagem | Visual |
| :--- | :--- | :--- |
| Ovo | menos de 50 KB | Ovo com manchas na cor da linguagem (racha quando está perto de nascer) |
| Filhote | 50 KB | Corpo pequeno e redondo |
| Adulto | 500 KB | Corpo maior, braços e detalhe do elemento |
| Lendário | 5 MB | Aura, coroa e brilhos; dá o selo de **Mestre** |

* Os desenhos são **gerados por código** (`lib/monsters.js`) a partir da cor do Linguist e de uma semente do nome, então toda linguagem ganha um bicho único e sempre igual. 22 linguagens têm nomes próprios (ex.: Jotinha → Jotarraio → Jotávolt).
* `GET /api/team?username=amaro-netto` gera o time (até 6) em SVG para o README. `GET /api/team?lang=Rust&stage=3` gera um monstrinho avulso.
* A página `/time/<usuario>` mostra o time completo (os 3 primeiros são os lutadores), o poder do time, quanto falta para cada evolução, as insígnias e o formulário de batalha. A imagem 1200×630 do time (`/api/team?username=..&layout=og&format=png`) é a prévia no LinkedIn.

| Insígnia | Bronze | Prata | Ouro |
| :--- | :---: | :---: | :---: |
| Poliglota (linguagens com 1%+) | 5 | 8 | 12 |
| Maratonista (repos com push em 90 dias) | 3 | 8 | 15 |
| Veterano (anos de conta) | 3 | 6 | 10 |
| Open Source (estrelas) | 10 | 100 | 1000 |
| Influente (seguidores) | 20 | 200 | 2000 |
| Construtor (repositórios) | 15 | 40 | 100 |

### **6. ⚔️ Batalha de monstrinhos e 🏆 ranking**

* **Batalha de monstrinhos:** `/batalha/<voce>/<adversario>` coloca os 3 primeiros monstrinhos de cada time frente a frente (1º contra 1º, 2º contra 2º, 3º contra 3º). Ganha quem levar mais batalhas; no empate, vale o poder somado. Quem não tem um 2º ou 3º monstrinho perde aquela batalha por W.O.
* **Poder** = nível do monstrinho + bônus do estágio (Filhote +8, Adulto +16, Lendário +30). Vantagem de elemento dá **+25%**. Não tem sorteio: o mesmo par sempre dá o mesmo resultado, e para virar o jogo é preciso programar mais.
* **Roda de elementos** (cada um vence o seguinte): Pixel dissipa Névoa · Névoa enferruja Metal · Metal emperra Engrenagem · Engrenagem lapida Cristal · Cristal ofusca Estrela · Estrela guia Vento · Vento embaralha Código · Código renderiza Pixel.
* A imagem da batalha (1200×630) é a prévia do link no LinkedIn e pode ser baixada em PNG. A página narra cada batalha com o golpe do elemento. Batalha não grava nada.
* **Ranking:** `/ranking` mostra a temporada do mês (vira todo dia 1º, horário de Brasília) no geral (poder do time), por elemento (melhor monstrinho daquele elemento) e por linguagem (bytes de código). Dá para voltar às temporadas anteriores.
* **Só entra quem quer:** a pessoa cola o time de monstrinhos no README do perfil (`usuario/usuario`) e clica em **Entrar**. O servidor lê esse README pela API do GitHub para provar que a conta é dela, sem login. Para sair, tira o time do README e clica em **Sair do ranking**.
* Depois de entrar, a posição se atualiza sozinha sempre que o time é carregado, e aparece na página `/time/<usuario>`.
* Sem o Upstash configurado, a batalha funciona normalmente e a página do ranking mostra "abre em breve".

<p align="center"><img src="docs/img/duelo.png" alt="Batalha de monstrinhos entre dois times com placar 3 a 0" width="600"></p>

### **7. 📊 API em JSON**

* `GET /api/languages?username=amaro-netto` devolve `top`, `others`, `languages`, `repoCount` e `totalBytes`, com CORS liberado.

<p>&nbsp;</p>

## 📡 **Integração com a API do GitHub**

| Recurso | Interface | Uso no sistema |
| :--- | :--- | :--- |
| Repositórios do usuário | `GET /users/{user}/repos?type=owner&sort=pushed` | Lista até 300 repositórios |
| Linguagens do repositório | `GET /repos/{owner}/{repo}/languages` | Bytes de código por linguagem |
| Perfil do usuário | `GET /users/{user}` | Nome, foto, seguidores e data da conta (figurinha) |

### **Requisitos**

* Um **Personal Access Token** do GitHub, sem nenhuma permissão marcada (só leitura pública), na variável `GITHUB_PAT`. Sem ele, o limite é de 60 chamadas por hora; com ele, 5.000.

<p>&nbsp;</p>

## 💻 **Como Executar o Projeto**

### **Pré-requisitos**

* **Node.js 24** ou mais novo.
* **Vercel CLI** para rodar as funções localmente: `npm i -g vercel`.

### **Instalação**

```bash
# 1. Clone o repositório
git clone https://github.com/amaro-netto/grafico_dev_linguagem.git
cd grafico_dev_linguagem

# 2. Instale (não há dependências de produção, só gera o package-lock)
npm install

# 3. Rode os testes: devem aparecer "pass" em todos e "fail 0"
npm test

# 4. Crie o arquivo .env com o seu token (opcional, mas recomendado)
echo "GITHUB_PAT=seu_token_aqui" > .env

# 5. Suba o ambiente local da Vercel e abra http://localhost:3000
vercel dev
```

### **Comandos do Dia a Dia**

| Comando | O que faz |
| :--- | :--- |
| `npm test` | Roda os testes |
| `vercel dev` | Sobe página e funções em `localhost:3000` |
| `vercel` | Publica uma prévia |
| `vercel --prod` | Publica em produção |

### **Variáveis de Ambiente**

| Variável | Descrição | Obrigatória |
| :--- | :--- | :---: |
| `GITHUB_PAT` | Token do GitHub para subir o limite da API para 5.000 chamadas/hora | — (recomendada em produção) |
| `KV_REST_API_URL` e `KV_REST_API_TOKEN` | Criadas sozinhas pela integração **Upstash Redis** da Vercel; ligam o ranking. Também aceita `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` | — (sem elas o ranking fica desligado) |
| `SITE_URL` | Endereço público usado nos links da página `/u` (padrão `https://grafdev.amaronetto.com.br`) | — |

### **Portas**

| Porta | Serviço |
| :--- | :--- |
| `3000` | `vercel dev` (página e funções) |

<p>&nbsp;</p>

## 🌐 **Domínio e Publicação**

O endereço oficial é **https://grafdev.amaronetto.com.br**. Para configurar:

1. Na Vercel, abra o projeto, depois **Settings → Domains**, e adicione `grafdev.amaronetto.com.br`.
2. No DNS do domínio `amaronetto.com.br`, crie um registro **CNAME** `grafdev` apontando para `cname.vercel-dns.com`.
3. Espere a Vercel mostrar **Valid Configuration**. O certificado HTTPS é emitido sozinho.
4. O `vercel.json` redireciona (301) as páginas de `grafdev.vercel.app` para o domínio novo. As imagens em `/api/` continuam respondendo no endereço antigo, para não quebrar READMEs que já usam o link antigo.
5. Ative o **Analytics** em **Settings → Analytics**.
6. Para ligar o ranking: no projeto da Vercel, abra **Storage → Create Database → Upstash (Redis)**, escolha o plano gratuito e conecte ao projeto. As variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN` são criadas sozinhas; faça um novo deploy.

<p>&nbsp;</p>

## 🔒 **Segurança e LGPD**

| Aspecto | Implementação |
| :--- | :--- |
| Entrada do usuário | Usuário, cores, números e textos validados em `lib/validate.js` |
| Saída SVG | Todo texto é escapado, o que impede injeção de código na imagem |
| Token do GitHub | Só no servidor, via variável de ambiente; nunca vai ao navegador |
| Limite da API | Paginação limitada, 8 chamadas simultâneas e cache de 1 hora |
| Headers | `nosniff`, `HSTS`, `Referrer-Policy` e `Permissions-Policy` no `vercel.json` |
| Dados pessoais | Só dados públicos do GitHub; só quem entra no ranking tem dados gravados, e sair apaga tudo |
| Ranking | Opt-in provado pelo README do perfil, limite de 20 tentativas por IP por hora, temporadas expiram em ~13 meses |
| Cookies e métricas | Vercel Web Analytics (sem cookies) carregado só após o aceite no banner |
| Transparência | Páginas `/privacidade` e `/termos` com contato do responsável |

<p>&nbsp;</p>

## 🛠️ **Solução de Problemas**

| Sintoma | Causa provável | O que fazer |
| :--- | :--- | :--- |
| Imagem diz "Limite de requisições excedido" | Falta o `GITHUB_PAT` ou ele expirou | Crie um token novo e salve em **Settings → Environment Variables** |
| Imagem diz "Usuário não encontrado" | Usuário digitado errado | Confira o login em `github.com/<usuario>` |
| Linguagem nova não aparece | Cache de até 1 hora | Espere ou mude um parâmetro da URL para forçar nova consulta |
| Deploy falha por versão do Node | Projeto configurado com Node antigo | Em **Settings → General**, use Node.js 24.x |
| Ranking mostra "abre em breve" | Upstash não conectado | Faça o passo 6 de **Domínio e Publicação** e um novo deploy |
| "Coloque o seu time de monstrinhos no README" ao entrar | README do perfil sem o link do time, ou cache do GitHub | Confira o repositório `usuario/usuario` e tente de novo em 1 minuto |
| Gráfico antigo no README do GitHub | Cache do proxy de imagens do GitHub | Adicione `&v=2` ao fim da URL |

```bash
# Testar a API direto pelo terminal
curl -I "https://grafdev.amaronetto.com.br/api/generate-chart?username=amaro-netto"
curl -s "https://grafdev.amaronetto.com.br/api/languages?username=amaro-netto"
```

<p>&nbsp;</p>

## 🧭 **Próximos Passos**

- [x] **Fase 2:** monstrinhos originais por linguagem (SVG procedural) que evoluem em 4 estágios conforme os bytes.
- [x] **Fase 2:** insígnias por conquista e selos de mestre por linguagem.
- [ ] Arte desenhada à mão para os monstrinhos das 10 linguagens mais usadas.
- [ ] Premiação de fim de temporada (insígnia de Top 10 do mês na figurinha).
- [ ] Escolher a escalação (quais 3 monstrinhos entram na batalha).
- [ ] Desafio por link: batalha que o adversário aceita e compartilha de volta.
- [ ] Cores oficiais de cada linguagem (padrão Linguist) como opção de tema do radar.
- [ ] Opção de contar também repositórios de organizações.
- [ ] Versão em barras horizontais além do radar.
- [ ] Página de exemplos com combinações de temas.

<p>&nbsp;</p>

## 👥 **Equipe do Projeto**

<a href="https://github.com/amaro-netto" title="Amaro Netto">
  <img width="180" src="https://github.com/user-attachments/assets/b7a3a1bf-304a-4974-b75f-1d620ad6ecf1" alt="Amaro Netto Soluções"/>
</a>

<p>&nbsp;</p>

## ✅ **Conclusão**

O GrafDev nasceu para mostrar, de forma visual e sempre atualizada, em quais linguagens um desenvolvedor realmente escreve código. A primeira versão dependia de um serviço externo de gráficos e chamava a API do GitHub direto do navegador, o que esbarrava no limite de 60 chamadas por hora e deixava imagens quebradas no README.

A versão atual gera o SVG no próprio servidor, valida tudo o que chega pela URL, usa cache e mostra erros legíveis. Assim, quem cola o gráfico no perfil tem uma imagem leve, nítida e que se mantém em dia sozinha.

> [!IMPORTANT]
> Configure a variável `GITHUB_PAT` em produção. Sem ela, o limite de 60 chamadas por hora da API do GitHub se esgota com poucos usuários, e as imagens passam a mostrar o aviso de limite excedido.

<p>&nbsp;</p>

## 📸 **Prévia do Projeto**

| Início (3 áreas) | Gráfico | Card | Monstrinhos | Ranking |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/img/inicio.png" alt="Página inicial do GrafDev com as 3 áreas" width="300"> | <img src="docs/img/pagina-gerador.png" alt="Gerador do gráfico de linguagens" width="300"> | <img src="public/brand/figurinha-exemplo.png" alt="Exemplo de card de dev" width="180"> | <img src="docs/img/time.png" alt="Página do time de monstrinhos" width="300"> | <img src="docs/img/ranking.png" alt="Ranking de times da temporada" width="300"> |

<p>&nbsp;</p>

## ⚖️ **Autoria e Direitos de Uso**

Este sistema foi arquitetado e desenvolvido do zero, sob medida, para a **CTRL+3**.

- **Desenvolvimento e Arquitetura:** Amaro Amarante da Silva Netto / [amaro-netto](https://github.com/amaro-netto)
- **Empresa responsável:** CTRL+3 · [ctrl3.com.br](https://ctrl3.com.br) · contato@ctrl3.com.br · (21) 2941-0844
- **Contato do autor:** contato@amaronetto.com.br · [amaronetto.com.br](https://amaronetto.com.br)
- **Stack Tecnológica:** Node.js 24, funções serverless da Vercel, SVG, resvg (PNG), Upstash Redis (ranking), HTML, CSS e JavaScript.
- **Licenciamento:** O uso, modificação e exploração deste software são de direito exclusivo da CTRL+3. A autoria intelectual da arquitetura de software permanece com o desenvolvedor original, conforme a legislação brasileira de direitos autorais de software (Lei 9.609/1998).

---

<div align="center">
  <img src="public/brand/ctrl3-logo-negativo.svg" alt="CTRL+3" width="160"><br>
  <strong>© 2026 GrafDev</strong> - Desenvolvido por <em>Amaro Netto</em> · Um produto CTRL+3.
</div>
