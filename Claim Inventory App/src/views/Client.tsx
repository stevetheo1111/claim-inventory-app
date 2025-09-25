
import React, { useMemo, useState } from 'react'
import { toCSV } from '../csv'
type Item = { id:string; name:string; brand:string; age:string; condition:string; description:string; cost:number }
const conditions = ['New','Like New','Good','Fair','Poor','Damaged','Unknown'] as const
const currency = (n:number)=> isFinite(n) ? n.toLocaleString(undefined,{style:'currency',currency:'USD'}) : ''
export default function Client(){
  const params = new URLSearchParams(location.search)
  const caseId = params.get('case') || 'GENERAL'
  const [rows,setRows] = useState<Item[]>([])
  const [draft,setDraft] = useState<Item>({id:'new',name:'',brand:'',age:'',condition:'Good',description:'',cost:0})
  const total = useMemo(()=> rows.reduce((s,r)=>s+(r.cost||0),0),[rows])
  const [submitted,setSubmitted] = useState(false)
  function add(){ if(!draft.name.trim()) return alert('Item name is required'); setRows(prev=>[{...draft, id: crypto.randomUUID()},...prev]); setDraft({id:'new',name:'',brand:'',age:'',condition:'Good',description:'',cost:0}) }
  function del(id:string){ setRows(prev=>prev.filter(r=>r.id!==id)) }
  async function submit(){
    const csv = toCSV(rows)
    try{
      const resp = await fetch('/api/submit',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ caseId, rows, csv }) })
      if(!resp.ok) throw new Error('Server error')
      setSubmitted(true)
    }catch(e){
      const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`inventory_${caseId}.csv`; a.click(); URL.revokeObjectURL(url)
      alert('We could not reach the server. Your inventory CSV has been downloaded. Please email it to us.'); setSubmitted(true)
    }
  }
  return (<div className="container">
    <div className="card">
      <div className="header"><div><div className="title">Your Property Inventory</div><div className="sub">Case / Claim: <strong>{caseId}</strong> — Please list each item. Columns: Item name, Brand, Age, Condition, Description, Cost.</div></div></div>
      <div className="pad">
        <div className="grid-12">
          <div className="col-3"><label>Item name<input value={draft.name} onChange={e=>setDraft(d=>({...d,name:e.target.value}))} placeholder="e.g., Samsung TV"/></label></div>
          <div className="col-3"><label>Brand<input value={draft.brand} onChange={e=>setDraft(d=>({...d,brand:e.target.value}))} placeholder="e.g., Samsung"/></label></div>
          <div className="col-2"><label>Age<input value={draft.age} onChange={e=>setDraft(d=>({...d,age:e.target.value}))} placeholder="e.g., 3 years"/></label></div>
          <div className="col-2"><label>Condition<select value={draft.condition} onChange={e=>setDraft(d=>({...d,condition:e.target.value}))}>{(conditions as readonly string[]).map(c=><option key={c} value={c}>{c}</option>)}</select></label></div>
          <div className="col-1"><label>Cost ($)<input type="number" value={draft.cost} onChange={e=>setDraft(d=>({...d,cost:Number(e.target.value)||0}))}/></label></div>
          <div className="col-12"><label>Description<textarea rows={2} value={draft.description} onChange={e=>setDraft(d=>({...d,description:e.target.value}))} placeholder="Model, size, serial number, features…"/></label></div>
        </div>
        <div style={{marginTop:10, display:'flex', gap:8}}><button className="btn" onClick={add}>Add item</button></div>
      </div>
    </div>
    <div className="card" style={{marginTop:12}}>
      <div className="pad">
        <div className="muted" style={{marginBottom:8}}>Total items: {rows.length} — <span className="total">{currency(total)}</span></div>
        <table><thead><tr><th>Item name</th><th>Brand</th><th>Age</th><th>Condition</th><th>Description</th><th>Cost</th><th>Actions</th></tr></thead>
        <tbody>
          {rows.map(r=> (<tr key={r.id}><td>{r.name}</td><td>{r.brand}</td><td>{r.age}</td><td><span className="pill">{r.condition}</span></td><td style={{whiteSpace:'pre-wrap'}}>{r.description}</td><td>{currency(r.cost)}</td><td><button className="btn danger" onClick={()=>del(r.id)}>Delete</button></td></tr>))}
          {rows.length===0 && (<tr><td colSpan={7} className="muted">No items yet. Add your first item above.</td></tr>)}
        </tbody></table>
      </div>
      <div className="footer"><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn" onClick={submit}>Submit Inventory</button><button className="btn ghost" onClick={()=>{ const csv=toCSV(rows); const blob=new Blob([csv],{type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`inventory_${caseId}.csv`; a.click(); URL.revokeObjectURL(url); }}>Download CSV</button></div></div>
    </div>
    {submitted && (<div className="card" style={{marginTop:12}}><div className="pad"><div className="title" style={{fontSize:18}}>Thanks! Your inventory has been submitted.</div><div className="muted">You may close this page.</div></div></div>)}
  </div>)
}
