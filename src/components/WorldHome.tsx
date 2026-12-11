"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { MBlock } from "@/components/WorldViewer";
const WorldViewer = dynamic(() => import("@/components/WorldViewer"), { ssr: false });
type World = { name: string; blocks: MBlock[] };
export default function WorldHome() {
  const [world,setWorld] = useState<World|null>(null);
  const [status,setStatus] = useState<"loading"|"ready"|"empty"|"error">("loading");
  useEffect(() => {
    fetch("/api/world",{cache:"no-store"}).then(async response => {
      if(!response.ok) throw new Error("load");
      const data = await response.json();
      setWorld(data.world);
      setStatus(data.world ? "ready" : "empty");
    }).catch(()=>setStatus("error"));
  },[]);
  return <main className="home-shell">
    <header className="site-header"><a className="wordmark" href="/">my<span>earth</span><i>.</i></a><nav><a href="/admin">ADMIN</a></nav></header>
    <section className="hero-copy">
      <p className="eyebrow">A SHARED WORLD · BUILT ONE CUBE AT A TIME</p>
      <h1>{world?.name ?? "A world of your own."}</h1>
      <p className="intro">{status==="ready" ? "Explore the latest world published from MCRAFT." : "A place to explore worlds created in MCRAFT."}</p>
    </section>
    <section className="world-stage">
      {status==="ready" && world ? <>
        <WorldViewer blocks={world.blocks}/>
        <div className="stage-tag"><span className="live-dot"/> PUBLISHED WORLD <b>{world.blocks.length.toLocaleString()} CUBES</b></div>
        <div className="stage-help">DRAG TO ORBIT <span>·</span> SCROLL TO ZOOM <span>·</span> RIGHT-DRAG TO PAN</div>
      </> : <div className="empty-stage">
        {status==="loading" ? <><div className="loader"/><h2>Loading the world</h2><p>Preparing the latest published build…</p></> :
        status==="error" ? <><span className="empty-icon">!</span><h2>World unavailable</h2><p>Could not load the published world. Please try again shortly.</p></> :
        <><span className="empty-icon">◇</span><h2>The world is waiting.</h2><p>No MCRAFT world has been published yet.</p><a className="primary-link" href="/admin">Open admin upload</a></>}
      </div>}
    </section>
    <footer className="site-footer"><span>MYEARTH / WORLD VIEWER</span><span>MADE OF 1 × 1 × 1 CUBES</span></footer>
  </main>;
}