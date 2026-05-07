import { useState, useCallback } from 'react';
import { ReactFlow, Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState, BackgroundVariant } from '@xyflow/react';
import { useFlow } from '../services/flowStore';
import { nodeTypes } from '../components/flow/FlowNodes';
import NodeEditor from '../components/flow/NodeEditor';
import Simulator from '../components/simulator/Simulator';
import { generateFlow, improveFlow, generateCode } from '../services/aiService';
import { Sparkles, Play, Code, Download, Plus, Key, Wand2, RefreshCw, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const NODE_TYPE_COLORS = {
  start: '#10b981', menu: '#7c6af5', message: '#06b6d4', input: '#f59e0b', end: '#ef4444',
};

export default function Designer() {
  const {
    flow, setFlow, selectedNode, apiKey, saveApiKey,
    generating, setGenerating, addNode, updateNodePosition, demoFlow,
  } = useFlow();

  const [showSimulator, setShowSimulator] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [feedback, setFeedback] = useState('');
  const [tempKey, setTempKey] = useState(apiKey);

  // Convert flow to React Flow format
  const rfNodes = (flow.nodes || []).map(n => ({
    id: n.id, type: n.type,
    position: n.position || { x: 100, y: 100 },
    data: { ...n },
  }));

  const rfEdges = (flow.edges || []).map(e => ({
    id: e.id, source: e.source, target: e.target,
    label: e.label, animated: true,
    style: { stroke: 'rgba(124,106,245,0.5)', strokeWidth: 2 },
    labelStyle: { fill: 'rgba(255,255,255,0.6)', fontSize: 11 },
    labelBgStyle: { fill: 'rgba(13,13,20,0.8)' },
  }));

  const onNodesChange = useCallback((changes) => {
    changes.forEach(change => {
      if (change.type === 'position' && change.position) {
        updateNodePosition(change.id, change.position);
      }
    });
  }, [updateNodePosition]);

  const onConnect = useCallback((params) => {
    const newEdge = { id: `e_${Date.now()}`, source: params.source, target: params.target, animated: true };
    setFlow(f => ({ ...f, edges: [...(f.edges || []), newEdge] }));
  }, [setFlow]);

  const handleGenerate = async () => {
    if (!prompt.trim()) { toast.error('Descreva o negócio primeiro'); return; }
    if (!apiKey) { setShowKeyInput(true); toast.error('Configure sua API key primeiro'); return; }

    setGenerating(true);
    setShowGenerator(false);
    try {
      const newFlow = await generateFlow(prompt, apiKey);
      setFlow(newFlow);
      toast.success(`Fluxo "${newFlow.name}" gerado com sucesso! 🎉`);
    } catch (err) {
      toast.error('Erro ao gerar fluxo: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleImprove = async () => {
    if (!feedback.trim()) { toast.error('Descreva o que melhorar'); return; }
    if (!apiKey) { setShowKeyInput(true); return; }

    setGenerating(true);
    try {
      const improved = await improveFlow(flow, feedback, apiKey);
      setFlow(improved);
      setFeedback('');
      toast.success('Fluxo melhorado! ✨');
    } catch (err) {
      toast.error('Erro: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = () => {
    const code = generateCode(flow);
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${flow.name?.toLowerCase().replace(/\s+/g, '-') || 'bot'}-flow.js`;
    a.click();
    toast.success('Código exportado!');
  };

  const code = generateCode(flow);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>

      {/* ── TOPBAR ── */}
      <div style={{
        height: 52, background: '#13131e', borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10, flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(124,106,245,0.2)', border: '1px solid rgba(124,106,245,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
            🤖
          </div>
          <span style={{ fontWeight: 700, fontSize: 13, color: '#f0f0f8' }}>Flow Designer</span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: 8 }}>
            {flow.name || 'Sem título'}
          </span>
        </div>

        <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)', margin: '0 4px' }} />

        {/* Generate */}
        <button onClick={() => setShowGenerator(v => !v)} disabled={generating}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: generating ? 'not-allowed' : 'pointer', border: '1px solid rgba(124,106,245,0.4)', background: showGenerator ? 'rgba(124,106,245,0.2)' : 'rgba(124,106,245,0.1)', color: '#a89cf5', transition: 'all .15s' }}>
          {generating ? <><span style={{ animation: 'spin 1s linear infinite', display: 'inline-block', fontSize: 12 }}>⟳</span> Gerando...</> : <><Sparkles size={13} /> Gerar com IA</>}
        </button>

        {/* Add node */}
        <div style={{ display: 'flex', gap: 5 }}>
          {['menu', 'message', 'input', 'end'].map(type => (
            <button key={type} onClick={() => addNode(type)}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer', border: `1px solid ${NODE_TYPE_COLORS[type]}30`, background: `${NODE_TYPE_COLORS[type]}10`, color: NODE_TYPE_COLORS[type], transition: 'all .15s' }}>
              <Plus size={11} /> {type}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        {/* Stats */}
        <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
          <span>📍 {flow.nodes?.length || 0} nós</span>
          <span>🔗 {flow.edges?.length || 0} conexões</span>
        </div>

        <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)', margin: '0 4px' }} />

        {/* Actions */}
        <button onClick={() => setShowSimulator(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(37,211,102,0.4)', background: 'rgba(37,211,102,0.1)', color: '#25d366' }}>
          <Play size={12} /> Simular
        </button>

        <button onClick={() => setShowCode(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(6,182,212,0.4)', background: showCode ? 'rgba(6,182,212,0.2)' : 'rgba(6,182,212,0.1)', color: '#06b6d4' }}>
          <Code size={13} /> Código
        </button>

        <button onClick={handleExport}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
          <Download size={13} /> Exportar
        </button>

        <button onClick={() => setShowKeyInput(v => !v)}
          style={{ padding: '6px 10px', borderRadius: 7, fontSize: 11, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', background: apiKey ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)', color: apiKey ? '#10b981' : 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 5 }}>
          <Key size={11} /> {apiKey ? '🟢' : '🔴'}
        </button>
      </div>

      {/* ── GENERATOR PANEL ── */}
      {showGenerator && (
        <div style={{ background: '#1a1a28', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '14px 16px', display: 'flex', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', marginBottom: 6 }}>
              Descreva o negócio e o bot que você quer criar
            </label>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
              placeholder="Ex: Sou dono de uma pizzaria chamada Bella Napoli. Quero um bot que mostre o cardápio, receba pedidos (sabor e tamanho), colete endereço de entrega, confirme o pedido e dê previsão de entrega..."
              rows={2}
              style={{ width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f0f0f8', fontFamily: 'Inter, sans-serif', fontSize: 13, outline: 'none', resize: 'none', lineHeight: 1.5 }}
              onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleGenerate(); }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button onClick={handleGenerate} disabled={generating || !prompt.trim()}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', background: 'rgba(124,106,245,1)', color: '#fff', opacity: generating || !prompt.trim() ? 0.6 : 1 }}>
              <Sparkles size={14} /> Gerar fluxo
            </button>
            <button onClick={() => { setFlow(demoFlow); setShowGenerator(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 11, fontWeight: 500, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.4)' }}>
              <RefreshCw size={11} /> Demo
            </button>
          </div>

          {/* Improve */}
          {flow.nodes?.length > 0 && (
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: 14, display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Melhorar fluxo existente
                </label>
                <input value={feedback} onChange={e => setFeedback(e.target.value)}
                  placeholder="Ex: Adicionar opção de pagamento online..."
                  style={{ width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f0f0f8', fontFamily: 'Inter, sans-serif', fontSize: 13, outline: 'none' }}
                  onKeyDown={e => { if (e.key === 'Enter') handleImprove(); }}
                />
              </div>
              <button onClick={handleImprove} disabled={generating || !feedback.trim()}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(6,182,212,0.4)', background: 'rgba(6,182,212,0.1)', color: '#06b6d4', opacity: generating || !feedback.trim() ? 0.6 : 1 }}>
                <Wand2 size={13} /> Melhorar
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── API KEY PANEL ── */}
      {showKeyInput && (
        <div style={{ background: '#1a1a28', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
          <Key size={13} color="rgba(255,255,255,0.4)" />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>Anthropic API Key:</span>
          <input type="password" value={tempKey} onChange={e => setTempKey(e.target.value)}
            placeholder="sk-ant-..."
            style={{ flex: 1, padding: '7px 10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, color: '#f0f0f8', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, outline: 'none' }}
            onKeyDown={e => { if (e.key === 'Enter') { saveApiKey(tempKey); setShowKeyInput(false); toast.success('API key salva!'); } }}
          />
          <button onClick={() => { saveApiKey(tempKey); setShowKeyInput(false); toast.success('API key salva!'); }}
            style={{ padding: '7px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', background: 'rgba(124,106,245,0.8)', color: '#fff' }}>
            Salvar
          </button>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', whiteSpace: 'nowrap' }}>
            Salva só no browser. <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'rgba(124,106,245,0.7)' }}>Obter key →</a>
          </p>
        </div>
      )}

      {/* ── MAIN AREA ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>

        {/* Flow diagram */}
        <div style={{ flex: 1, position: 'relative' }}>
          {generating && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(13,13,20,0.85)', backdropFilter: 'blur(4px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <div style={{ fontSize: 40 }}>🤖</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#f0f0f8' }}>Gerando fluxo com IA...</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Analisando o negócio e criando os estados</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#7c6af5', animation: `pulse 1.2s ease ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}

          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onConnect={onConnect}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            style={{ background: 'var(--bg)' }}
            deleteKeyCode={null}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.04)" />
            <Controls style={{ bottom: 16, left: 16 }} />
            <MiniMap
              nodeColor={n => NODE_TYPE_COLORS[n.type] || '#7c6af5'}
              style={{ bottom: 16, right: selectedNode ? 316 : 16 }}
              maskColor="rgba(13,13,20,0.7)"
            />
          </ReactFlow>

          {/* Empty state */}
          {!flow.nodes?.length && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#f0f0f8', marginBottom: 8 }}>Comece criando um fluxo</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>
                  Clique em <strong style={{ color: '#a89cf5' }}>Gerar com IA</strong> e descreva seu negócio<br />
                  ou adicione nós manualmente pela barra de ferramentas
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Code panel */}
        {showCode && (
          <div style={{ width: 420, background: '#0d0d14', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: 'slideIn 0.2s ease' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Code size={14} color="#06b6d4" /> Código gerado
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { navigator.clipboard.writeText(code); toast.success('Copiado!'); }}
                  style={{ fontSize: 11, padding: '4px 10px', borderRadius: 5, cursor: 'pointer', border: '1px solid rgba(6,182,212,0.3)', background: 'rgba(6,182,212,0.1)', color: '#06b6d4', fontFamily: 'inherit' }}>
                  Copiar
                </button>
                <button onClick={handleExport}
                  style={{ fontSize: 11, padding: '4px 10px', borderRadius: 5, cursor: 'pointer', border: '1px solid rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', fontFamily: 'inherit' }}>
                  Baixar .js
                </button>
              </div>
            </div>
            <pre style={{ flex: 1, overflow: 'auto', margin: 0, padding: '14px 16px', fontSize: 11.5, color: '#c8c8d8', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1.7 }}>
              {code}
            </pre>
          </div>
        )}

        {/* Node editor */}
        {selectedNode && !showCode && <NodeEditor />}
      </div>

      {/* Simulator */}
      {showSimulator && <Simulator onClose={() => setShowSimulator(false)} />}
    </div>
  );
}
