import { useEffect, useMemo, useState } from "react";

function useLocalStorage(key, initial) {
  const [v, setV] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(()=>{ localStorage.setItem(key, JSON.stringify(v)); },[key,v]);
  return [v,setV];
}

export default function App() {
  const [logs, setLogs] = useLocalStorage("fitness_logs", []);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), steps: "", minutes: "", calories: "" });

  function add(e){
    e.preventDefault();
    const entry = {
      id: crypto.randomUUID(),
      date: form.date,
      steps: Number(form.steps||0),
      minutes: Number(form.minutes||0),
      calories: Number(form.calories||0),
    };
    setLogs([entry, ...logs]);
    setForm({ date: new Date().toISOString().slice(0,10), steps: "", minutes: "", calories: "" });
  }

  const totals = useMemo(()=>({
    steps: logs.reduce((s,x)=>s+x.steps,0),
    minutes: logs.reduce((s,x)=>s+x.minutes,0),
    calories: logs.reduce((s,x)=>s+x.calories,0),
  }),[logs]);

  return (
    <main style={{maxWidth:900,margin:"24px auto",padding:16,fontFamily:"system-ui"}}>
      <h1>Fitness Tracker</h1>
      <p style={{color:"#666"}}>Log daily steps, workout minutes, and calories. Data saved locally.</p>

      <form onSubmit={add} style={{display:"grid",gap:8,gridTemplateColumns:"repeat(5, 1fr)",alignItems:"end",marginTop:12}}>
        <div><label>Date</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
        <div><label>Steps</label><input type="number" min="0" value={form.steps} onChange={e=>setForm({...form,steps:e.target.value})}/></div>
        <div><label>Minutes</label><input type="number" min="0" value={form.minutes} onChange={e=>setForm({...form,minutes:e.target.value})}/></div>
        <div><label>Calories</label><input type="number" min="0" value={form.calories} onChange={e=>setForm({...form,calories:e.target.value})}/></div>
        <button type="submit">Add Log</button>
      </form>

      <section style={{display:"grid",gap:12,gridTemplateColumns:"repeat(3, 1fr)",marginTop:16}}>
        <SummaryCard label="Total Steps" value={totals.steps}/>
        <SummaryCard label="Total Minutes" value={totals.minutes}/>
        <SummaryCard label="Total Calories" value={totals.calories}/>
      </section>

      <h3 style={{marginTop:24}}>Recent Logs</h3>
      <ul style={{listStyle:"none",padding:0,display:"grid",gap:8}}>
        {logs.length===0 && <li style={{color:"#666"}}>No logs yet.</li>}
        {logs.map(l=>(
          <li key={l.id} style={{border:"1px solid #eee",borderRadius:12,padding:12,display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr auto",gap:8,alignItems:"center"}}>
            <div><b>{l.date}</b></div>
            <div>Steps: {l.steps}</div>
            <div>Minutes: {l.minutes}</div>
            <div>Calories: {l.calories}</div>
            <button onClick={()=>setLogs(logs.filter(x=>x.id!==l.id))}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function SummaryCard({label, value}) {
  return (
    <div style={{border:"1px solid #ddd",borderRadius:12,padding:16}}>
      <div style={{color:"#666"}}>{label}</div>
      <div style={{fontSize:24,fontWeight:700}}>{value}</div>
    </div>
  );
}
