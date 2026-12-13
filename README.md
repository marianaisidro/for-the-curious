# For the Curious

**Fun facts and honest answers for people who never stopped asking why.**

MVP criado no curso **Vibe Coding**. Transforma a curiosidade do dia a dia e os pequenos momentos livres em momentos curtos de aprendizagem: alguns factos escolhidos para ti todos os dias, e respostas a qualquer pergunta que se leem em cerca de um minuto.

🔗 **App publicada:** https://forthecurious.netlify.app

---

## O problema

Há informação a mais e pouco tempo. Para quem é curioso, encontrar algo interessante e fiável exige pesquisa e esforço, e o que aparece raramente tem a ver com os seus interesses. Os minutos livres acabam gastos em scroll passivo em vez de servirem para aprender alguma coisa.

## Para quem é

Pessoas naturalmente curiosas (arte, história, ciência, natureza, tecnologia…) que querem aproveitar poucos minutos livres para aprender algo novo, sem se perderem em informação.

> O problema e o público são hipóteses de produto, ainda por validar com research.

## A solução

Uma app que entrega curiosidade em doses pequenas e escolhidas para ti:

| Página | O que faz |
| --- | --- |
| **Landing** | Apresenta a app com conversas de exemplo que se escrevem sozinhas, sobre um vídeo de fundo. |
| **Sign up + onboarding** | Pede o nome e faz três perguntas rápidas: temas de interesse, estilo de leitura e quando lês. Na primeira visita há uma tour guiada. |
| **Home** | "Picked for you today": factos escolhidos para os teus interesses, sugestões de perguntas e uma caixa para perguntares o que quiseres. |
| **Explore** | Grelha de factos com filtros por categoria. No telemóvel, deslizas para a direita para guardar e para a esquerda para passar. |
| **Ask** | Resposta curta a qualquer pergunta, com título e categoria, e conversa de seguimento ("How does that work?"). |
| **Saved** | Os factos e perguntas que guardaste, para ler mais tarde. |

### Personalização

- Os temas que escolhes no onboarding dominam o feed.
- Outras categorias aparecem raramente (cerca de 1 cartão em 8) e vão crescendo com o teu interesse: guardar (+3), fazer uma pergunta (+2) e abrir um facto (+1) aumentam o peso de uma categoria, e "Not for me" (−3) diminui-o.
- A app lembra-se do que já te mostrou, para não repetir factos.

## IA, fiabilidade e transparência

- O texto é gerado pelo **Google Gemini**. As respostas mostram que foram geradas por IA ("AI-generated").
- As instruções dadas à IA pedem apenas factos bem estabelecidos, nada inventado, e que evite curiosidades populares já desmentidas.
- As respostas podem incluir **fontes** (Google Search grounding). Esta opção está desligada por defeito, porque gasta mais quota da API.
- As fotos dos cartões vêm do **Unsplash** e cada imagem credita o fotógrafo, como o Unsplash exige.

## Privacidade

- Nesta versão as contas são uma demonstração: o nome, os interesses, os favoritos e os gostos ficam **apenas no teu browser** (localStorage). Nada disto é enviado para um servidor ou base de dados.
- A app **não pede email nem password**.
- As chaves das APIs (Gemini e Unsplash) ficam só no servidor. Nunca chegam ao browser nem estão neste repositório.

## Limitações conhecidas

- **Quota gratuita do Gemini:** quando o limite acaba, a app mostra "Too many questions right now" até a quota renovar.
- **Feed** (factos guardados pelos teus amigos): ainda não existe, a página diz "Coming soon".
- **Scan** (fotografar um objeto e aprender sobre ele): ficou fora deste MVP.
- Os dados ficam num só browser e não passam para outro dispositivo.

## Próximos passos

1. Contas reais com email, cumprindo o RGPD, com os dados guardados na UE.
2. Ligar as fontes nas respostas.
3. Scan: descobrir curiosidades a partir de uma fotografia.
4. Validar o problema e o público com research e testes com utilizadores.

---

## Como correr localmente

Precisas de Node.js e de uma chave da API do Gemini (criada no Google AI Studio).

1. Instalar: `npm install`
2. Criar um ficheiro `.env.local` na raiz do projeto com `GEMINI_API_KEY=a-tua-chave`
3. Arrancar: `npm run dev` e abrir http://localhost:3000

Variáveis opcionais no `.env.local`:

| Variável | Para que serve |
| --- | --- |
| `UNSPLASH_ACCESS_KEY` | Fotos do Unsplash nos cartões. Sem ela, os cartões usam uma imagem por defeito. |
| `AI_OFF=1` | Usa textos de exemplo em vez do Gemini, sem gastar pedidos. |
| `GEMINI_SEARCH=1` | Adiciona fontes do Google Search às respostas. Gasta mais quota. |

## Como está feito

- **Next.js 16** (App Router), **React 19** e TypeScript. CSS simples num só ficheiro (`app/globals.css`).
- **Sem base de dados:** o estado do utilizador vive no localStorage do browser.
- **Rotas de servidor**, que guardam as chaves e falam com as APIs:
  - `app/api/discover`: factos, tópicos e sugestões personalizados (Gemini);
  - `app/api/ask`: respostas e conversa de seguimento (Gemini);
  - `app/api/photo/[q]`: procura uma foto no Unsplash, com cache.
- **Alojamento:** Netlify, com deploy automático a cada push para `main`.

```
app/          páginas (Home, Explore, Ask, Saved, login, signup, onboarding) e componentes
app/api/      rotas de servidor (Gemini e Unsplash)
lib/          conteúdos, categorias, utilizador e cliente do Gemini
public/       logótipo, imagens de fundo e vídeo da landing
```

## Créditos

- Projeto do curso Vibe Coding. Código construído com assistência de IA (Claude Code).
- Fotos dos cartões: fotógrafos do [Unsplash](https://unsplash.com), creditados em cada imagem.
