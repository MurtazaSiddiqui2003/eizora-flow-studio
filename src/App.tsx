import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Check, Code2, Copy, FileInput, GitBranch, History, Layers3, Play, Plus, Settings2, Sparkles, Terminal, Trash2, Workflow, X, Zap } from 'lucide-react';

type Kind = 'trigger'|'input'|'transform'|'condition'|'output';
type NodeData = {id:string;kind:Kind;title:string;x:number;y:number;value:string};
type Edge = {id:string;from:string;to:string};
type Run = {id:string;at:string;status:'success'|'failed';steps:number;message:string};
const meta:Record<Kind,{label:string;desc:string;color:string;icon:any}> = {
 trigger:{label:'Trigger',desc:'Starts a workflow',color:'#f3b65d',icon:Zap},
 input:{label:'Input',desc:'Provide a value',color:'#62a9ff',icon:FileInput},
 transform:{label:'Transform',desc:'Change incoming data',color:'#a78bfa',icon:Code2},
 condition:{label:'Condition',desc:'Branch on a rule',color:'#f08bb7',icon:GitBranch},
 output:{label:'Output',desc:'Inspect the result',color:'#55d6a3',icon:ArrowRight}
};
const starter:NodeData[]=[
 {id:'start',kind:'trigger',title:'Manual Trigger',x:75,y:120,value:'Start workflow'},
 {id:'input',kind:'input',title:'Text Input',x:345,y:120,value:'Hello from Eizora Flow Studio'},
 {id:'transform',kind:'transform',title:'Uppercase Text',x:615,y:120,value:'uppercase'},
 {id:'output',kind:'output',title:'Output',x:885,y:120,value:'Workflow completed.'}
];
const starterEdges:Edge[]=[{id:'a',from:'start',to:'input'},{id:'b',from:'input',to:'transform'},{id:'c',from:'transform',to:'output'}];
const uid=()=>Math.random().toString(36).slice(2,9);
function readSaved(){try{return JSON.parse(localStorage.getItem('eizora-flow-v1')||'null')}catch{return null}}
export default function App(){
 const saved=useMemo(readSaved,[]);
 const [nodes,setNodes]=useState<NodeData[]>(saved?.nodes||starter);
 const [edges,setEdges]=useState<Edge[]>(saved?.edges||starterEdges);
 const [runs,setRuns]=useState<Run[]>(saved?.runs||[]);
 const [selected,setSelected]=useState<string|null>('transform');
 const [tab,setTab]=useState<'inspector'|'history'>('inspector');
 const [result,setResult]=useState('Your workflow output will appear here.');
 const [toast,setToast]=useState('');
 const [connecting,setConnecting]=useState<string|null>(null);
 const [drag,setDrag]=useState<{id:string;dx:number;dy:number}|null>(null);
 const [zoom,setZoom]=useState(1);
 const chosen=nodes.find(n=>n.id===selected)||null;
 useEffect(()=>{localStorage.setItem('eizora-flow-v1',JSON.stringify({nodes,edges,runs}))},[nodes,edges,runs]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2200);return()=>clearTimeout(t)},[toast]);
 const update=(id:string,patch:Partial<NodeData>)=>setNodes(ns=>ns.map(n=>n.id===id?{...n,...patch}:n));
 const add=(kind:Kind)=>{const labels:Record<Kind,string>={trigger:'Manual Trigger',input:'Text Input',transform:'Transform',condition:'Condition',output:'Output'};const n:NodeData={id:uid(),kind,title:labels[kind],x:100+(nodes.length%3)*90,y:90+(nodes.length%4)*95,value:kind==='transform'?'uppercase':kind==='condition'?'contains: hello':kind==='output'?'Done':kind==='trigger'?'Start workflow':'Enter a value'};setNodes(ns=>[...ns,n]);setSelected(n.id);setTab('inspector')};
 const remove=(id:string)=>{setNodes(ns=>ns.filter(n=>n.id!==id));setEdges(es=>es.filter(e=>e.from!==id&&e.to!==id));setSelected(null)};
 const executionPlan=useMemo(()=>{
  const triggers=nodes.filter(n=>n.kind==='trigger');
  if(triggers.length!==1)return {ordered:[] as NodeData[],error:triggers.length===0?'Add one trigger node to begin.':'A workflow must have exactly one trigger node.'};
  const incoming=new Map(nodes.map(n=>[n.id,edges.filter(e=>e.to===n.id)]));
  const outgoing=new Map(nodes.map(n=>[n.id,edges.filter(e=>e.from===n.id)]));
  if((incoming.get(triggers[0].id)||[]).length>0)return {ordered:[] as NodeData[],error:'The trigger cannot have an incoming connection.'};
  for(const node of nodes){
   const ins=incoming.get(node.id)||[];
   const outs=outgoing.get(node.id)||[];
   if(node.kind!=='trigger'&&ins.length!==1)return {ordered:[] as NodeData[],error:ins.length===0?node.title+' is disconnected. Connect it to the workflow.':node.title+' has multiple incoming connections. This version expects one input per step.'};
   if(outs.length>1)return {ordered:[] as NodeData[],error:node.title+' has multiple outgoing connections. Branching is coming in a later engine milestone.'};
   if(node.kind==='output'&&outs.length>0)return {ordered:[] as NodeData[],error:'Output nodes must be the final step.'};
   if(node.kind!=='output'&&outs.length===0)return {ordered:[] as NodeData[],error:node.title+' has no next step. Connect it to another node.'};
  }
  const ordered:NodeData[]=[];
  const visited=new Set<string>();
  let current:NodeData|undefined=triggers[0];
  while(current){
   if(visited.has(current.id))return {ordered:[] as NodeData[],error:'A connection loop was detected. Remove the cycle before running.'};
   visited.add(current.id);ordered.push(current);
   const next=(outgoing.get(current.id)||[])[0];
   current=next?nodes.find(n=>n.id===next.to):undefined;
  }
  if(visited.size!==nodes.length)return {ordered:[] as NodeData[],error:'Some nodes are outside the trigger path. Connect every node into one workflow.'};
  if(ordered[ordered.length-1]?.kind!=='output')return {ordered:[] as NodeData[],error:'Finish the workflow with an Output node.'};
  return {ordered,error:null as string|null};
 },[nodes,edges]);
 const ordered=executionPlan.ordered;
 const run=()=>{
  let value='';let message='Workflow completed successfully.';let failed=false;
  try{
   if(executionPlan.error)throw Error(executionPlan.error);
   for(const n of ordered){
    if(n.kind==='input')value=n.value;
    else if(n.kind==='transform'){
     if(n.value==='uppercase')value=value.toUpperCase();
     else if(n.value==='lowercase')value=value.toLowerCase();
     else if(n.value==='trim')value=value.trim();
     else if(n.value==='reverse')value=value.split('').reverse().join('');
     else if(n.value.startsWith('replace:')){const pair=n.value.slice(8).split('|');value=value.replaceAll(pair[0]||'',pair[1]||'')}
     else if(n.value.startsWith('append:'))value=value+n.value.slice(7);
     else if(n.value.startsWith('prepend:'))value=n.value.slice(8)+value;
     else throw Error('Unknown transform operation: '+n.value);
    }else if(n.kind==='condition'){
     const parts=n.value.split(':');const op=parts.shift();const expected=parts.join(':').trim();
     const ok=op==='contains'?value.includes(expected):op==='equals'?value===expected:op==='not-empty'?!!value:false;
     if(!ok){message='Condition did not pass. Execution stopped at '+n.title+'.';break}
    }else if(n.kind==='output')setResult(value||n.value);
   }
   if(!failed)setResult(value||'Workflow completed.');
  }catch(e){failed=true;message=e instanceof Error?e.message:'Workflow failed';setResult('Execution failed: '+message)}
  setRuns(rs=>[{id:uid(),at:new Date().toLocaleString(),status:failed?'failed':'success',steps:failed?0:ordered.length,message},...rs].slice(0,30));
  setToast(failed?'Workflow failed':'Workflow ran successfully');
 };
 const connect=(target:string)=>{if(!connecting)return;if(connecting!==target&&!edges.some(e=>e.from===connecting&&e.to===target))setEdges(es=>[...es,{id:uid(),from:connecting,to:target}]);setConnecting(null)};
 const startDrag=(e:React.PointerEvent,n:NodeData)=>{if((e.target as HTMLElement).closest('button'))return;const r=(e.currentTarget.parentElement?.parentElement as HTMLElement).getBoundingClientRect();setDrag({id:n.id,dx:e.clientX-r.left-n.x*zoom,dy:e.clientY-r.top-n.y*zoom});setSelected(n.id)};
 const moveDrag=(e:React.PointerEvent)=>{if(!drag)return;const r=(e.currentTarget as HTMLElement).getBoundingClientRect();update(drag.id,{x:Math.max(0,(e.clientX-r.left-drag.dx)/zoom),y:Math.max(0,(e.clientY-r.top-drag.dy)/zoom)})};
 const pos=Object.fromEntries(nodes.map(n=>[n.id,n]));
 return <div className="app"><header className="topbar"><div className="brand"><div className="brand-icon"><Workflow size={19}/></div><div><b>eizora<span>flow</span></b><small>AUTOMATION STUDIO</small></div></div><div className="crumb">Workflows <i>/</i> <strong>Untitled workflow</strong><span className="dot"/> <small>Saved locally</small></div><div className="top-actions"><button className="ghost" onClick={()=>{navigator.clipboard?.writeText(JSON.stringify({nodes,edges},null,2));setToast('Workflow JSON copied')}}><Copy size={14}/> Export JSON</button><button className="run" onClick={run}><Play size={14} fill="currentColor"/> Run workflow</button></div></header>
 <div className="layout"><nav className="rail"><button className="rail-active"><Workflow/></button><button onClick={()=>setToast('Templates are coming soon')}><Layers3/></button><button onClick={()=>setTab('history')}><History/></button><div className="rail-fill"/><span className="avatar">E</span></nav>
 <aside className="library"><div className="eyebrow">BUILD</div><h2>Node library</h2><p className="muted">Add a building block to your workflow.</p><div className="node-list">{(['trigger','input','transform','condition','output'] as Kind[]).map(k=>{const I=meta[k].icon;return <button className="library-node" key={k} onClick={()=>add(k)}><span className="kind-icon" style={{color:meta[k].color,background:meta[k].color+'19'}}><I size={16}/></span><span><b>{meta[k].label}</b><small>{meta[k].desc}</small></span><Plus size={14}/></button>})}</div><div className="tip"><Sparkles size={16}/><div><b>Keep it flowing</b><p>Connect nodes from left to right. Every workflow starts with a trigger.</p></div></div><div className="local"><span className="dot"/> Local execution engine <small>v0.1.0</small></div></aside>
 <main className="editor"><div className="editor-head"><div><div className="eyebrow">WORKFLOW CANVAS</div><h1>Untitled workflow <Settings2 size={13}/></h1></div><div className="canvas-tools"><span><span className="dot"/> All changes saved</span><button onClick={()=>setZoom(z=>Math.max(.65,z-.1))}>−</button><small>{Math.round(zoom*100)}%</small><button onClick={()=>setZoom(z=>Math.min(1.35,z+.1))}>+</button><button onClick={()=>setZoom(1)}>Fit</button></div></div>
 <div className="canvas-wrap" onPointerMove={moveDrag} onPointerUp={()=>setDrag(null)} onPointerLeave={()=>setDrag(null)}><div className="canvas" style={{transform:'scale('+zoom+')',width:(100/zoom)+'%',height:(100/zoom)+'%'}}><svg className="wires">{edges.map(e=>{const a=pos[e.from],b=pos[e.to];if(!a||!b)return null;const x1=a.x+218,y1=a.y+62,x2=b.x,y2=b.y+62,m=(x1+x2)/2;return <path key={e.id} d={'M '+x1+' '+y1+' C '+m+' '+y1+', '+m+' '+y2+', '+x2+' '+y2} fill="none" stroke="#65779c" strokeWidth="1.7" strokeDasharray="5 4"/>})}</svg>
 {nodes.map(n=>{const I=meta[n.kind].icon;return <div className={'flow-node '+(selected===n.id?'chosen':'')} key={n.id} style={{left:n.x,top:n.y}} onPointerDown={e=>startDrag(e,n)} onClick={()=>setSelected(n.id)}><div className="node-top"><span style={{color:meta[n.kind].color}}><I size={13}/>{meta[n.kind].label}</span><button onClick={e=>{e.stopPropagation();remove(n.id)}}><X size={13}/></button></div><b>{n.title}</b><p>{n.kind==='input'||n.kind==='condition'?n.value:n.kind==='transform'?'Operation: '+n.value:n.kind==='trigger'?'Click Run to start':'Capture final result'}</p><div className="node-foot"><span>● Ready</span><small>#{n.id.slice(0,4)}</small></div><button className="port in" title="Connect input" onClick={e=>{e.stopPropagation();if(connecting)connect(n.id);else setToast('Choose an output port first')}}/><button className="port out" title="Start connection" onClick={e=>{e.stopPropagation();setConnecting(n.id);setToast('Select the next node’s input port')}}/></div>})}
 {nodes.length===0&&<div className="empty"><Workflow size={30}/><h3>Canvas is ready</h3><p>Add a trigger node to start building.</p><button className="run" onClick={()=>add('trigger')}><Plus size={14}/> Add trigger</button></div>}
 <div className="canvas-hint">Drag nodes to arrange <span>·</span> Use the ports to connect</div></div></div>
 <section className="bottom"><div className="tabs"><button className={tab==='inspector'?'active':''} onClick={()=>setTab('inspector')}><Settings2 size={14}/> Inspector</button><button className={tab==='history'?'active':''} onClick={()=>setTab('history')}><History size={14}/> Run history <small>{runs.length}</small></button><span><Activity size={13}/> Browser runtime</span></div>
 {tab==='inspector'?<div className="inspect">{chosen?<><div className="inspect-title"><span style={{color:meta[chosen.kind].color}}>{(()=>{const I=meta[chosen.kind].icon;return <I size={18}/>})()}</span><div><b>{chosen.title}</b><small>{meta[chosen.kind].label} node · {chosen.id}</small></div></div><label>Node name<input value={chosen.title} onChange={e=>update(chosen.id,{title:e.target.value})}/></label>{chosen.kind==='transform'?<label>Transformation<select value={['uppercase','lowercase','trim','reverse'].includes(chosen.value)?chosen.value:'custom'} onChange={e=>update(chosen.id,{value:e.target.value==='custom'?(chosen.value.startsWith('replace:')||chosen.value.startsWith('append:')||chosen.value.startsWith('prepend:')?chosen.value:'replace:old|new'):e.target.value})}><option value="uppercase">Uppercase</option><option value="lowercase">Lowercase</option><option value="trim">Trim whitespace</option><option value="reverse">Reverse text</option><option value="custom">Custom operation</option></select><input value={chosen.value} onChange={e=>update(chosen.id,{value:e.target.value})} placeholder="replace:old|new"/></label>:chosen.kind!=='trigger'&&<label>{chosen.kind==='input'?'Input value':chosen.kind==='condition'?'Condition rule':'Output label'}<input value={chosen.value} onChange={e=>update(chosen.id,{value:e.target.value})}/></label>}{chosen.kind==='transform'&&<small className="hint">Custom: replace:old|new · append:text · prepend:text</small>}{chosen.kind==='condition'&&<small className="hint">Rules: contains:text, equals:text, not-empty:anything</small>}<button className="delete" onClick={()=>remove(chosen.id)}><Trash2 size={13}/> Delete node</button></>:<div className="empty-inspect">Select a node on the canvas to inspect its settings.</div>}</div>:<div className="runs">{runs.length?runs.map(r=><div className="run-row" key={r.id}><span className={r.status==='success'?'success':'failure'}>{r.status==='success'?<Check size={13}/>:<X size={13}/>}</span><div><b>{r.status==='success'?'Workflow completed':'Workflow failed'}</b><small>{r.at} · {r.steps} steps</small></div><p>{r.message}</p></div>):<div className="empty-inspect">No runs yet. Run your workflow to see execution history.</div>}</div>}</section></main>
 <aside className="output"><div className="eyebrow">LIVE OUTPUT <Terminal size={14}/></div><div className="result"><div><span className="dot"/> RESULT <button onClick={()=>{navigator.clipboard?.writeText(result);setToast('Output copied')}}><Copy size={13}/></button></div><pre>{result}</pre></div><div className="summary"><b><Activity size={14}/> Execution overview</b><p><span>Workflow nodes</span><strong>{nodes.length}</strong></p><p><span>Connections</span><strong>{edges.length}</strong></p><p><span>Successful runs</span><strong>{runs.filter(r=>r.status==='success').length}</strong></p><p><span>Failed runs</span><strong>{runs.filter(r=>r.status==='failed').length}</strong></p></div><div className="runtime"><Zap size={15}/><div><b>Runs locally</b><p>Your workflow executes in this browser. No external service or API key required.</p></div></div><footer>EIZORA LABS · WE BUILD. WE IMPROVE. WE GROW.</footer></aside></div>{toast&&<div className="toast"><Check size={14}/>{toast}</div>}</div>
}