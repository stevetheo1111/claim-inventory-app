
import React, { useMemo, useState } from 'react'
import { toCSV } from '../csv'
type Item = { id:string; name:string; brand:string; age:string; condition:string; description:string; cost:number }
const conditions = ['New','Like New','Good','Fair','Poor','Damaged','Unknown'] as const
const currency = (n:number)=> isFinite(n) ? n.toLocaleString(undefined,{style:'currency',currency:'USD'}) : ''
export default function Admin(){
  const [rows,setRows] = useState<Item[]>(()=>{ try{ return JSON.parse(localStorage.getItem('rows')||'[]')}catch{return[]} })
  const [caseId,setCaseId] = useState<string>(()=> localStorage.getItem('caseId') || 'GENERAL')
  const [q,setQ] = useState(''); const [min,setMin] = useState(''); const [max,setMax] = useState('')
  const [draft,setDraft] = useState<Item>({id:'new',name:'',brand:'',age:'',condition:'Good',description:'',cost:0})
  const filtered = useMemo(()=>{
    const t = q.trim().toLowerCase(); const lo=Number(min||''); const hi=Number(max||'')
    return rows.filter(r=>{
      const match = !t ? true : [r.name,r.brand,r.age,r.condition,r.description].join(' ').toLowerCase().includes(t)
      const passLo = isFinite(lo) ? r.cost>=lo : true
      const passHi = isFinite(hi) ? r.cost<=hi : true
      return match && passLo && passHi
    })
  },[rows,q,min,max])
  const total = useMemo(()=> filtered.reduce((s,r)=>s+(r.cost||0),0),[filtered])
  function add(){ if(!draft.name.trim()) return alert('Item name is required'); setRows(prev=>[{...draft, id: crypto.randomUUID()},...prev]); setDraft({id:'new',name:'',brand:'',age:'',condition:'Good',description:'',cost:0}) }
  function del(id:string){ setRows(prev=>prev.filter(r=>r.id!==id)) }
  function exportCSV(){ const csv=toCSV(rows); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`inventory_${caseId}_${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url) }
  function copyClientLink(){ const u=new URL(window.location.href); u.pathname='/client'; u.searchParams.set('case',caseId); navigator.clipboard.writeText(u.toString()).then(()=>alert('Client link copied to clipboard:\n\n'+u.toString()),()=>prompt('Copy link:',u.toString())) }
  return (<div className="container">
    <div className="card">
      <div className="header">
        <div><div className="title">Property Claim Inventory — Admin</div><div className="sub">Columns: Item name, Brand, Age, Condition, Description, Cost</div></div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn" onClick={copyClientLink}>Create Client Link</button><button className="btn secondary" onClick={exportCSV}>Export CSV</button></div>
      </div>
      <div className="pad">
        <div className="grid-12">
          <div className="col-3"><label>Case / Claim ID<input value={caseId} onChange={e=>{setCaseId(e.target.value); localStorage.setItem('caseId',e.target.value)}}/></label></div>
          <div className="col-3"><label>Search<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search…"/></label></div>
          <div className="col-2"><label>Min $<input type="number" value={min} onChange={e=>setMin(e.target.value)}/></label></div>
          <div className="col-2"><label>Max $<input type="number" value={max} onChange={e=>setMax(e.target.value)}/></label></div>
          <div className="col-2" style={{textAlign:'right'}}><div className="muted">Total ({filtered.length} items)</div><div className="total">{currency(total)}</div></div>
        </div>
      </div>
    </div>
    <div className="card" style={{marginTop:12}}>
      <div className="pad">
        <div className="grid-12">
          <div className="col-2"><label>Item name<input value={draft.name} onChange={e=>setDraft(d=>({...d,name:e.target.value}))}/></label></div>
          <div className="col-2"><label>Brand<input value={draft.brand} onChange={e=>setDraft(d=>({...d,brand:e.target.value}))}/></label></div>
          <div className="col-2"><label>Age<input value={draft.age} onChange={e=>setDraft(d=>({...d,age:e.target.value}))} placeholder="e.g., 2 years"/></label></div>
          <div className="col-2"><label>Condition<select value={draft.condition} onChange={e=>setDraft(d=>({...d,condition:e.target.value}))}>{(conditions as readonly string[]).map(c=><option key={c} value={c}>{c}</option>)}</select></label></div>
          <div className="col-3"><label>Description<input value={draft.description} onChange={e=>setDraft(d=>({...d,description:e.target.value}))} placeholder="Model, size, serial, features…"/></label></div>
          <div className="col-1"><label>Cost ($)<input type="number" value={draft.cost} onChange={e=>setDraft(d=>({...d,cost:Number(e.target.value)||0}))}/></label></div>
        </div>
        <div style={{marginTop:10}}><button className="btn" onClick={add}>Add item</button></div>
      </div>
    </div>
    <div className="card" style={{marginTop:12}}>
      <div className="pad">
        <table><thead><tr><th>Item name</th><th>Brand</th><th>Age</th><th>Condition</th><th>Description</th><th>Cost</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.map(r=> (<tr key={r.id}><td>{r.name}</td><td>{r.brand}</td><td>{r.age}</td><td><span className="pill">{r.condition}</span></td><td style={{whiteSpace:'pre-wrap'}}>{r.description}</td><td>{currency(r.cost)}</td><td><button className="btn danger" onClick={()=>del(r.id)}>Delete</button></td></tr>))}
          {filtered.length===0 && (<tr><td colSpan={7} className="muted">No items yet.</td></tr>)}
        </tbody></table>
      </div>
      <div className="footer">Data saves in this browser. Export CSV for backup or to share with adjusters.</div>
    </div>
  </div>)
}
