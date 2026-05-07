import { Handle, Position } from '@xyflow/react';
import { useFlow } from '../../services/flowStore';

const NODE_COLORS = {
  start:   { border: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: '🚀', label: 'INÍCIO' },
  menu:    { border: '#7c6af5', bg: 'rgba(124,106,245,0.12)', icon: '📋', label: 'MENU' },
  message: { border: '#06b6d4', bg: 'rgba(6,182,212,0.12)', icon: '💬', label: 'MENSAGEM' },
  input:   { border: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: '✏️', label: 'COLETAR' },
  end:     { border: '#ef4444', bg: 'rgba(239,68,68,0.12)', icon: '🏁', label: 'FIM' },
};

function BaseNode({ id, data, type, children }) {
  const { selectedNode, setSelectedNode } = useFlow();
  const isSelected = selectedNode === id;
  const cfg = NODE_COLORS[type] || NODE_COLORS.message;

  return (
    <div
      onClick={() => setSelectedNode(isSelected ? null : id)}
      style={{
        minWidth: 220, maxWidth: 280,
        background: cfg.bg,
        border: `1.5px solid ${isSelected ? cfg.border : 'rgba(255,255,255,0.1)'}`,
        borderRadius: 12,
        padding: '12px 14px',
        cursor: 'pointer',
        transition: 'all 0.15s',
        boxShadow: isSelected ? `0 0 0 3px ${cfg.border}30, 0 8px 24px rgba(0,0,0,0.4)` : '0 4px 12px rgba(0,0,0,0.3)',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <span style={{ fontSize: 14 }}>{cfg.icon}</span>
        <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', color: cfg.border, textTransform: 'uppercase' }}>
          {cfg.label}
        </span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginLeft: 'auto' }}>
          {data.label}
        </span>
      </div>

      {/* Message preview */}
      <div style={{
        fontSize: 11.5, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5,
        display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
        overflow: 'hidden', fontFamily: 'inherit',
      }}>
        {data.message}
      </div>

      {children}
    </div>
  );
}

export function StartNode({ id, data }) {
  return (
    <BaseNode id={id} data={data} type="start">
      <Handle type="source" position={Position.Bottom} style={{ background: '#10b981', border: 'none', width: 10, height: 10 }} />
    </BaseNode>
  );
}

export function MenuNode({ id, data }) {
  return (
    <BaseNode id={id} data={data} type="menu">
      <Handle type="target" position={Position.Top} style={{ background: '#7c6af5', border: 'none', width: 10, height: 10 }} />
      {/* Options */}
      {data.options?.length > 0 && (
        <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {data.options.slice(0, 4).map((opt, i) => (
            <span key={opt.id} style={{
              fontSize: 10, padding: '2px 7px', borderRadius: 100,
              background: 'rgba(124,106,245,0.2)', color: '#a89cf5',
              border: '1px solid rgba(124,106,245,0.3)',
            }}>
              {i + 1}. {opt.label.slice(0, 12)}{opt.label.length > 12 ? '…' : ''}
            </span>
          ))}
          {data.options.length > 4 && (
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>+{data.options.length - 4}</span>
          )}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#7c6af5', border: 'none', width: 10, height: 10 }} />
    </BaseNode>
  );
}

export function MessageNode({ id, data }) {
  return (
    <BaseNode id={id} data={data} type="message">
      <Handle type="target" position={Position.Top} style={{ background: '#06b6d4', border: 'none', width: 10, height: 10 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: '#06b6d4', border: 'none', width: 10, height: 10 }} />
    </BaseNode>
  );
}

export function InputNode({ id, data }) {
  return (
    <BaseNode id={id} data={data} type="input">
      <Handle type="target" position={Position.Top} style={{ background: '#f59e0b', border: 'none', width: 10, height: 10 }} />
      {data.inputKey && (
        <div style={{ marginTop: 8, fontSize: 10, padding: '3px 8px', borderRadius: 100, background: 'rgba(245,158,11,0.2)', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span>📥</span> salva em: <strong>{data.inputKey}</strong>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#f59e0b', border: 'none', width: 10, height: 10 }} />
    </BaseNode>
  );
}

export function EndNode({ id, data }) {
  return (
    <BaseNode id={id} data={data} type="end">
      <Handle type="target" position={Position.Top} style={{ background: '#ef4444', border: 'none', width: 10, height: 10 }} />
    </BaseNode>
  );
}

export const nodeTypes = {
  start: StartNode,
  menu: MenuNode,
  message: MessageNode,
  input: InputNode,
  end: EndNode,
};
