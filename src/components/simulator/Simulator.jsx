import { useState, useEffect, useRef } from 'react';
import { useFlow } from '../../services/flowStore';
import { X, Send, RefreshCw } from 'lucide-react';

function simulateBot(flow, state, input) {
  const nodes = flow.nodes || [];
  const findNode = (id) => nodes.find(n => n.id === id);

  let currentNode = findNode(state.nodeId);
  if (!currentNode) currentNode = findNode('start') || nodes[0];

  const messages = [];
  let newState = { ...state };

  // Reset commands
  if (['menu', 'início', 'inicio', 'voltar', 'oi', 'olá', 'ola'].includes((input || '').toLowerCase().trim())) {
    const startNode = findNode('start') || nodes[0];
    if (startNode) {
      messages.push({ from: 'bot', text: startNode.message, nodeId: startNode.id });
      const nextId = startNode.nextId || flow.edges?.find(e => e.source === startNode.id)?.target;
      if (nextId) {
        const nextNode = findNode(nextId);
        if (nextNode) {
          messages.push({ from: 'bot', text: nextNode.message, nodeId: nextNode.id });
          newState.nodeId = nextNode.id;
        }
      } else {
        newState.nodeId = startNode.id;
      }
    }
    return { messages, state: newState };
  }

  if (!currentNode) return { messages: [{ from: 'bot', text: '🤖 Fluxo não configurado. Adicione nós ao diagrama.' }], state };

  if (currentNode.type === 'menu') {
    const choice = parseInt(input);
    const option = currentNode.options?.[choice - 1];
    if (option && option.nextId) {
      const nextNode = findNode(option.nextId);
      if (nextNode) {
        if (nextNode.type === 'end') {
          messages.push({ from: 'bot', text: nextNode.message, nodeId: nextNode.id });
          newState.nodeId = 'start';
          newState.context = {};
        } else {
          messages.push({ from: 'bot', text: nextNode.message, nodeId: nextNode.id });
          newState.nodeId = nextNode.id;
          // Auto-advance para o próximo se for menu
          if (nextNode.type === 'menu') {
            // já mostrou
          }
        }
      }
    } else {
      messages.push({ from: 'bot', text: `❓ Opção inválida. Por favor, escolha entre 1 e ${currentNode.options?.length || '?'}.\n\n${currentNode.message}` });
    }
  } else if (currentNode.type === 'input') {
    // Salva o input e avança
    newState.context = { ...newState.context, [currentNode.inputKey || 'value']: input };
    const nextId = currentNode.nextId || flow.edges?.find(e => e.source === currentNode.id)?.target;
    if (nextId) {
      const nextNode = findNode(nextId);
      if (nextNode) {
        messages.push({ from: 'bot', text: nextNode.message, nodeId: nextNode.id });
        newState.nodeId = nextNode.id;
      }
    }
  } else if (currentNode.type === 'message' || currentNode.type === 'start') {
    const nextId = currentNode.nextId || flow.edges?.find(e => e.source === currentNode.id)?.target;
    if (nextId) {
      const nextNode = findNode(nextId);
      if (nextNode) {
        messages.push({ from: 'bot', text: nextNode.message, nodeId: nextNode.id });
        newState.nodeId = nextNode.id;
      }
    }
  }

  if (messages.length === 0) {
    messages.push({ from: 'bot', text: currentNode.message || '...' });
  }

  return { messages, state: newState };
}

export default function Simulator({ onClose }) {
  const { flow } = useFlow();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [simState, setSimState] = useState({ nodeId: 'start', context: {} });
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const startConversation = () => {
    const startNode = (flow.nodes || []).find(n => n.id === 'start') || flow.nodes?.[0];
    if (!startNode) return;

    setMessages([{ from: 'bot', text: startNode.message, nodeId: startNode.id, id: Date.now() }]);

    // Auto-avança para menu principal se existir
    const nextId = startNode.nextId || flow.edges?.find(e => e.source === startNode.id)?.target;
    if (nextId) {
      const nextNode = flow.nodes.find(n => n.id === nextId);
      if (nextNode) {
        setTimeout(() => {
          setMessages(m => [...m, { from: 'bot', text: nextNode.message, nodeId: nextNode.id, id: Date.now() + 1 }]);
          setSimState({ nodeId: nextNode.id, context: {} });
        }, 600);
      } else {
        setSimState({ nodeId: startNode.id, context: {} });
      }
    } else {
      setSimState({ nodeId: startNode.id, context: {} });
    }
  };

  useEffect(() => {
    startConversation();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = () => {
    const text = input.trim();
    if (!text) return;

    setInput('');
    setMessages(m => [...m, { from: 'user', text, id: Date.now() }]);
    setIsTyping(true);

    setTimeout(() => {
      const { messages: botMsgs, state: newState } = simulateBot(flow, simState, text);
      setIsTyping(false);

      botMsgs.forEach((msg, i) => {
        setTimeout(() => {
          setMessages(m => [...m, { ...msg, id: Date.now() + i }]);
          if (i === botMsgs.length - 1) setSimState(newState);
        }, i * 400);
      });
    }, 600 + Math.random() * 400);

    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const reset = () => {
    setMessages([]);
    setSimState({ nodeId: 'start', context: {} });
    setTimeout(startConversation, 100);
  };

  const formatMessage = (text) => {
    return (text || '')
      .replace(/\*([^*]+)\*/g, '<strong>$1</strong>')
      .replace(/_([^_]+)_/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  const currentNode = flow.nodes?.find(n => n.id === simState.nodeId);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{
        width: 400, height: '85vh', maxHeight: 700,
        background: '#0b1015',
        borderRadius: 20, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        border: '1px solid rgba(255,255,255,0.1)',
        animation: 'fadeIn 0.25s ease',
      }}>

        {/* WhatsApp header */}
        <div style={{
          background: '#128c7e', padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
            🤖
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#fff' }}>{flow.name || 'Bot'}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>
              {isTyping ? 'digitando...' : 'online'}
            </div>
          </div>
          <button onClick={reset} title="Reiniciar conversa"
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: 7, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center' }}>
            <RefreshCw size={14} />
          </button>
          <button onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: 7, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center' }}>
            <X size={14} />
          </button>
        </div>

        {/* State indicator */}
        {currentNode && (
          <div style={{ background: '#1a2535', padding: '5px 14px', fontSize: 10, color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', flexShrink: 0 }} />
            Estado atual: <strong style={{ color: 'rgba(255,255,255,0.6)' }}>{currentNode.id}</strong>
            <span style={{ opacity: 0.5 }}>({currentNode.type})</span>
          </div>
        )}

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '12px 10px',
          display: 'flex', flexDirection: 'column', gap: 6,
          background: '#0b1015',
        }}
          style={{ flex: 1, overflowY: 'auto', padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 6, backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 30m-28 0a28 28 0 1 0 56 0a28 28 0 1 0 -56 0' fill='none' stroke='rgba(255,255,255,0.01)' stroke-width='1'/%3E%3C/svg%3E\")" }}>

          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex',
              justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start',
              animation: 'fadeIn 0.2s ease',
            }}>
              <div style={{
                maxWidth: '78%', padding: '8px 12px',
                borderRadius: msg.from === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: msg.from === 'user' ? '#005c4b' : '#1f2c34',
                color: '#e9edef', fontSize: 13, lineHeight: 1.5,
              }}>
                <span dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }} />
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', textAlign: 'right', marginTop: 3 }}>
                  {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  {msg.from === 'user' && <span style={{ marginLeft: 4 }}>✓✓</span>}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{ padding: '10px 14px', borderRadius: '16px 16px 16px 4px', background: '#1f2c34', display: 'flex', gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#8696a0', animation: `typing 1.2s ease ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ background: '#1f2c34', padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Digite uma mensagem..."
            rows={1}
            style={{
              flex: 1, background: '#2a3942', border: 'none', borderRadius: 20,
              padding: '10px 14px', color: '#e9edef', fontFamily: 'inherit',
              fontSize: 13, outline: 'none', resize: 'none', lineHeight: 1.4,
              maxHeight: 80, overflowY: 'auto',
            }}
          />
          <button onClick={send} disabled={!input.trim()}
            style={{
              width: 40, height: 40, borderRadius: '50%',
              background: input.trim() ? '#00a884' : '#2a3942',
              border: 'none', cursor: input.trim() ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s', flexShrink: 0,
            }}>
            <Send size={16} color={input.trim() ? '#fff' : '#8696a0'} />
          </button>
        </div>
      </div>
    </div>
  );
}
