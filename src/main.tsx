import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const socials = [
  { name: "Twitch", detail: "live streams & chaos", url: "https://www.twitch.tv/lunekoneko", mark: "↗" },
  { name: "Twitter / X", detail: "updates & tiny thoughts", url: "https://x.com/LunekoNekoVT", mark: "𝕏" },
  { name: "TikTok", detail: "clippity clips", url: "https://www.tiktok.com/@lunekoneko", mark: "♪" },
  { name: "YouTube", detail: "videos & stream bits", url: "https://www.youtube.com/@LunekoNekoVT", mark: "▶" },
  { name: "Instagram", detail: "art & life snapshots", url: "https://www.instagram.com/lunekoneko/", mark: "◎" },
  { name: "VGen", detail: "commissions & creations", url: "https://vgen.co/lunekoneko", mark: "✳" },
  { name: "Carrd", detail: "all the important links", url: "https://lunekoneko.carrd.co/", mark: "♡" },
  { name: "Discord", detail: "come hang out with the community", url: "https://discord.com/invite/ggXEdbxEDQ", mark: "◉" },
];
const phases = ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"];
const emotes = [":3", "=^･ω･^=", "(っ´∀｀)っ", "nya~", "ฅ^•ﻌ•^ฅ", "✦"];

type CommunityPost = { id: string; kind: "fanart" | "kindword"; name: string | null; message: string; image_url: string | null; created_at: string };

const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;
const COMMUNITY_READY = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function loadPosts(): Promise<CommunityPost[]> {
  if (!COMMUNITY_READY) return [];
  const response = await fetch(`${SUPABASE_URL}/rest/v1/lune_submissions?select=id,kind,name,message,image_url,created_at&approved=eq.true&order=created_at.desc&limit=30`, {
    headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw new Error("The community board couldn't load just now.");
  return response.json();
}

function App() {
  const [phase, setPhase] = useState(1);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hello, setHello] = useState("goood meowwwning");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [postType, setPostType] = useState<"fanart" | "kindword">("fanart");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [floaties, setFloaties] = useState<Array<{ id: number; x: number; y: number; face: string }>>([]);
  const [nextId, setNextId] = useState(0);
  const [birthdayOpen, setBirthdayOpen] = useState(true);
  const [birthdayMode, setBirthdayMode] = useState<"write" | "read">("write");
  const [birthdayName, setBirthdayName] = useState("");
  const [birthdayMessage, setBirthdayMessage] = useState("");
  const [birthdayWishes, setBirthdayWishes] = useState<CommunityPost[]>([]);
  const [birthdaySending, setBirthdaySending] = useState(false);
  const [birthdayNotice, setBirthdayNotice] = useState("");


  useEffect(() => {
    const hour = new Date().getHours();
    setHello(hour < 11 ? "goood meowwwning" : hour < 17 ? "goood affternoon" : hour < 22 ? "heyyy, good evening" : "goood nyyyight…");
    if (COMMUNITY_READY) loadPosts().then(setPosts).catch(() => setNotice("The community board is taking a tiny nap. Try again later!"));
  }, []);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const birthdayToday = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()) === "2026-12-02";
  async function loadBirthdayWishes(): Promise<CommunityPost[]> {
    if (!COMMUNITY_READY) return [];
    const start = "2026-12-01T23:00:00.000Z";
    const end = "2026-12-02T23:00:00.000Z";
    const response = await fetch(`${SUPABASE_URL}/rest/v1/lune_submissions?select=id,kind,name,message,image_url,created_at&kind=eq.kindword&approved=eq.true&created_at=gte.${start}&created_at=lt.${end}&order=created_at.desc&limit=200`, {
      headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (!response.ok) throw new Error("The birthday guestbook couldn't load right now.");
    return response.json();
  }

  useEffect(() => { if (birthdayToday) loadBirthdayWishes().then(setBirthdayWishes).catch(() => setBirthdayNotice("The guestbook is having a little nap. Try refreshing.")); }, [birthdayToday]);

  async function submitBirthdayWish(event: React.FormEvent) {
    event.preventDefault();
    if (!COMMUNITY_READY) { setBirthdayNotice("The guestbook needs its shared Supabase connection before wishes can be saved."); return; }
    if (!birthdayMessage.trim()) return;
    setBirthdaySending(true);
    setBirthdayNotice("");
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/lune_submissions`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ kind: "kindword", name: birthdayName.trim() || "a moon friend", message: birthdayMessage.trim().slice(0, 500), image_url: null, approved: true }),
      });
      if (!response.ok) throw new Error("Your wish couldn't be saved. Please try again.");
      const updated = await loadBirthdayWishes();
      setBirthdayWishes(updated);
      setBirthdayName("");
      setBirthdayMessage("");
      setBirthdayMode("read");
      setBirthdayOpen(false);
    } catch (error) {
      setBirthdayNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBirthdaySending(false);
    }
  }

  function startBalloonDrag(event: React.PointerEvent<HTMLButtonElement>) {
    const balloon = event.currentTarget;
    event.preventDefault();
    balloon.setPointerCapture(event.pointerId);
    balloon.dataset.startX = String(event.clientX);
    balloon.dataset.startY = String(event.clientY);
    balloon.dataset.baseX = String(parseFloat(balloon.style.getPropertyValue("--drag-x")) || 0);
    balloon.dataset.baseY = String(parseFloat(balloon.style.getPropertyValue("--drag-y")) || 0);
    balloon.classList.add("is-dragging");
  }

  function moveBalloon(event: React.PointerEvent<HTMLButtonElement>) {
    const balloon = event.currentTarget;
    if (!balloon.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - Number(balloon.dataset.startX || 0) + Number(balloon.dataset.baseX || 0);
    const dy = event.clientY - Number(balloon.dataset.startY || 0) + Number(balloon.dataset.baseY || 0);
    balloon.style.setProperty("--drag-x", `${dx}px`);
    balloon.style.setProperty("--drag-y", `${dy}px`);
  }

  function endBalloonDrag(event: React.PointerEvent<HTMLButtonElement>) {
    const balloon = event.currentTarget;
    if (balloon.hasPointerCapture(event.pointerId)) balloon.releasePointerCapture(event.pointerId);
    balloon.classList.remove("is-dragging");
  }

  function nudgeBalloon(event: React.KeyboardEvent<HTMLButtonElement>) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const balloon = event.currentTarget;
    const x = parseFloat(balloon.style.getPropertyValue("--drag-x")) || 0;
    const y = parseFloat(balloon.style.getPropertyValue("--drag-y")) || 0;
    balloon.style.setProperty("--drag-x", `${x + step[0]}px`);
    balloon.style.setProperty("--drag-y", `${y + step[1]}px`);
  }


  function sprinkle(event: React.MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a,button,input,textarea,select,label")) return;
    const id = nextId;
    setNextId((n) => n + 1);
    setFloaties((old) => [...old, { id, x: event.clientX, y: event.clientY, face: emotes[Math.floor(Math.random() * emotes.length)] }]);
    window.setTimeout(() => setFloaties((old) => old.filter((item) => item.id !== id)), 1450);
  }

  async function submitPost(event: React.FormEvent) {
    event.preventDefault();
    if (!COMMUNITY_READY) { setNotice("Community posting is not connected yet. The site owner needs to finish the setup in README first."); return; }
    if (!message.trim()) return;
    if (postType === "fanart" && !file) { setNotice("Please add an image for your fan art post!"); return; }
    if (file && (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024)) { setNotice("Please choose an image under 8 MB."); return; }
    setSending(true); setNotice("");
    try {
      let imageUrl: string | null = null;
      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = `${crypto.randomUUID()}-${safeName}`;
        const upload = await fetch(`${SUPABASE_URL}/storage/v1/object/lune-community/${path}`, {
          method: "POST",
          headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": file.type, "x-upsert": "false" },
          body: file,
        });
        if (!upload.ok) throw new Error("Image upload didn't work. Please try a different image.");
        imageUrl = `${SUPABASE_URL}/storage/v1/object/public/lune-community/${path}`;
      }
      const insert = await fetch(`${SUPABASE_URL}/rest/v1/lune_submissions`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ kind: postType, name: name.trim() || null, message: message.trim().slice(0, 500), image_url: imageUrl, approved: true }),
      });
      if (!insert.ok) throw new Error("Your post couldn't be sent. Please try again in a moment.");
      setName(""); setMessage(""); setFile(null);
      const input = document.getElementById("community-file") as HTMLInputElement | null;
      if (input) input.value = "";
      const updatedPosts = await loadPosts();
      setPosts(updatedPosts);
      setNotice("Your transmission is live on the wall! Thank youuu ♡");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Try again?");
    } finally { setSending(false); }
  }

  return <main onClick={sprinkle}>
    <div className="starfield" aria-hidden="true" />
    <header className="nav">
      <a className="brand" href="#home">LUNEKO <span>NEKO</span><i>☾</i></a>
      <nav><a href="#lore">the lore</a><a href="#streams">stream vibes</a><a href="#community">community</a><a href="#frequencies">find me</a></nav>
      <div className="nav-actions"><button className="theme-toggle" onClick={() => setTheme((current) => current === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}><span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span><small>{theme === "light" ? "night mode" : "day mode"}</small></button><a className="nav-live" href="https://www.twitch.tv/lunekoneko" target="_blank" rel="noreferrer"><b /> visit twitch ↗</a></div>
    </header>

    <section className="hero" id="home">
      <div className="hero-copy">
        {birthdayToday && <div className="birthday-sky" aria-label="Birthday balloons — drag them around the screen"><span className="birthday-confetti confetti-1" aria-hidden="true">✦</span><span className="birthday-confetti confetti-2" aria-hidden="true">♡</span><span className="birthday-confetti confetti-3" aria-hidden="true">✧</span><span className="birthday-confetti confetti-4" aria-hidden="true">✦</span>{Array.from({ length: 18 }, (_, index) => index + 1).map((number) => <button key={number} type="button" className={`sky-balloon sky-balloon-${number}`} aria-label={`Move balloon ${number}; use arrow keys to nudge`} title="Drag me!" onPointerDown={startBalloonDrag} onPointerMove={moveBalloon} onPointerUp={endBalloonDrag} onPointerCancel={endBalloonDrag} onKeyDown={nudgeBalloon}/>)}</div>}
        <div className="eyebrow"><span>✦</span> TRANSMISSION RECEIVED · EARTH SECTOR <span>✦</span></div>
        <p className="greeting">{hello}, earthlings!</p>
        <h1>LOST IN<br/><em>MOONLIGHT.</em></h1>
        <p className="hero-desc">a lunar explorer, a slightly glitched landing, and one very silly space catgirl. you've found Lune's little corner of the universe. come hang out, nya~</p>
        <div className="hero-buttons"><a className="btn btn-bright" href="https://www.twitch.tv/lunekoneko" target="_blank" rel="noreferrer">☾ catch me on twitch <span>↗</span></a><a className="btn btn-ghost" href="#lore">explore my lore ↓</a></div>
        <div className="hero-meta"><span>✧ SELF-PRODUCED VTUBER</span><span>✧ ARTIST IN TRAINING</span><span>✧ SPACE CAT ENTITY</span></div>
      </div>
      <div className="moon-scene">
        <div className="orbit orbit-a"/><div className="orbit orbit-b"/>
        <button className={`big-moon phase-${phase}`} onClick={() => setPhase((p) => (p + 1) % 8)} aria-label="Change moon phase"><span/></button>
        <div className="moon-tag">CLICK TO TUNE THE MOON <b>↗</b><small>{phases[phase]}</small></div>
        <span className="planet planet-a">✦</span><span className="planet planet-b">✧</span><span className="planet planet-c">·</span>
        <div className="moon-stamp">LUNAR<br/>SIGNAL<br/><strong>№ 07</strong></div>
      </div>
      <div className="hero-bottom"><span>∘☽•····························•✦</span><span>SCROLL TO EXPLORE ↓</span></div>
    </section>

    <section className="lore section" id="lore">
      <div className="section-head"><span>01 / THE INCIDENT</span><span>✦ FIELD NOTES FROM EARTH ✦</span></div>
      <div className="lore-grid">
        <div><p className="kicker">sooo... funny story</p><h2>ONE SMALL<br/>STEP FOR CAT.<br/><em>ONE BIG GLITCH.</em></h2></div>
        <div className="lore-copy"><p className="dropcap">Lune was a lunar spirit explorer, peacefully drifting between stars… until a rather unfortunate landing glitch sent her straight to Earth.</p><p>Now she's stuck in a hybrid space-catgirl body, trying to repair her transmission frequencies one stream at a time. The signal gets a little fuzzy, the games get a little chaotic, and the meows? Those are perfectly intentional.</p><p className="handwrite">mission status: still figuring it out, nya~ ♡</p></div>
      </div>
      <div className="signal-strip"><span>ORIGIN <b>THE MOON</b></span><span>STATUS <b>EARTH-BOUND</b></span><span>SPECIES <b>LUNAR CATGIRL</b></span><span>MISSION <b>RESTORE SIGNAL</b></span></div>
    </section>

    <section className="streams section" id="streams">
      <div className="section-head"><span>02 / ON THE FREQUENCY</span><span>✦ WHAT'S HAPPENING ON STREAM ✦</span></div>
      <div className="stream-title"><h2>COZY CHAOS<br/><em>& PIXEL NOSTALGIA.</em></h2><p>pull up a comfy chair. the controller is charged (probably).</p></div>
      <div className="stream-grid">
        <article className="stream-card art-card"><span className="card-index">01 / CREATE</span><div className="card-icon">✎</div><h3>COMFY ART<br/>SESSIONS</h3><p>sketches, doodles, learning as i go & making little worlds one layer at a time.</p><span className="card-foot">ART MODE: ON ♡</span></article>
        <article className="stream-card retro-card"><span className="card-index">02 / REWIND</span><div className="card-icon">▣</div><h3>PS2 & DS<br/>NOSTALGIA</h3><p>dusting off old favourites and chasing that unmistakable retro-game feeling.</p><span className="card-foot">MEMORY CARD FOUND</span></article>
        <article className="stream-card explore-card"><span className="card-index">03 / DISCOVER</span><div className="card-icon">⌕</div><h3>HIDDEN<br/>GEM HUNT</h3><p>new games, weird games, your recommendations. let's find our next obsession.</p><span className="card-foot">SUGGEST A GAME!</span></article>
        <article className="stream-card wow-card"><span className="card-index">04 / TRYHARD</span><div className="card-icon">⚔</div><h3>WOW<br/>QUESTS</h3><p>occasionally locking in on WoW. en español? seguramente xdd.</p><span className="card-foot">AGGRO ACQUIRED</span></article>
      </div>
    </section>

    <section className="creator section">
      <div className="creator-orb">✧<span>MAKE<br/> & MAGIC</span></div>
      <div><div className="section-head"><span>03 / BEHIND THE AVATAR</span><span>✦ DIY SPACE STATION ✦</span></div><p className="kicker">made by these paws</p><h2>THE CAT, THE ARTIST<br/>& THE <em>RIGGING.</em></h2><p>I'm a self-produced VTuber, newbie artist and rigger, and a future animation student! This little space-cat project is a work in progress, built with curiosity, late nights, and a whole lot of trial and error.</p><p className="handwrite">learning, creating, and meowing through it all <span className="cat-signoff">=^･ω･^=</span></p></div>
    </section>

    <section className="community section" id="community">
      <div className="section-head"><span>04 / THE CONSTELLATION</span><span>✦ MADE OF YOU ✦</span></div>
      <div className="community-heading"><div><p className="kicker">a little love from earth</p><h2>THE <em>COMMUNITY</em><br/>GARDEN.</h2></div><p>fan creations, sweet messages, and tiny reminders that the signal reaches further than the moon. ♡</p></div>
      <div className="community-layout">
        <div className="community-board">
          <div className="board-top"><span>✧ TRANSMISSION WALL</span><span>APPROVED SIGNALS ONLY</span></div>
          {posts.length ? <div className="post-grid">{posts.map(post=><article className="community-post" key={post.id}>{post.image_url && <img src={post.image_url} alt={post.message || "Community fan art"} loading="lazy" />}<span className="post-kind">{post.kind === "fanart" ? "✿ FAN ART" : "♡ KIND WORDS"}</span><p>{post.message}</p>{post.name && <small>— {post.name}</small>}</article>)}</div> : <div className="board-empty"><span>☾</span><h3>THE WALL IS WAITING FOR STARS.</h3><p>{COMMUNITY_READY ? "No approved transmissions yet. Yours could be the first!" : "The community board is being calibrated. The owner needs to connect its shared gallery before posts can appear here."}</p><div className="empty-stars">✦　·　✧　·　✦</div></div>}
          <div className="board-bottom">END OF TRANSMISSION <span>✦ LUNEKO NEKO ✦</span></div>
        </div>
        <form className="submit-card" onSubmit={submitPost}>
          <div className="submit-head"><span>✧ SEND A TRANSMISSION</span><span>♡</span></div>
          <h3>LEAVE A LITTLE<br/><em>SOMETHING.</em></h3>
          <p>made some art? have a kind word? send it over, earthling!</p>
          <div className="type-switch"><button type="button" className={postType==="fanart"?"selected":""} aria-pressed={postType==="fanart"} onClick={()=>{setPostType("fanart");setFile(null);const input=document.getElementById("community-file") as HTMLInputElement | null;if(input)input.value="";}}>✿ fan art</button><button type="button" className={postType==="kindword"?"selected":""} aria-pressed={postType==="kindword"} onClick={()=>{setPostType("kindword");setFile(null);const input=document.getElementById("community-file") as HTMLInputElement | null;if(input)input.value="";}}>♡ nice words</button></div>
          <label className="field-label">NAME <span>(optional)</span><input value={name} onChange={e=>setName(e.target.value)} maxLength={40} placeholder="mystery moon person"/></label>
          <label className="field-label">MESSAGE<textarea value={message} onChange={e=>setMessage(e.target.value)} maxLength={500} rows={3} placeholder={postType==="fanart"?"tell Lune about your creation...":"send Lune a little encouragement..."} required/></label>
          {postType==="fanart" && <label className="upload-box" htmlFor="community-file"><span>＋</span><b>{file ? file.name : "ATTACH YOUR ARTWORK"}</b><small>IMAGE FILE · MAX 8 MB · JPG, PNG, GIF, WEBP</small><input id="community-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={e=>setFile(e.target.files?.[0] || null)}/></label>}
          <button className="btn btn-bright send-btn" type="submit" disabled={sending}>{sending ? "SENDING SIGNAL..." : "SEND TO THE MOON  ↗"}</button>
          <small className="moderation-note">Posts appear on the wall automatically. Please only share kind messages and art you made or have permission to post.</small>
          {notice && <p className="notice" role="status">{notice}</p>}
        </form>
      </div>
    </section>

    <section className="socials section" id="frequencies">
      <div className="section-head"><span>05 / SATELLITE FREQUENCIES</span><span>✦ SIGNAL FOUND ✦</span></div>
      <div className="social-heading"><h2>FIND ME<br/><em>OUT THERE.</em></h2><p>connect with Lune outside the forest! drop a follow to catch all the silly clips, art and life updates. (っ´∀｀)っ</p></div>
      <div className="social-grid">{socials.map((s,i)=><a className="social-link" href={s.url} target="_blank" rel="noreferrer" key={s.name}><span className="social-number">0{i+1}</span><span className={`social-mark social-${s.name.toLowerCase().replace(/[^a-z]/g,"")}`} aria-hidden="true">{s.name === "Discord" ? <svg viewBox="0 0 24 24"><path d="M19.7 5.2a18 18 0 0 0-4.4-1.4l-.5 1a16 16 0 0 0-5.6 0l-.5-1a18 18 0 0 0-4.4 1.4C1.5 9.3.7 13.3 1.1 17.2a18 18 0 0 0 5.4 2.7l1.2-2a11 11 0 0 1-1.9-.9l.5-.4a12.5 12.5 0 0 0 11.4 0l.5.4a11 11 0 0 1-1.9.9l1.2 2a18 18 0 0 0 5.4-2.7c.5-4.5-.8-8.5-3.2-12zM8.8 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.4 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg> : s.mark}</span><span className="social-name">{s.name}<small>{s.detail}</small></span><span className="social-arrow">↗</span></a>)}</div>
    </section>

    <footer className="footer"><a className="brand" href="#home">LUNEKO <span>NEKO</span><i>☾</i></a><p>transmission ending… until next time, nya~</p><span className="footer-code">MADE WITH MOONLIGHT & CAT HAIR · (=^･ω･^=)</span><a className="back-top" href="#home">BACK TO ORBIT ↑</a></footer>
    {birthdayToday && !birthdayOpen && <button className="birthday-reopen" type="button" onClick={()=>{setBirthdayMode("read");setBirthdayOpen(true);}}>♡ READ LUNE'S BIRTHDAY WISHES ({birthdayWishes.length})</button>}
    {birthdayToday && birthdayOpen && <div className="birthday-overlay" role="dialog" aria-modal="true" aria-labelledby="birthday-title">
      <div className="birthday-window">
        <button className="birthday-close" type="button" aria-label="Close birthday celebration" onClick={()=>setBirthdayOpen(false)}>×</button>
        <div className="birthday-window-top"><span>✦ SPECIAL TRANSMISSION · 02.12.2026 ✦</span><span>EARTH TO LUNE</span></div>
        <div className="birthday-window-content">
          <div className="birthday-art-frame">
            <div className="birthday-art-placeholder"><span>☾</span><b>LUNE'S ARTWORK</b><small>Her birthday picture is loading from the moon station…</small></div><img src="/birthday.png" alt="Lune's birthday artwork" onLoad={e=>{const placeholder=e.currentTarget.previousElementSibling as HTMLElement | null;if(placeholder)placeholder.style.display="none";}} onError={e=>{e.currentTarget.style.display="none";}} />
          </div>
          <div className="birthday-copy">
            <p className="birthday-kicker">today, the whole universe celebrates you</p>
            <h2 id="birthday-title">HAPPY<br/><em>BIRTHDAY,</em><br/>LUNE! <span>♡</span></h2>
            <p className="birthday-subtitle">A little corner of the internet, filled with love from your community.</p>
            <div className="birthday-tabs"><button type="button" className={birthdayMode==="write"?"active":""} onClick={()=>setBirthdayMode("write")}>LEAVE A WISH</button><button type="button" className={birthdayMode==="read"?"active":""} onClick={()=>setBirthdayMode("read")}>READ WISHES ({birthdayWishes.length})</button></div>
            {birthdayMode==="write" ? <form className="birthday-wish-form" onSubmit={submitBirthdayWish}>
              <label>YOUR NAME <span>(or stay mysterious)</span><input value={birthdayName} onChange={e=>setBirthdayName(e.target.value)} maxLength={40} placeholder="your name / nickname"/></label>
              <label>A LITTLE WISH FOR LUNE<textarea value={birthdayMessage} onChange={e=>setBirthdayMessage(e.target.value)} maxLength={500} rows={3} placeholder="write something lovely..." required/></label>
              <button className="birthday-submit" type="submit" disabled={birthdaySending}>{birthdaySending?"SENDING YOUR WISH...":"SEND YOUR WISH ♡"}</button>
              {birthdayNotice && <p className="birthday-notice" role="status">{birthdayNotice}</p>}
              <small className="birthday-privacy">Your name and wish will be visible on the public birthday guestbook.</small>
            </form> : <div className="birthday-wish-list">
              {birthdayWishes.length ? birthdayWishes.map(wish=><article key={wish.id}><p>“{wish.message}”</p><small>— {wish.name || "a moon friend"}</small></article>) : <p className="birthday-empty">{COMMUNITY_READY?"The guestbook is waiting for its first wishes.":"The shared guestbook is not connected yet."}</p>}
              <button type="button" onClick={()=>setBirthdayMode("write")}>WRITE A WISH ↗</button>
            </div>}
          </div>
        </div>
        <div className="birthday-window-footer"><span>MADE WITH MOONLIGHT & LOTS OF LOVE</span><span>✦ ☾ ✦</span></div>
      </div>
    </div>}
    {floaties.map(item=><span className="floaty" key={item.id} style={{left:item.x,top:item.y}}>{item.face}</span>)}
  </main>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
