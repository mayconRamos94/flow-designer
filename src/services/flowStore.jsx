import { useState, useCallback, createContext, useContext } from 'react';

const FlowContext = createContext(null);

// Fluxo de exemplo para demo sem API key
const DEMO_FLOW = {
  name: 'Pizzaria Bella Napoli 🍕',
  description: 'Bot de pedidos para pizzaria',
  nodes: [
    { id: 'start', type: 'start', label: 'Início', message: 'Olá! 👋 Seja bem-vindo à *Pizzaria Bella Napoli*! 🍕\n\nSou o Luigi, seu assistente virtual. Como posso te ajudar hoje?', position: { x: 300, y: 50 } },
    { id: 'menu_principal', type: 'menu', label: 'Menu Principal', message: '🍕 *O que você deseja?*\n\n1️⃣ Ver cardápio\n2️⃣ Fazer pedido\n3️⃣ Acompanhar pedido\n4️⃣ Promoções do dia\n5️⃣ Falar com atendente\n\n_Digite o número da opção_', options: [{ id: 'o1', label: 'Ver cardápio', nextId: 'cardapio' }, { id: 'o2', label: 'Fazer pedido', nextId: 'pedido_tamanho' }, { id: 'o3', label: 'Acompanhar pedido', nextId: 'rastrear' }, { id: 'o4', label: 'Promoções', nextId: 'promocoes' }, { id: 'o5', label: 'Atendente', nextId: 'atendente' }], position: { x: 300, y: 230 } },
    { id: 'cardapio', type: 'message', label: 'Cardápio', message: '📋 *Nosso Cardápio:*\n\n🍕 *Tradicionais* — R$ 45,90 (P) · R$ 59,90 (M) · R$ 74,90 (G)\nMargherita, Calabresa, Portuguesa...\n\n🍕 *Especiais* — R$ 55,90 (P) · R$ 72,90 (M) · R$ 89,90 (G)\nQuatro Queijos, Frango c/ Catupiry...\n\n🍕 *Doces* — R$ 49,90 (P) · R$ 64,90 (G)\nChocolate, Romeu e Julieta...\n\n_Para fazer um pedido, volte ao menu e escolha a opção 2!_', nextId: 'menu_principal', position: { x: -100, y: 430 } },
    { id: 'pedido_tamanho', type: 'menu', label: 'Tamanho', message: '📏 *Qual tamanho você deseja?*\n\n1️⃣ Pequena (4 fatias) — R$ 45,90\n2️⃣ Média (6 fatias) — R$ 59,90\n3️⃣ Grande (8 fatias) — R$ 74,90\n\n_Digite o número_', options: [{ id: 'tp', label: 'Pequena', nextId: 'pedido_sabor' }, { id: 'tm', label: 'Média', nextId: 'pedido_sabor' }, { id: 'tg', label: 'Grande', nextId: 'pedido_sabor' }], position: { x: 300, y: 430 } },
    { id: 'pedido_sabor', type: 'input', label: 'Sabor', message: '🍕 *Qual sabor você quer?*\n\nDigite o nome do sabor (ex: Margherita, Calabresa, Frango c/ Catupiry):', inputKey: 'sabor', nextId: 'pedido_endereco', position: { x: 300, y: 620 } },
    { id: 'pedido_endereco', type: 'input', label: 'Endereço', message: '📍 *Qual é o seu endereço completo para entrega?*\n\n(Rua, número, bairro)', inputKey: 'endereco', nextId: 'pedido_confirmacao', position: { x: 300, y: 810 } },
    { id: 'pedido_confirmacao', type: 'message', label: 'Confirmação', message: '✅ *Pedido recebido!*\n\nSeu pedido foi enviado para a cozinha 👨‍🍳\nTempo estimado: *40-50 minutos*\n\nVocê receberá uma mensagem quando o entregador sair! 🛵', nextId: 'fim', position: { x: 300, y: 1000 } },
    { id: 'rastrear', type: 'input', label: 'Rastrear Pedido', message: '🔍 *Qual é o número do seu pedido?*\n\n(Você recebeu no momento da confirmação)', inputKey: 'num_pedido', nextId: 'status_pedido', position: { x: 700, y: 430 } },
    { id: 'status_pedido', type: 'message', label: 'Status', message: '📦 *Status do seu pedido:*\n\n🟢 Em produção — sua pizza está sendo preparada com muito carinho!\n\n⏱️ Previsão de entrega: *35 minutos*', nextId: 'menu_principal', position: { x: 700, y: 620 } },
    { id: 'promocoes', type: 'message', label: 'Promoções', message: '🔥 *Promoções de hoje:*\n\n⚡ *Happy Hour* (18h-20h)\nPague 1 pizza grande, leve 2!\n\n🍕 *Combo Família*\n2 pizzas médias + refrigerante 2L por R$ 99,90\n\n_Válido somente hoje!_ 🎉', nextId: 'menu_principal', position: { x: 1100, y: 430 } },
    { id: 'atendente', type: 'end', label: 'Atendente', message: '👨‍💼 *Transferindo para atendimento humano...*\n\nUm de nossos atendentes irá te responder em breve!\n\nHorário: Seg-Dom, 11h às 23h 🕐', position: { x: 700, y: 230 } },
    { id: 'fim', type: 'end', label: 'Fim', message: '🍕 Obrigado pela preferência! \n\nQualquer dúvida, é só chamar. Bom apetite! 😋', position: { x: 300, y: 1180 } },
  ],
  edges: [
    { id: 'e1', source: 'start', target: 'menu_principal' },
    { id: 'e2', source: 'menu_principal', target: 'cardapio', label: '1' },
    { id: 'e3', source: 'menu_principal', target: 'pedido_tamanho', label: '2' },
    { id: 'e4', source: 'menu_principal', target: 'rastrear', label: '3' },
    { id: 'e5', source: 'menu_principal', target: 'promocoes', label: '4' },
    { id: 'e6', source: 'menu_principal', target: 'atendente', label: '5' },
    { id: 'e7', source: 'cardapio', target: 'menu_principal' },
    { id: 'e8', source: 'pedido_tamanho', target: 'pedido_sabor' },
    { id: 'e9', source: 'pedido_sabor', target: 'pedido_endereco' },
    { id: 'e10', source: 'pedido_endereco', target: 'pedido_confirmacao' },
    { id: 'e11', source: 'pedido_confirmacao', target: 'fim' },
    { id: 'e12', source: 'rastrear', target: 'status_pedido' },
    { id: 'e13', source: 'status_pedido', target: 'menu_principal' },
    { id: 'e14', source: 'promocoes', target: 'menu_principal' },
  ],
};

export function FlowProvider({ children }) {
  const [flow, setFlow] = useState(DEMO_FLOW);
  const [selectedNode, setSelectedNode] = useState(null);
  const [apiKey, setApiKey] = useState(localStorage.getItem('anthropic_key') || '');
  const [generating, setGenerating] = useState(false);

  const saveApiKey = useCallback((key) => {
    setApiKey(key);
    localStorage.setItem('anthropic_key', key);
  }, []);

  const updateNode = useCallback((id, updates) => {
    setFlow(f => ({
      ...f,
      nodes: f.nodes.map(n => n.id === id ? { ...n, ...updates } : n),
    }));
  }, []);

  const updateNodePosition = useCallback((id, position) => {
    setFlow(f => ({
      ...f,
      nodes: f.nodes.map(n => n.id === id ? { ...n, position } : n),
    }));
  }, []);

  const deleteNode = useCallback((id) => {
    setFlow(f => ({
      ...f,
      nodes: f.nodes.filter(n => n.id !== id),
      edges: f.edges.filter(e => e.source !== id && e.target !== id),
    }));
    setSelectedNode(null);
  }, []);

  const addNode = useCallback((type = 'message') => {
    const id = `node_${Date.now()}`;
    const newNode = {
      id,
      type,
      label: type === 'menu' ? 'Novo Menu' : type === 'input' ? 'Coletar Dado' : 'Nova Mensagem',
      message: 'Digite a mensagem aqui...',
      position: { x: 300, y: 300 },
      ...(type === 'menu' ? { options: [{ id: 'opt1', label: 'Opção 1', nextId: '' }] } : {}),
      ...(type === 'input' ? { inputKey: 'valor', nextId: '' } : {}),
      ...(type === 'message' ? { nextId: '' } : {}),
    };
    setFlow(f => ({ ...f, nodes: [...f.nodes, newNode] }));
    setSelectedNode(id);
  }, []);

  return (
    <FlowContext.Provider value={{
      flow, setFlow, selectedNode, setSelectedNode,
      apiKey, saveApiKey, generating, setGenerating,
      updateNode, updateNodePosition, deleteNode, addNode,
      demoFlow: DEMO_FLOW,
    }}>
      {children}
    </FlowContext.Provider>
  );
}

export const useFlow = () => useContext(FlowContext);
