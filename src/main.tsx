import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const faces = [":3", " =^･ω･^=", "(｡•̀ᴗ-)✧", "(っ´∀｀)っ", "nya~", "♡"];
const notes = [
  { date: "little reminder", text: "hydrate, stretch those ears, and be nice to yourself, okay? ♡" },
  { date: "tiny thought", text: "the moon is just a night-light for people who stay up too late." },
  { date: "important research", text: "streamer science: 70% cozy vibes, 20% meowing, 10% actually knowing what i'm doing." },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "goood meowwwning";
  if (hour < 17) return "goood affternoon";
  if (hour < 22) return "heyyy, good evening";
  return "goood nyyyight…";
}

function App() {
  const [hello, setHello] = useState(greeting);
  const [phase, setPhase] = useState(0);
  const [radioOn, setRadioOn] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestMessage, setGuestMessage] = useState("");
  const [guests, setGuests] = useState<Array<{ name: string; message: string; time: string }>>(() => {
    try { return JSON.parse(localStorage.getItem("lune-guestbook") || "[]"); } catch { return []; }
  });
  const [floaties, setFloaties] = useState<Array<{ id: number; x: number; y: number; face: string }>>([]);
  const [nextId, setNextId] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setHello(greeting()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem("lune-guestbook", JSON.stringify(guests));
  }, [guests]);

  const moonNames = useMemo(() => ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"], []);
  const moonGlyphs = ["●", "☽", "◐", "◕", "○", "◕", "◑", "◔"];

  function sprinkle(event: React.MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("button, a, input, textarea, form")) return;
    const id = nextId;
    setNextId((n) => n + 1);
    setFloaties((items) => [...items, { id, x: event.clientX, y: event.clientY, face: faces[Math.floor(Math.random() * faces.length)] }]);
    window.setTimeout(() => setFloaties((items) => items.filter((item) => item.id !== id)), 1500);
  }

  function signGuestbook(event: React.FormEvent) {
    event.preventDefault();
    const name = guestName.trim();
    const message = guestMessage.trim();
    if (!name || !message) return;
    setGuests((items) => [{ name: name.slice(0, 24), message: message.slice(0, 160), time: new Date().toLocaleDateString() }, ...items].slice(0, 12));
    setGuestName("");
    setGuestMessage("");
  }

  return (
    <main onClick={sprinkle}>
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="wordmark" href="#home">lune<span>☾</span></a>
        <nav aria-label="Main navigation">
          <a href="#about">about</a><a href="#little-things">little things</a><a href="#guestbook">guestbook</a>
        </nav>
        <span className="status"><i /> somewhere online</span>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow">✦ LUNE'S MOONLIT STREAM DEN · ฅ^•ﻌ•^ฅ ✦</p>
          <h1>{hello}<span className="period">.</span></h1>
          <p className="intro">i'm Lune!! your local moonlit catgirl streamer ♡ come hang out, say meow, and stay a lil while nya~</p>
          <div className="hero-actions">
            <a className="button primary" href="#about">come say hii <span>↗</span></a>
            <button className="button quiet" onClick={() => setRadioOn((v) => !v)}>{radioOn ? "♫ radio playing" : "♫ turn on the radio"}</button>
          </div>
          <p className="tiny-note">currently: buffering? nooo just chasing moonbeams ♡</p>
        </div>
        <div className="moon-wrap">
          <button className="moon-button" onClick={() => setPhase((p) => (p + 1) % 8)} aria-label="Change the moon phase">
            <span className="moon">{moonGlyphs[phase]}</span>
            <span className="moon-orbit orbit-one" /><span className="moon-orbit orbit-two" />
          </button>
          <span className="moon-caption">tap the moon · {moonNames[phase]}</span>
          <span className="spark spark-a">✧</span><span className="spark spark-b">·</span><span className="spark spark-c">✦</span>
        </div>
        <div className="hero-bottom"><span>✳ EST. whenever</span><span>made with a little bit of whimsy</span><span>scroll for more ↓</span></div>
      </section>

      <section className="about section" id="about">
        <div className="section-label"><span>01 / hello there</span><span>✧</span></div>
        <div className="about-grid">
          <div><p className="script">oh, hiiii!</p><h2>your favourite<br />moonlit <em>catgirl.</em></h2></div>
          <div className="about-text"><p>i'm Lune — catgirl streamer, professional daydreamer, occasional sleepy kitty, and collector of shiny little things.</p><p>this is my tiny corner between streams! expect cozy chaos, moon thoughts, games, silly updates, and the occasional nya. make yourself comfy, okay?</p><span className="signature">stay soft, okay? ♡</span></div>
        </div>
        <div className="traits"><span>✦ cozy streams</span><span>✦ late-night games</span><span>✦ cat ears always on</span><span>✦ moon watching</span></div>
      </section>

      <section className="little section" id="little-things">
        <div className="section-label"><span>02 / scattered thoughts</span><span>✧</span></div>
        <div className="little-heading"><h2>little <em>things.</em></h2><p>stream break thoughts & tiny meow-sized updates.</p></div>
        <div className="note-grid">
          {notes.map((note, i) => <article className={`note note-${i + 1}`} key={note.date}><span className="note-pin">✦</span><p className="note-date">{note.date}</p><p>{note.text}</p><span className="note-mark">{["☾", "✿", "♡"][i]}</span></article>)}
        </div>
        <div className="radio-card"><div className="radio-icon">♫</div><div><span className="eyebrow">Lune's tiny radio</span><h3>{radioOn ? "the vibes are on" : "a little quiet in here"}</h3><p>{radioOn ? "imagine a soft playlist playing in the background. very cozy. very important." : "a tiny pretend radio for cozy stream intermissions."}</p></div><span className={radioOn ? "equalizer active" : "equalizer"}><i /><i /><i /><i /><i /></span></div>
      </section>

      <section className="guestbook section" id="guestbook">
        <div className="section-label"><span>03 / leave a tiny trace</span><span>✧</span></div>
        <div className="guest-layout">
          <div><p className="script">you made it!</p><h2>the <em>guestbook.</em></h2><p className="guest-intro">leave a little hello, a silly thought, or a tiny drawing made of punctuation. be kind to the next person, pls ♡</p></div>
          <form className="guest-form" onSubmit={signGuestbook}>
            <label>your name<input value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={24} placeholder="mystery moon person" required /></label>
            <label>a little message<textarea value={guestMessage} onChange={(e) => setGuestMessage(e.target.value)} maxLength={160} placeholder="goood meowwwning!! :3" rows={3} required /></label>
            <button className="button primary" type="submit">sign the book <span>♡</span></button>
            <span className="form-note">saved on this device · max 160 characters</span>
          </form>
        </div>
        <div className="guest-list">{guests.length === 0 ? <p className="empty-note">no notes yet… be the first little star? ✧</p> : guests.map((guest, i) => <article className="guest-entry" key={i}><span className="guest-star">✧</span><div><p>{guest.message}</p><span>— {guest.name} · {guest.time}</span></div></article>)}</div>
      </section>

      <footer><a className="wordmark" href="#home">lune<span>☾</span></a><p>that's all for nowww, nya~ drink some water and be pawsitive ♡</p><div className="socials"><a href="https://twitch.tv/" target="_blank" rel="noreferrer">twitch ↗</a><a href="https://youtube.com/" target="_blank" rel="noreferrer">youtube ↗</a><a href="https://discord.com/" target="_blank" rel="noreferrer">discord ↗</a></div><small>© {new Date().getFullYear()} Lune · made under the same moon</small></footer>

      {floaties.map((item) => <span className="floaty" key={item.id} style={{ left: item.x, top: item.y }}>{item.face}</span>)}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
