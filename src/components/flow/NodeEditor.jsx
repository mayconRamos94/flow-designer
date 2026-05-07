import { useFlow } from '../../services/flowStore';
import { Trash2, Plus, X } from 'lucide-react';

const inputStyle = {
  width: '100%', padding: '8px 10px', background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6,
  color: '#f0f0f8', fontFamily: 'Inter, sans-serif', fontSize: 12,
  outline: 'none', resize: 'vertical',
};

const labelStyle = {
  display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em',
  textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 5,
};

export default function NodeEditor() {
  const { flow, selectedNode, setSelectedNode, updateNode, deleteNode } = useFlow();
  const node = flow.nodes.find(n => n.id === selectedNode);

  if (!node) return null;

  const set = (field, value) => updateNode(node.id, { [field]: value });

  const updateOption = (idx, field, value) => {
    const options = [...(node.options || [])];
    options[idx] = { ...options[idx], [field]: value };
    set('options', options);
  };

  const addOption = () => {
    const options = [...(node.options || [])];
    options.push({ id: `opt_${Date.now()}`, label: 'Nova opção', nextId: '' });
    set('options', options);
  };

  const removeOption = (idx) => {
    const options = (node.options || []).filter((_, i) => i !== idx);
    set('options', options);
  };

  const getNodeIds = () => flow.nodes.map(n => n.id).filter(id => id !== node.id);

  return (
    <div style={{
      width: 300, flexShrink: 0,
      background: '#13131e',
      borderLeft: '1px solid rgba(255,255,255,0.08)',
      display: 'flex', flexDirection: 'column',
      animation: 'slideIn 0.2s ease',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>✏️ Editar nó</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => deleteNode(node.id)}
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
            <Trash2 size={11} /> Excluir
          </button>
          <button onClick={() => setSelectedNode(null)}
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Label */}
        <div>
          <label style={labelStyle}>Nome do nó</label>
          <input value={node.label || ''} onChange={e => set('label', e.target.value)} style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'rgba(124,106,245,0.5)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
        </div>

        {/* Message */}
        <div>
          <label style={labelStyle}>Mensagem</label>
          <textarea value={node.message || ''} onChange={e => set('message', e.target.value)}
            rows={5} style={{ ...inputStyle, resize: 'vertical', minHeight: 100, lineHeight: 1.5 }}
            placeholder="Digite a mensagem do bot..."
            onFocus={e => e.target.style.borderColor = 'rgba(124,106,245,0.5)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>
            Use *negrito*, _itálico_, emojis 😊
          </p>
        </div>

        {/* Input key */}
        {node.type === 'input' && (
          <div>
            <label style={labelStyle}>Salvar resposta em</label>
            <input value={node.inputKey || ''} onChange={e => set('inputKey', e.target.value)}
              style={{ ...inputStyle, fontFamily: 'JetBrains Mono, monospace' }}
              placeholder="ex: nome, telefone, pedido"
              onFocus={e => e.target.style.borderColor = 'rgba(124,106,245,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
          </div>
        )}

        {/* Next node (for message and input) */}
        {(node.type === 'message' || node.type === 'input' || node.type === 'start') && (
          <div>
            <label style={labelStyle}>Próximo nó</label>
            <select value={node.nextId || ''} onChange={e => set('nextId', e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="">-- selecione --</option>
              {getNodeIds().map(id => (
                <option key={id} value={id}>{id}</option>
              ))}
            </select>
          </div>
        )}

        {/* Menu options */}
        {node.type === 'menu' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Opções do menu</label>
              <button onClick={addOption}
                style={{ background: 'rgba(124,106,245,0.2)', border: '1px solid rgba(124,106,245,0.3)', color: '#a89cf5', borderRadius: 6, padding: '3px 8px', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={11} /> Adicionar
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(node.options || []).map((opt, idx) => (
                <div key={opt.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#a89cf5', minWidth: 18 }}>{idx + 1}.</span>
                    <input value={opt.label} onChange={e => updateOption(idx, 'label', e.target.value)}
                      style={{ ...inputStyle, flex: 1, padding: '5px 8px' }} placeholder="Rótulo da opção"
                      onFocus={e => e.target.style.borderColor = 'rgba(124,106,245,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                    <button onClick={() => removeOption(idx)}
                      style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.6)', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}>
                      <X size={12} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', minWidth: 18 }}>→</span>
                    <select value={opt.nextId || ''} onChange={e => updateOption(idx, 'nextId', e.target.value)}
                      style={{ ...inputStyle, flex: 1, padding: '5px 8px', fontSize: 11 }}>
                      <option value="">-- próximo nó --</option>
                      {getNodeIds().map(id => (
                        <option key={id} value={id}>{id}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
