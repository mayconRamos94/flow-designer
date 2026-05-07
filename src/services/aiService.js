// Chama a API do Claude/Anthropic direto do frontend
// Em produção, isso deveria passar por um backend para não expor a chave

const SYSTEM_PROMPT = `Você é um especialista em design de chatbots para WhatsApp.
Dado uma descrição de negócio, você gera um fluxo de conversação completo e bem estruturado.

Retorne APENAS um JSON válido com esta estrutura exata, sem markdown, sem explicações:

{
  "name": "Nome do bot",
  "description": "Descrição breve",
  "nodes": [
    {
      "id": "start",
      "type": "start",
      "label": "Início",
      "message": "Mensagem de boas-vindas do bot",
      "position": { "x": 100, "y": 100 }
    },
    {
      "id": "menu_principal",
      "type": "menu",
      "label": "Menu Principal",
      "message": "Texto do menu com as opções numeradas",
      "options": [
        { "id": "opt1", "label": "Opção 1", "nextId": "estado_destino_1" },
        { "id": "opt2", "label": "Opção 2", "nextId": "estado_destino_2" }
      ],
      "position": { "x": 100, "y": 280 }
    },
    {
      "id": "resposta_simples",
      "type": "message",
      "label": "Resposta",
      "message": "Texto da resposta",
      "nextId": "menu_principal",
      "position": { "x": 400, "y": 280 }
    },
    {
      "id": "coleta_nome",
      "type": "input",
      "label": "Coletar Nome",
      "message": "Pergunta para coletar dado do usuário",
      "inputKey": "nome",
      "nextId": "proximo_estado",
      "position": { "x": 100, "y": 450 }
    },
    {
      "id": "fim",
      "type": "end",
      "label": "Encerrar",
      "message": "Mensagem de encerramento",
      "position": { "x": 100, "y": 600 }
    }
  ],
  "edges": [
    { "id": "e1", "source": "start", "target": "menu_principal" },
    { "id": "e2", "source": "menu_principal", "target": "resposta_simples", "label": "1" }
  ]
}

TIPOS DE NÓS:
- "start": nó inicial, único por fluxo
- "menu": mostra opções numeradas, tem campo "options"
- "message": mensagem simples, tem campo "nextId"
- "input": coleta dado do usuário, tem campos "inputKey" e "nextId"
- "end": encerra a conversa

REGRAS:
- Crie um fluxo completo e realista para o negócio descrito
- Mínimo 8 nós, máximo 20
- Posicione os nós em layout de cima para baixo, espaçamento de 180px entre linhas
- Ramificações ficam lado a lado com espaçamento de 300px
- Sempre inclua: boas-vindas, menu principal, opções relevantes ao negócio, encerramento
- Use emojis nas mensagens para deixar mais natural
- As mensagens devem parecer escritas por um humano, não por uma máquina
- Inclua sempre opção de "Falar com atendente" nos menus principais`;

export async function generateFlow(description, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Crie um fluxo de chatbot WhatsApp completo para este negócio:\n\n${description}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Erro na API');
  }

  const data = await response.json();
  const text = data.content[0]?.text || '';

  // Remove markdown se houver
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    throw new Error('A IA retornou um formato inválido. Tente novamente.');
  }
}

export async function improveFlow(flow, feedback, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Aqui está o fluxo atual:\n${JSON.stringify(flow, null, 2)}\n\nMelhore o fluxo com base neste feedback:\n${feedback}\n\nRetorne o fluxo completo atualizado em JSON.`,
        },
      ],
    }),
  });

  if (!response.ok) throw new Error('Erro ao melhorar o fluxo');
  const data = await response.json();
  const text = data.content[0]?.text || '';
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
}

export function generateCode(flow) {
  const nodes = flow.nodes || [];
  const statesCode = nodes.map(node => {
    if (node.type === 'menu') {
      const options = (node.options || []).map((opt, i) =>
        `      { id: '${i + 1}', label: '${opt.label}', nextId: '${opt.nextId}' }`
      ).join(',\n');
      return `  ${node.id}: {
    type: 'menu',
    message: \`${node.message}\`,
    options: [
${options}
    ],
  }`;
    }
    if (node.type === 'input') {
      return `  ${node.id}: {
    type: 'input',
    message: \`${node.message}\`,
    inputKey: '${node.inputKey || 'value'}',
    nextId: '${node.nextId || 'menu_principal'}',
  }`;
    }
    if (node.type === 'end') {
      return `  ${node.id}: {
    type: 'end',
    message: \`${node.message}\`,
  }`;
    }
    return `  ${node.id}: {
    type: 'message',
    message: \`${node.message}\`,
    nextId: '${node.nextId || 'menu_principal'}',
  }`;
  }).join(',\n\n');

  return `// Gerado pelo WhatsApp Flow Designer
// Compatível com Evolution API + Node.js

const FLOW = {
${statesCode}
};

// Motor de conversação
async function handleMessage(phone, text, getState, setState, sendMessage) {
  let state = await getState(phone) || { nodeId: 'start', context: {} };
  
  // Reset global
  if (['menu', 'início', 'voltar', 'oi', 'olá'].includes(text.toLowerCase())) {
    state = { nodeId: 'start', context: {} };
  }

  const node = FLOW[state.nodeId];
  if (!node) {
    await setState(phone, { nodeId: 'start', context: {} });
    return handleMessage(phone, text, getState, setState, sendMessage);
  }

  if (node.type === 'menu') {
    const choice = parseInt(text);
    const option = node.options?.[choice - 1];
    if (option) {
      await setState(phone, { ...state, nodeId: option.nextId });
      return handleMessage(phone, '__auto__', getState, setState, sendMessage);
    }
    await sendMessage(phone, '❓ Opção inválida. ' + node.message);
    return;
  }

  if (node.type === 'input') {
    if (text !== '__auto__') {
      state.context[node.inputKey] = text;
      await setState(phone, { ...state, nodeId: node.nextId });
      return handleMessage(phone, '__auto__', getState, setState, sendMessage);
    }
    await sendMessage(phone, node.message);
    return;
  }

  if (node.type === 'end') {
    await sendMessage(phone, node.message);
    await setState(phone, { nodeId: 'start', context: {} });
    return;
  }

  // message / start
  await sendMessage(phone, node.message);
  if (node.nextId) {
    await setState(phone, { ...state, nodeId: node.nextId });
    if (FLOW[node.nextId]?.type !== 'input') {
      await handleMessage(phone, '__auto__', getState, setState, sendMessage);
    }
  }
}

module.exports = { FLOW, handleMessage };`;
}
