# 🤖 WhatsApp Flow Designer

Ferramenta visual para criar fluxos de chatbot WhatsApp com IA.
Descreve o negócio → IA gera o fluxo → edita visualmente → exporta código Node.js pronto.

---

## O problema que resolve

Criar um chatbot WhatsApp do zero é difícil porque você precisa pensar em todos os estados possíveis da conversa antes de escrever uma linha de código. A maioria dos devs começa a codar sem ter o fluxo claro e refatora várias vezes.

Este tool resolve isso: você descreve o negócio em linguagem natural, a IA gera o fluxo completo, você ajusta visualmente e exporta o código pronto para usar com Evolution API.

---

## Funcionalidades

**Gerador com IA** — descreve o negócio, Claude gera o fluxo completo com estados, mensagens e opções. Suporta melhoria incremental ("adiciona opção de pagamento online").

**Editor visual** — diagrama interativo com React Flow. Arrasta nós, conecta estados, edita mensagens no painel lateral. 5 tipos de nó: Início, Menu, Mensagem, Coletar dado, Fim.

**Simulador de conversa** — interface idêntica ao WhatsApp para testar sem precisar de número real. Mostra o estado atual em tempo real.

**Exportador de código** — gera código Node.js compatível com Evolution API com o motor de conversação completo incluído.

---

## Rodando localmente

```bash
npm install
npm run dev
# → http://localhost:5173
```

Clique no ícone 🔑 no app e configure sua API key do Anthropic.
Obtenha em: https://console.anthropic.com

---

## Deploy no Netlify

1. Push no GitHub
2. netlify.com → New site → GitHub
3. Build command: `npm run build` | Publish: `dist`
4. Deploy — sem variáveis de ambiente necessárias

---

## Stack

React 18 + Vite · @xyflow/react · Anthropic Claude API · Netlify

---

## Tipos de nós

| Nó | Descrição |
|---|---|
| 🚀 Início | Ponto de entrada da conversa |
| 📋 Menu | Exibe opções numeradas |
| 💬 Mensagem | Envia texto e avança automaticamente |
| ✏️ Coletar | Aguarda input e salva no contexto |
| 🏁 Fim | Encerra a conversa |

MIT License
