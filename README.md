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
| **Landing** | Apresenta a app com conversas de exemplo que se escrevem sozinhas, sobre um vídeo de fundo. No telemóvel, os temas vão rodando sozinhos. |
| **Sign up + onboarding** | Pede o nome e faz três perguntas rápidas: estilo de leitura, temas de interesse e quando lês. |
| **Home** | "Picked for you today": factos escolhidos para os teus interesses, sugestões de perguntas e uma caixa para perguntares o que quiseres. |
| **Explore** | Grelha de factos com filtros por categoria. No telemóvel, deslizas para a direita para guardar e para a esquerda para passar. |
| **Ask** | Resposta curta a qualquer pergunta, com título e categoria, e conversa de seguimento ("How does that work?"). |
| **Saved** | Os factos e perguntas que guardaste, para ler mais tarde. |

### Como usar a app

1. Abre https://forthecurious.netlify.app e carrega em **Get started**.
2. Escreve o teu nome e carrega em **Set up your preferences**.
3. Responde às três perguntas: como gostas dos factos, que temas te interessam e quando costumas ler.
4. Na **Home** vês os factos escolhidos para ti. Carrega em **How does that work?** para saber mais, ou escreve uma pergunta na caixa.
5. No **Explore** descobres mais factos. Guarda os que gostas (**Save**) ou passa à frente (**Not for me**). No telemóvel, desliza para a direita ou para a esquerda.
6. No menu da tua conta (canto superior direito), em **Saved facts**, encontras tudo o que guardaste.

### O que te aparece e porquê

- **Home:** de cada vez que a abres (e a cada 10 minutos, se ficares), recebes 3 factos, 4 tópicos para explorar e 3 sugestões de perguntas, todos novos.
- **Explore:** os factos chegam em grupos de 6. O grupo seguinte já está a ser preparado enquanto lês, para não teres de esperar.
- **Que temas:** os temas que escolhes no onboarding dominam. Outras categorias aparecem raramente (cerca de 1 cartão em 8 numa conta nova) e vão crescendo com o teu interesse: guardar (+3), fazer uma pergunta (+2) e abrir um facto (+1) aumentam o peso de uma categoria, e "Not for me" (−3) diminui-o.
- **Sem repetições:** a app lembra-se dos últimos 150 factos que te mostrou e pede à IA que não os repita. Se mesmo assim algum se repetir, é retirado antes de aparecer.
- **Factos pouco conhecidos:** a IA é instruída a preferir coisas surpreendentes e menos conhecidas, de épocas, lugares e escalas variadas, em vez das curiosidades mais famosas.

### Como é escrito para ti

A resposta à pergunta "How do you like your facts?" do onboarding muda a forma como a app escreve:

| Escolha | Respostas no chat | Factos na Home e no Explore |
| --- | --- | --- |
| **Quick & fun** | 40 a 80 palavras: frases curtas, palavras do dia a dia, tom leve, seguidas de 2 a 4 pontos. Títulos simples e sem jargão. | Curtos e fáceis de ler (até 80 caracteres). |
| **A little of both** | 90 a 160 palavras: um parágrafo de contexto e 3 a 5 pontos principais. | Até 110 caracteres. |
| **Leave nothing out!** | 220 a 380 palavras: como e porquê, com contexto, história e números bem estabelecidos, em vários parágrafos. | Cada facto inclui um detalhe preciso (um número, um nome, uma data) quando existe um bem estabelecido. |

- Em todos os estilos, a resposta começa pelo ponto mais surpreendente.
- Se pedires mais detalhe numa pergunta de seguimento, recebes sempre, seja qual for o estilo.
- Se a pergunta for vaga (uma só palavra, como "beer"), a app não responde logo: sugere 4 perguntas mais concretas para escolheres.
- A resposta a "quando costumas ler" fica guardada, mas ainda não muda nada nesta versão.

## IA, fiabilidade e transparência

- O texto é gerado pelo **Google Gemini**. Se o Gemini estiver sem quota ou em baixo, a app usa a **Groq** (modelo `openai/gpt-oss-120b`) como alternativa, com as mesmas instruções.
- As respostas mostram que foram geradas por IA ("AI-generated").
- As instruções dadas à IA pedem apenas factos bem estabelecidos, nada inventado, e que evite curiosidades populares já desmentidas.
- As respostas podem incluir **fontes** (Google Search grounding). Esta opção está desligada por defeito, porque gasta mais quota da API.
- As fotos dos cartões vêm do **Unsplash** e cada imagem credita o fotógrafo, como o Unsplash exige.

## Privacidade

- Nesta versão as contas são uma demonstração: o nome, os interesses, os favoritos e os gostos ficam **apenas no teu browser** (localStorage). Nada disto é enviado para um servidor ou base de dados.
- A app **não pede email nem password**.
- As chaves das APIs (Gemini, Groq e Unsplash) ficam só no servidor. Nunca chegam ao browser nem estão neste repositório.

## Limitações conhecidas

- **Quotas gratuitas:** quando o Gemini chega ao limite, a app passa para a Groq. Só se as duas estiverem sem quota é que mostra "Too many questions right now".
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
| `GROQ_API_KEY` | Alternativa quando o Gemini está sem quota ou em baixo. Sem ela, a app usa só o Gemini. |
| `UNSPLASH_ACCESS_KEY` | Fotos do Unsplash nos cartões. Sem ela, os cartões aparecem sem foto. |
| `AI_OFF=1` | Usa textos de exemplo em vez do Gemini, sem gastar pedidos. |
| `GEMINI_SEARCH=1` | Adiciona fontes do Google Search às respostas. Gasta mais quota. |

## Como está feito

- **Next.js 16** (App Router), **React 19** e TypeScript. CSS simples num só ficheiro (`app/globals.css`).
- **Sem base de dados:** o estado do utilizador vive no localStorage do browser.
- **Rotas de servidor**, que guardam as chaves e falam com as APIs:
  - `app/api/discover`: factos, tópicos e sugestões personalizados (Gemini, com a Groq como alternativa);
  - `app/api/ask`: respostas e conversa de seguimento (Gemini, com a Groq como alternativa);
  - `app/api/photo/[q]`: procura uma foto no Unsplash, com cache.
- **Alojamento:** Netlify, com deploy automático a cada push para `main`.

```
app/          páginas (Home, Explore, Ask, Saved, login, signup, onboarding) e componentes
app/api/      rotas de servidor (Gemini, Groq e Unsplash)
lib/          conteúdos, categorias, utilizador e clientes do Gemini e da Groq
public/       logótipo, imagens de fundo e vídeo da landing
```

## Créditos

- Projeto do curso Vibe Coding. Código construído com assistência de IA (Claude Code).
- Fotos dos cartões: fotógrafos do [Unsplash](https://unsplash.com), creditados em cada imagem.
