import React, { useCallback, useMemo, useRef, useState } from 'react';
import ReactFlow, { MiniMap, Controls, Background, addEdge, useNodesState, useEdgesState, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';

const colorMap = {
  start: 'bg-green-50 border-green-500',
  task: 'bg-blue-50 border-blue-500',
  approval: 'bg-yellow-50 border-yellow-500',
  automated: 'bg-purple-50 border-purple-500',
  end: 'bg-red-50 border-red-500',
};

function makeNode(id, nodeType, label, x, y) {
  return {
    id,
    type: 'default',
    position: { x, y },
    data: { label, nodeType, description: '', assignee: '', dueDate: '', approverRole: '', threshold: '', action: 'send_email' },
    className: `border-2 rounded-xl px-3 py-2 font-semibold ${colorMap[nodeType]}`,
  };
}

const initialNodes = [
  makeNode('1', 'start', 'Start', 50, 150),
  makeNode('2', 'task', 'Collect Documents', 280, 150),
  makeNode('3', 'approval', 'Manager Approval', 520, 150),
  makeNode('4', 'automated', 'Send Email', 780, 150),
  makeNode('5', 'end', 'Completed', 1030, 150),
];

const initialEdges = [
  ['1','2'],['2','3'],['3','4'],['4','5']
].map((pair,i)=>({ id:`e${i}`, source:pair[0], target:pair[1], markerEnd:{ type: MarkerType.ArrowClosed } }));

export default function App(){
  const [nodes,setNodes,onNodesChange] = useNodesState(initialNodes);
  const [edges,setEdges,onEdgesChange] = useEdgesState(initialEdges);
  const [selected,setSelected] = useState(null);
  const [logs,setLogs] = useState([]);
  const [errors,setErrors] = useState([]);
  const [jsonOpen,setJsonOpen] = useState(false);
  const [history,setHistory] = useState([{ nodes: initialNodes, edges: initialEdges }]);
  const reactFlowWrapper = useRef(null);

  const onConnect = useCallback((params)=>{
    setEdges((eds)=>addEdge({ ...params, markerEnd:{ type: MarkerType.ArrowClosed } }, eds));
  },[setEdges]);

  const saveHistory = (nextNodes, nextEdges) => {
    setHistory((prev) => [...prev, { nodes: nextNodes, edges: nextEdges }]);
  };

  const undo = () => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      const last = next[next.length - 1];
      setNodes(last.nodes);
      setEdges(last.edges);
      return next;
    });
  };

  const addNode = (type)=>{
    const labels = { task:'Task', approval:'Approval', automated:'Automation', end:'End' };
    const id = String(Date.now());
    setNodes((prev)=>{
      const nextNodes = [...prev, makeNode(id,type,labels[type],180+prev.length*35,140+prev.length*30)];
      saveHistory(nextNodes, edges);
      return nextNodes;
    });
  };

  const updateField = (key,value)=>{
    if(!selected) return;
    setNodes((prev)=>prev.map(n=>n.id===selected.id ? { ...n, data:{ ...n.data, [key]:value } } : n));
    setSelected((prev)=>({ ...prev, data:{ ...prev.data, [key]:value } }));
  };

  const validate = ()=>{
    const errs = [];
    if(nodes.filter(n=>n.data.nodeType==='start').length !== 1) errs.push('Exactly one Start node required');
    if(nodes.filter(n=>n.data.nodeType==='end').length < 1) errs.push('At least one End node required');
    setErrors(errs);
    return errs.length===0;
  };

  const simulate = ()=>{
    if(!validate()) { setLogs(['Simulation blocked. Resolve validation errors.']); return; }
    const ordered = [...nodes].sort((a,b)=>a.position.x-b.position.x);
    const out = ['Workflow simulation started'];
    ordered.forEach((n,i)=>out.push(`${i+1}. ${n.data.label} executed`));
    out.push('Workflow completed successfully');
    setLogs(out);
  };

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = (event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type) return;
    addNode(type);
  };

  const onDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const stats = useMemo(()=>({ nodes:nodes.length, edges:edges.length }),[nodes,edges]);

  return (
    <div className="w-full h-screen flex bg-slate-100 text-sm">
      <div className="w-72 bg-white border-r p-4 space-y-3 overflow-auto">
        <h2 className="text-xl font-bold">Workflow Palette</h2>
        <p className="text-xs text-slate-500">Create nodes and simulate workflows.</p>
        <div draggable onDragStart={(e)=>onDragStart(e,'task')} className="w-full p-2 rounded-xl bg-blue-600 text-white cursor-grab">Drag Task</div>
        <button className="w-full p-2 rounded-xl bg-blue-600 text-white" onClick={()=>addNode('task')}>Add Task</button>
        <div draggable onDragStart={(e)=>onDragStart(e,'approval')} className="w-full p-2 rounded-xl bg-yellow-500 text-white cursor-grab">Drag Approval</div>
        <button className="w-full p-2 rounded-xl bg-yellow-500 text-white" onClick={()=>addNode('approval')}>Add Approval</button>
        <div draggable onDragStart={(e)=>onDragStart(e,'automated')} className="w-full p-2 rounded-xl bg-purple-600 text-white cursor-grab">Drag Automation</div>
        <button className="w-full p-2 rounded-xl bg-purple-600 text-white" onClick={()=>addNode('automated')}>Add Automation</button>
        <button className="w-full p-2 rounded-xl bg-red-600 text-white" onClick={()=>addNode('end')}>Add End</button>
        <button className="w-full p-2 rounded-xl bg-green-600 text-white" onClick={simulate}>Run Sandbox</button>
        <button className="w-full p-2 rounded-xl bg-slate-700 text-white" onClick={undo}>Undo</button>
        <button className="w-full p-2 rounded-xl bg-black text-white" onClick={()=>setJsonOpen(v=>!v)}>Export JSON</button>
        <div className="rounded-xl border p-3 bg-slate-50">
          <div>Total Nodes: {stats.nodes}</div>
          <div>Total Edges: {stats.edges}</div>
        </div>
        {errors.map((e,i)=><div key={i} className="text-red-600 text-xs">• {e}</div>)}
      </div>

      <div className="flex-1" ref={reactFlowWrapper}>
        <ReactFlow onDrop={onDrop} onDragOver={onDragOver} nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_,node)=>setSelected(node)} fitView deleteKeyCode={['Backspace','Delete']} snapToGrid snapGrid={[20,20]}>
          <MiniMap />
          <Controls />
          <Background gap={16} />
        </ReactFlow>
      </div>

      <div className="w-[26rem] bg-white border-l p-4 overflow-auto">
        <h2 className="text-xl font-bold">Node Config Panel</h2>
        <p className="text-xs text-slate-500 mb-3">Dynamic configuration based on selected node.</p>
        {selected ? (
          <div className="space-y-2 rounded-xl border p-3 bg-slate-50">
            <input className="w-full border p-2 rounded" value={selected.data.label} onChange={(e)=>updateField('label',e.target.value)} placeholder="Title" />
            <div className="text-xs text-slate-500">Type: {selected.data.nodeType}</div>
            {selected.data.nodeType !== 'start' && (
              <textarea className="w-full border p-2 rounded" value={selected.data.description} onChange={(e)=>updateField('description',e.target.value)} placeholder="Description" />
            )}
            {selected.data.nodeType === 'task' && <input className="w-full border p-2 rounded" value={selected.data.assignee} onChange={(e)=>updateField('assignee',e.target.value)} placeholder="Assignee" />}
            {selected.data.nodeType === 'task' && <input className="w-full border p-2 rounded" value={selected.data.dueDate} onChange={(e)=>updateField('dueDate',e.target.value)} placeholder="Due Date" />}
            {selected.data.nodeType === 'approval' && <input className="w-full border p-2 rounded" value={selected.data.approverRole} onChange={(e)=>updateField('approverRole',e.target.value)} placeholder="Approver Role" />}
            {selected.data.nodeType === 'approval' && <input className="w-full border p-2 rounded" value={selected.data.threshold} onChange={(e)=>updateField('threshold',e.target.value)} placeholder="Auto Approval Threshold" />}
            {selected.data.nodeType === 'automated' && (
              <select className="w-full border p-2 rounded" value={selected.data.action} onChange={(e)=>updateField('action',e.target.value)}>
                <option value="send_email">Send Email</option>
                <option value="generate_doc">Generate Document</option>
              </select>
            )}
          </div>
        ) : <div>Select a node to configure</div>}

        <h2 className="text-xl font-bold mt-6">Simulation Sandbox</h2>
        <div className="space-y-2 mt-2">{logs.map((l,i)=><div key={i} className="p-2 rounded bg-slate-100">{l}</div>)}</div>
        {jsonOpen && <pre className="text-xs bg-slate-100 p-2 rounded mt-4 overflow-auto">{JSON.stringify({nodes,edges},null,2)}</pre>}
      </div>
    </div>
  );
}
