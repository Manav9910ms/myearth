"use client";
import { useEffect, useRef, useState } from "react";
export default function AdminPanel() {
  const [authenticated,setAuthenticated]=useState(false);
  const [checking,setChecking]=useState(true);
  const [password,setPassword]=useState("");
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [storageReady,setStorageReady]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{fetch("/api/admin/session").then(r=>r.json()).then(data=>{setAuthenticated(data.authenticated);setStorageReady(data.storageConfigured);}).catch(()=>{}).finally(()=>setChecking(false));},[]);
  async function login(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage("");
    try{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Sign in failed.");setAuthenticated(true);setPassword("");}
    catch(e){setMessage(e instanceof Error?e.message:"Sign in failed.");}finally{setBusy(false);}
  }
  async function upload(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();if(!file)return;setBusy(true);setMessage("");
    try{const form=new FormData();form.set("file",file);const r=await fetch("/api/admin/upload",{method:"POST",body:form});const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed.");setMessage(`Published “${d.name}” — ${d.cubes.toLocaleString()} cubes. The homepage now shows this world.`);setFile(null);if(input.current)input.current.value="";}
    catch(e){setMessage(e instanceof Error?e.message:"Upload failed.");}finally{setBusy(false);}
  }
  async function logout(){await fetch("/api/admin/login",{method:"DELETE"});setAuthenticated(false);setMessage("");}
  return <main className="admin-shell">
    <header className="site-header"><a className="wordmark" href="/">my<span>earth</span><i>.</i></a><a className="back-link" href="/">← VIEW HOMEPAGE</a></header>
    <section className="admin-card">
      <p className="eyebrow">MYEARTH / CONTROL ROOM</p>
      <h1>{authenticated?"Publish a world.":"Admin access."}</h1>
      <p className="admin-intro">{authenticated?"Upload an exported MCRAFT world. It becomes the public homepage experience.":"Sign in to manage the world displayed on the MyEarth homepage."}</p>
      {checking ? <p className="status-line">Checking admin session…</p> : !authenticated ? <form onSubmit={login} className="admin-form">
        <label htmlFor="admin-password">ADMIN PASSWORD</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter admin password" required/>
        <button className="primary-button" disabled={busy}>{busy?"SIGNING IN…":"SIGN IN"}</button>
      </form> : <form onSubmit={upload} className="admin-form">
        <div className={storageReady?"storage-status ready":"storage-status"}><span/> {storageReady?"CLOUD STORAGE CONNECTED":"CLOUD STORAGE NOT CONFIGURED"}</div>
        <label htmlFor="world-file">MCRAFT WORLD FILE</label>
        <input ref={input} id="world-file" type="file" accept=".mcraft,application/json" onChange={e=>setFile(e.target.files?.[0]??null)} required/>
        {file&&<p className="file-choice">Selected: {file.name} · {(file.size/1024).toFixed(1)} KB</p>}
        <button className="primary-button" disabled={busy||!file||!storageReady}>{busy?"UPLOADING…":"UPLOAD & PUBLISH WORLD"}</button>
        <button className="secondary-button" type="button" onClick={logout}>SIGN OUT</button>
      </form>}
      {message&&<p className="feedback" role="status">{message}</p>}
      <p className="admin-note">Accepted format: MCRAFT v1 · 1×1×1 cubes · maximum 12,000 cubes / 2 MB. Uploads replace the currently published world.</p>
    </section>
  </main>;
}