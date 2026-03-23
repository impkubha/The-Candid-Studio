import { useState, useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────────────────────
   DESIGN TOKENS  — "Editorial Monochrome + Warm Amber"
───────────────────────────────────────────────────────── */
const T = {
  bg:     "#0B0B0B",
  bg1:    "#111111",
  bg2:    "#161616",
  bg3:    "#1E1E1E",
  border: "rgba(255,255,255,0.07)",
  amber:  "#D4A853",
  amber2: "#F0C870",
  amberD: "#A07830",
  text:   "#F0EBE1",
  text2:  "rgba(240,235,225,0.52)",
  text3:  "rgba(240,235,225,0.22)",
  red:    "#C0392B",
  green:  "#27AE60",
  serif:  "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
  sans:   "'Outfit', 'DM Sans', system-ui, sans-serif",
};

/* ─────────────────────────────────────────────────────────
   STORAGE
───────────────────────────────────────────────────────── */
const K = { ph:"cs3_ph", tm:"cs3_tm", rv:"cs3_rv", pr:"cs3_pr", bk:"cs3_bk", ct:"cs3_ct" };
const load = async (k, seed) => { try { const r = await window.storage.get(k); return r ? JSON.parse(r.value) : seed; } catch { return seed; } };
const save = async (k, v) => { try { await window.storage.set(k, JSON.stringify(v)); } catch {} };
const uid  = () => Math.random().toString(36).slice(2, 9);
const now  = () => new Date().toISOString().slice(0, 10);

/* ─────────────────────────────────────────────────────────
   FILE → BASE64
───────────────────────────────────────────────────────── */
const toBase64 = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload  = () => res(r.result);
  r.onerror = () => rej(new Error("read failed"));
  r.readAsDataURL(file);
});

/* ─────────────────────────────────────────────────────────
   SEED DATA
───────────────────────────────────────────────────────── */
const SEED = {
  ph: [
    { id:"p1", src:"https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=85", cat:"Wedding",   title:"Golden Vows",        featured:true  },
    { id:"p2", src:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=85", cat:"Event",     title:"Corporate Summit",   featured:false },
    { id:"p3", src:"https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=900&q=85", cat:"Portrait",  title:"Natural Light",      featured:true  },
    { id:"p4", src:"https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900&q=85", cat:"Aerial",    title:"City Skyline",       featured:false },
    { id:"p5", src:"https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?w=900&q=85", cat:"Food",      title:"Culinary Art",       featured:true  },
    { id:"p6", src:"https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=900&q=85", cat:"Wedding",   title:"Sacred Moments",     featured:false },
    { id:"p7", src:"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=85", cat:"Travel",    title:"Journey Begins",     featured:false },
    { id:"p8", src:"https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=85", cat:"Corporate", title:"Business Portrait",  featured:false },
  ],
  tm: [
    { id:"t1", name:"Rajan Katuwal", role:"Lead Photographer",  photo:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80", bio:"Founder. 10+ years capturing life's most meaningful moments." },
    { id:"t2", name:"Ujwal Bhatta",  role:"Videographer",       photo:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80", bio:"Cinematic specialist in weddings and events." },
    { id:"t3", name:"Amir Rai",      role:"Creative Director",  photo:"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80", bio:"Shaping the studio's artistic vision and direction." },
    { id:"t4", name:"Anil Koirala",  role:"Drone Operator",     photo:"https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&q=80", bio:"Certified drone pilot for breathtaking aerial shots." },
  ],
  rv: [
    { id:"r1", name:"Sarah M.",        text:"The photos look amazing — lighting and colors are perfect. We'll definitely book you again for our next event!", stars:5, approved:true,  date:"2024-11-15" },
    { id:"r2", name:"Ahmed Al-Rashid", text:"Incredibly talented team. The way you captured every detail was beyond our expectations. Truly grateful.",        stars:5, approved:true,  date:"2024-12-01" },
    { id:"r3", name:"Priya Sharma",    text:"Professional, creative and warm. Our wedding photos are breathtaking. Thank you for making us feel special.",     stars:5, approved:true,  date:"2024-12-20" },
  ],
  pr: [
    { id:"pr1", title:"Royal Wedding — Dubai",   cat:"Wedding",   img:"https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=85", desc:"A 3-day royal celebration captured with cinematic grandeur.",  year:"2024" },
    { id:"pr2", title:"TechCorp Annual Summit",  cat:"Corporate", img:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=85", desc:"Full coverage for 500+ attendees across two venues.",          year:"2024" },
    { id:"pr3", title:"Himalayan Travel Series", cat:"Travel",    img:"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=85", desc:"A stunning visual journey through Nepal's landscapes.",        year:"2023" },
  ],
  bk: [],
  ct: [],
};

/* ─────────────────────────────────────────────────────────
   SHARED MICRO COMPONENTS
───────────────────────────────────────────────────────── */
function useInView(t = 0.1) {
  const ref = useRef(null); const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: t });
    o.observe(el); return () => o.disconnect();
  }, [t]);
  return [ref, v];
}
function Reveal({ children, delay = 0 }) {
  const [ref, v] = useInView();
  return <div ref={ref} style={{ opacity: v ? 1 : 0, transform: v ? "none" : "translateY(32px)", transition: `opacity .8s ease ${delay}s, transform .8s ease ${delay}s` }}>{children}</div>;
}

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3400); return () => clearTimeout(t); }, []);
  const bg = type === "error" ? T.red : T.green;
  return <div style={{ position:"fixed", bottom:28, right:28, padding:"13px 22px", background:bg, color:"#fff", fontFamily:T.sans, fontSize:12, zIndex:9999, letterSpacing:".04em", boxShadow:"0 8px 32px rgba(0,0,0,.5)" }}>{msg}</div>;
}

/* ── File Upload Zone ── */
function UploadZone({ onFile, preview, label = "Drop photo here or click to browse", accept = "image/*", square = false }) {
  const inp = useRef(null);
  const [drag, setDrag] = useState(false);
  const handle = async (file) => { if (!file || !file.type.startsWith("image/")) return; const b64 = await toBase64(file); onFile(b64); };
  const onDrop = (e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) handle(f); };
  return (
    <div
      onClick={() => inp.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      style={{
        width:"100%", height: square ? 160 : 200, border:`1.5px dashed ${drag ? T.amber : T.border}`,
        background: drag ? `${T.amber}08` : T.bg3, cursor:"pointer", display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center", gap:10, position:"relative", overflow:"hidden",
        transition:"border-color .2s, background .2s", marginBottom:14,
      }}
    >
      <input ref={inp} type="file" accept={accept} style={{ display:"none" }} onChange={e => { const f = e.target.files[0]; if (f) handle(f); }} />
      {preview
        ? <img src={preview} alt="preview" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
        : <>
            <div style={{ fontSize:28, opacity:.4 }}>⬆</div>
            <p style={{ fontFamily:T.sans, fontSize:11, color:T.text2, letterSpacing:".08em", textAlign:"center", padding:"0 16px" }}>{label}</p>
            <p style={{ fontFamily:T.sans, fontSize:10, color:T.text3, letterSpacing:".06em" }}>JPG, PNG, WEBP · max 5MB</p>
          </>
      }
      {preview && (
        <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.45)", opacity:0, display:"flex", alignItems:"center", justifyContent:"center", transition:"opacity .2s" }} className="uploadHover">
          <span style={{ fontFamily:T.sans, fontSize:11, color:"#fff", letterSpacing:".1em" }}>CHANGE PHOTO</span>
        </div>
      )}
    </div>
  );
}

/* ── Modal ── */
function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.88)", zIndex:900, display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(6px)" }} onClick={onClose}>
      <div style={{ background:T.bg2, border:`1px solid ${T.border}`, width:"100%", maxWidth: wide ? 700 : 520, maxHeight:"92vh", display:"flex", flexDirection:"column", boxShadow:"0 32px 80px rgba(0,0,0,.7)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"18px 24px", borderBottom:`1px solid ${T.border}` }}>
          <span style={{ fontFamily:T.serif, fontSize:20, color:T.text }}>{title}</span>
          <button onClick={onClose} style={{ background:"none", border:"none", color:T.text2, fontSize:18, cursor:"pointer", padding:"4px 8px", lineHeight:1 }}>✕</button>
        </div>
        <div style={{ padding:24, overflowY:"auto", flex:1 }}>{children}</div>
      </div>
    </div>
  );
}

/* ── Form Atoms ── */
const Lbl = ({ children }) => <p style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".2em", textTransform:"uppercase", color:T.text2, marginBottom:6 }}>{children}</p>;
const Inp = ({ style = {}, ...p }) => <input className="fi" style={{ width:"100%", padding:"12px 14px", background:T.bg3, border:`1px solid ${T.border}`, color:T.text, fontFamily:T.sans, fontSize:13, outline:"none", boxSizing:"border-box", marginBottom:14, display:"block", ...style }} {...p} />;
const Sel = ({ children, style = {}, ...p }) => <select className="fi" style={{ width:"100%", padding:"12px 14px", background:T.bg3, border:`1px solid ${T.border}`, color:T.text, fontFamily:T.sans, fontSize:13, outline:"none", boxSizing:"border-box", marginBottom:14, display:"block", ...style }} {...p}>{children}</select>;
const Txta = ({ style = {}, ...p }) => <textarea className="fi" style={{ width:"100%", padding:"12px 14px", background:T.bg3, border:`1px solid ${T.border}`, color:T.text, fontFamily:T.sans, fontSize:13, outline:"none", boxSizing:"border-box", resize:"vertical", minHeight:90, display:"block", marginBottom:14, ...style }} {...p} />;
const Btn  = ({ children, ghost = false, danger = false, sm = false, style = {}, ...p }) => (
  <button style={{ display:"inline-flex", alignItems:"center", gap:8, padding: sm ? "8px 16px" : "12px 28px", background: danger ? `${T.red}22` : ghost ? "transparent" : T.amber, color: danger ? T.red : ghost ? T.text2 : T.bg, border: danger ? `1px solid ${T.red}44` : ghost ? `1px solid ${T.border}` : "none", cursor:"pointer", fontFamily:T.sans, fontSize: sm ? 11 : 12, fontWeight:600, letterSpacing:".15em", textTransform:"uppercase", transition:"all .2s", ...style }} {...p}>{children}</button>
);

/* ─────────────────────────────────────────────────────────
   ROOT
───────────────────────────────────────────────────────── */
export default function App() {
  const [view,    setView]    = useState("site");
  const [auth,    setAuth]    = useState(false);
  const [pwd,     setPwd]     = useState("");
  const [pwdErr,  setPwdErr]  = useState(false);
  const [data,    setData]    = useState(null);

  useEffect(() => {
    (async () => {
      const [ph, tm, rv, pr, bk, ct] = await Promise.all([
        load(K.ph, SEED.ph), load(K.tm, SEED.tm), load(K.rv, SEED.rv),
        load(K.pr, SEED.pr), load(K.bk, SEED.bk), load(K.ct, SEED.ct),
      ]);
      setData({ ph, tm, rv, pr, bk, ct });
    })();
  }, []);

  const up = useCallback(async (key, val) => {
    setData(d => ({ ...d, [key]: val }));
    await save(K[key], val);
  }, []);

  if (!data) return (
    <div style={{ background:T.bg, color:T.text, height:"100vh", display:"flex", alignItems:"center", justifyContent:"center", gap:14 }}>
      <style>{CSS}</style>
      <div style={{ width:18, height:18, border:`1px solid ${T.amber}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 1s linear infinite" }} />
      <span style={{ fontFamily:T.sans, fontSize:12, letterSpacing:".2em", color:T.text2 }}>LOADING</span>
    </div>
  );

  if (view === "admin") {
    if (!auth) return (
      <div style={{ background:T.bg, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <style>{CSS}</style>
        <div style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"52px 48px", width:"100%", maxWidth:380, textAlign:"center" }}>
          <div style={{ marginBottom:28 }}>
            <div style={{ width:44, height:44, border:`1px solid ${T.amber}`, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}><span style={{ color:T.amber, fontSize:18 }}>◎</span></div>
            <p style={{ fontFamily:T.serif, fontSize:22, color:T.text }}>Admin Access</p>
            <p style={{ fontFamily:T.sans, fontSize:12, color:T.text2, marginTop:6, letterSpacing:".04em" }}>The Candid Studio</p>
          </div>
          <Inp type="password" placeholder="Enter password" value={pwd} onChange={e => setPwd(e.target.value)} style={{ textAlign:"center", letterSpacing:".2em", marginBottom:8 }} onKeyDown={e => e.key === "Enter" && (pwd === "candid2024" ? (setAuth(true), setPwdErr(false)) : setPwdErr(true))} />
          {pwdErr && <p style={{ fontFamily:T.sans, fontSize:11, color:T.red, marginBottom:10 }}></p>}
          <Btn style={{ width:"100%", justifyContent:"center", marginBottom:14 }} onClick={() => pwd === "candid2024" ? (setAuth(true), setPwdErr(false)) : setPwdErr(true)}>Enter →</Btn>
          <button onClick={() => setView("site")} style={{ background:"none", border:"none", color:T.text2, cursor:"pointer", fontFamily:T.sans, fontSize:12, letterSpacing:".06em" }}>← Back to site</button>
        </div>
      </div>
    );
    return <AdminPanel data={data} up={up} onExit={() => { setView("site"); setAuth(false); setPwd(""); }} />;
  }

  return <Website data={data} up={up} onAdmin={() => setView("admin")} />;
}

/* ═════════════════════════════════════════════════════════
   W E B S I T E
═════════════════════════════════════════════════════════*/
const CATS = ["All","Wedding","Event","Portrait","Aerial","Corporate","Food","Real Estate","Travel"];
const SVCS = [
  { n:"Event Photography & Video",      d:"Complete coverage of your milestone moments with cinematic vision." },
  { n:"Corporate & Business",           d:"Brand-elevating imagery crafted for professional environments." },
  { n:"Real Estate Photography",        d:"Spaces shown at their finest with precision lighting." },
  { n:"Product Photography",            d:"Objects transformed into desire through expert composition." },
  { n:"Social Media Content",           d:"Platform-native visuals that stop the scroll." },
  { n:"Family & Portrait",              d:"Timeless portraits. Authentic, unposed, unforgettable." },
  { n:"Tourism & Travel",               d:"The world as you've never seen it — through our lens." },
  { n:"Food & Restaurant",              d:"Appetite-driven imagery that earns the reservation." },
  { n:"Aerial Photography",             d:"Perspective redefined — with licensed drone technology." },
];

function Website({ data, up, onAdmin }) {
  const { ph, tm, rv, pr, bk, ct } = data;
  const approvedRv = rv.filter(r => r.approved);

  const [cat,     setCat]     = useState("All");
  const [lb,      setLb]      = useState(null);
  const [scrolled,setScrolled]= useState(false);
  const [menu,    setMenu]    = useState(false);
  const [toast,   setToast]   = useState(null);
  const [rvF,     setRvF]     = useState({ name:"", email:"", text:"", stars:5 });
  const [bkF,     setBkF]     = useState({ name:"", email:"", phone:"", service:"", date:"", msg:"" });
  const [ctF,     setCtF]     = useState({ name:"", email:"", subject:"", msg:"" });
  const showT = (msg, type="success") => setToast({ msg, type });

  useEffect(() => { const fn = () => setScrolled(window.scrollY > 60); window.addEventListener("scroll", fn); return () => window.removeEventListener("scroll", fn); }, []);
  useEffect(() => { document.body.style.overflow = lb ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [lb]);

  const go = id => { document.getElementById(id)?.scrollIntoView({ behavior:"smooth" }); setMenu(false); };
  const filtered = cat === "All" ? ph : ph.filter(p => p.cat === cat);
  const lbNav = useCallback(dir => { const i = filtered.findIndex(p => p.id === lb.id); setLb(filtered[(i + dir + filtered.length) % filtered.length]); }, [lb, filtered]);
  useEffect(() => {
    if (!lb) return;
    const fn = e => { if (e.key === "Escape") setLb(null); if (e.key === "ArrowRight") lbNav(1); if (e.key === "ArrowLeft") lbNav(-1); };
    window.addEventListener("keydown", fn); return () => window.removeEventListener("keydown", fn);
  }, [lb, lbNav]);

  const NAV = ["about","services","projects","gallery","team","reviews","contact"];

  const submitRv = () => {
    if (!rvF.name || !rvF.text) { showT("Name and review are required", "error"); return; }
    up("rv", [...rv, { id:uid(), ...rvF, approved:false, date:now() }]);
    setRvF({ name:"", email:"", text:"", stars:5 }); showT("Review submitted — pending approval.");
  };
  const submitBk = () => {
    if (!bkF.name || !bkF.email || !bkF.service) { showT("Please fill all required fields", "error"); return; }
    up("bk", [...bk, { id:uid(), ...bkF, status:"pending", submitted:now() }]);
    setBkF({ name:"", email:"", phone:"", service:"", date:"", msg:"" }); showT("Booking request sent!");
  };
  const submitCt = () => {
    if (!ctF.name || !ctF.email || !ctF.msg) { showT("Please fill required fields", "error"); return; }
    up("ct", [...ct, { id:uid(), ...ctF, date:now(), read:false }]);
    setCtF({ name:"", email:"", subject:"", msg:"" }); showT("Message sent — we'll be in touch!");
  };

  /* shared input style for site */
  const SI = { width:"100%", padding:"13px 16px", background:"transparent", border:`1px solid ${T.border}`, color:T.text, fontFamily:T.sans, fontSize:14, outline:"none", boxSizing:"border-box", transition:"border-color .2s", display:"block", marginBottom:10 };

  return (
    <div style={{ background:T.bg, color:T.text, minHeight:"100vh", overflowX:"hidden" }}>
      <style>{CSS}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {/* ── NAV ── */}
      <header style={{ position:"fixed", top:0, left:0, right:0, zIndex:400, transition:"all .4s", background: scrolled ? `${T.bg}F2` : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? `1px solid ${T.border}` : "none" }}>
        <div style={{ maxWidth:1320, margin:"0 auto", padding: scrolled ? "13px 48px" : "22px 48px", display:"flex", alignItems:"center", justifyContent:"space-between", transition:"padding .4s" }}>
          <button onClick={() => go("hero")} style={{ display:"flex", alignItems:"center", gap:10, background:"none", border:"none", cursor:"pointer" }}>
            <div style={{ width:28, height:28, borderRadius:"50%", border:`1px solid ${T.amber}`, display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ color:T.amber, fontSize:10 }}>◎</span></div>
            <span style={{ fontFamily:T.serif, fontSize:14, fontWeight:600, letterSpacing:".18em", color:T.text }}>THE CANDID STUDIO</span>
          </button>
          <nav className="dNav" style={{ display:"flex", gap:36 }}>
            {NAV.map(n => <button key={n} className="nBtn" style={{ background:"none", border:"none", color:T.text2, cursor:"pointer", fontFamily:T.sans, fontSize:11, letterSpacing:".18em", textTransform:"uppercase" }} onClick={() => go(n)}>{n}</button>)}
          </nav>
          <div style={{ display:"flex", gap:12, alignItems:"center" }}>
            <button className="nBtn" style={{ padding:"8px 16px", background:"none", border:`1px solid ${T.border}`, color:T.text2, cursor:"pointer", fontFamily:T.sans, fontSize:10, letterSpacing:".15em", textTransform:"uppercase" }} onClick={onAdmin}>Admin</button>
            <button className="burger" style={{ display:"none", flexDirection:"column", gap:5, background:"none", border:"none", cursor:"pointer", padding:4 }} onClick={() => setMenu(o => !o)}>
              {[0,1,2].map(i => <span key={i} style={{ display:"block", width:22, height:1, background:T.text, transition:"all .3s", transformOrigin:"left", transform: i===0&&menu ? "rotate(45deg) translate(3px,3px)" : i===1&&menu ? "scaleX(0)" : i===2&&menu ? "rotate(-45deg) translate(3px,-3px)" : "none" }} />)}
            </button>
          </div>
        </div>
        {menu && (
          <div style={{ background:T.bg1, borderTop:`1px solid ${T.border}`, padding:"8px 0 20px" }}>
            {NAV.map(n => <button key={n} onClick={() => go(n)} style={{ display:"block", width:"100%", background:"none", border:"none", color:T.text, padding:"12px 48px", textAlign:"left", fontFamily:T.sans, fontSize:13, letterSpacing:".15em", textTransform:"uppercase", cursor:"pointer" }}>{n}</button>)}
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section id="hero" style={{ position:"relative", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 80% 65% at 50% 40%, #1C1200, ${T.bg})` }} />
        {/* thin vertical lines */}
        {[...Array(7)].map((_,i) => (
          <div key={i} style={{ position:"absolute", top:0, bottom:0, left:`${14*i+7}%`, width:1, background:`linear-gradient(to bottom, transparent, ${T.amber}10 45%, transparent)`, animation:`vline 6s ease-in-out ${i*0.5}s infinite` }} />
        ))}
        <div style={{ position:"relative", zIndex:2, textAlign:"center", maxWidth:860, padding:"0 32px" }}>
          {/* eyebrow */}
          <div className="hEye" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:18, marginBottom:32 }}>
            <div style={{ height:1, width:40, background:`linear-gradient(to right, transparent, ${T.amber})` }} />
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".45em", textTransform:"uppercase", color:T.amber }}>Nepal · Middle East</span>
            <div style={{ height:1, width:40, background:`linear-gradient(to left, transparent, ${T.amber})` }} />
          </div>
          <h1 className="hTit" style={{ fontFamily:T.serif, fontSize:"clamp(54px,10vw,120px)", fontWeight:700, lineHeight:.92, margin:"0 0 26px", letterSpacing:"-.03em" }}>
            <span style={{ display:"block" }}>We Capture</span>
            <span style={{ display:"block", color:T.amber, fontStyle:"italic", fontWeight:400 }}>Your Moment</span>
          </h1>
          <p className="hSub" style={{ fontFamily:T.sans, fontSize:16, lineHeight:1.85, color:T.text2, marginBottom:52 }}>Photography & Videography built on passion,<br />crafted through artistry, preserved for eternity.</p>
          <div className="hBtns" style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <button className="pBtn" style={{ padding:"14px 36px", background:T.amber, color:T.bg, border:"none", cursor:"pointer", fontFamily:T.sans, fontSize:11, fontWeight:700, letterSpacing:".2em", textTransform:"uppercase" }} onClick={() => go("gallery")}>View Gallery →</button>
            <button className="gBtn" style={{ padding:"14px 36px", background:"transparent", color:T.text, border:`1px solid ${T.border}`, cursor:"pointer", fontFamily:T.sans, fontSize:11, letterSpacing:".2em", textTransform:"uppercase" }} onClick={() => go("contact")}>Book Session</button>
          </div>
        </div>
        {/* stat strip */}
        <div style={{ position:"absolute", bottom:0, left:0, right:0, zIndex:2, display:"flex", justifyContent:"center", gap:64, padding:"16px 48px", background:`${T.bg}D8`, borderTop:`1px solid ${T.border}`, flexWrap:"wrap" }}>
          {[["500+","Projects"],["5★","Rated"],["9","Service Types"],["2","Continents"]].map(([n,l]) => (
            <div key={l} style={{ display:"flex", alignItems:"baseline", gap:8 }}>
              <span style={{ fontFamily:T.serif, fontSize:26, color:T.amber }}>{n}</span>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".2em", textTransform:"uppercase", color:T.text2 }}>{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" style={{ padding:"120px 48px", maxWidth:1320, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:96, alignItems:"start" }} className="g2">
          <Reveal>
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Our Story</span>
            <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:"0 0 22px", letterSpacing:"-.02em" }}>From Nepal to<br/><span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>the Middle East</span></h2>
            <p style={{ fontFamily:T.sans, fontSize:15, lineHeight:1.9, color:T.text2, marginBottom:16 }}>Our journey began in Nepal, where we built a strong foundation through passion, creativity, and dedication to capturing life's most meaningful moments.</p>
            <p style={{ fontFamily:T.sans, fontSize:15, lineHeight:1.9, color:T.text2 }}>Today, we expand to the Middle East — bringing artistic vision and professional standards to a wider community. Every story deserves to be beautifully documented.</p>
          </Reveal>
          <Reveal delay={.18}>
            <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
              {[{ t:"Vision", b:`3px solid ${T.amber}`, d:"To become a leading photography brand recognized for creativity, innovation and excellence across cultures." },
                { t:"Mission", b:`3px solid ${T.amber}44`, d:"Delivering high-quality services by combining creativity, professionalism and modern technology to preserve memories." }].map(c => (
                <div key={c.t} style={{ padding:"26px 28px", background:T.bg2, borderLeft:c.b }}>
                  <p style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".3em", textTransform:"uppercase", color:T.amber, marginBottom:8 }}>{c.t}</p>
                  <p style={{ fontFamily:T.sans, fontSize:14, lineHeight:1.85, color:T.text2 }}>{c.d}</p>
                </div>
              ))}
              <div style={{ padding:"26px 28px", background:T.bg2 }}>
                <div style={{ fontFamily:T.serif, fontSize:60, color:T.amber, lineHeight:.5, opacity:.2, marginBottom:14 }}>"</div>
                <p style={{ fontFamily:T.serif, fontSize:17, lineHeight:1.75, color:T.text, fontStyle:"italic", marginBottom:12 }}>We don't just capture images — we craft visual legacies. Every frame reflects our commitment to excellence.</p>
                <p style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".15em", color:T.amber }}>— CEO, The Candid Studio</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" style={{ background:T.bg1, padding:"120px 48px" }}>
        <div style={{ maxWidth:1320, margin:"0 auto" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:72 }}>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>What We Offer</span>
              <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:0 }}>Services in <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Middle East</span></h2>
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1 }} className="g3">
            {SVCS.map((sv, i) => (
              <Reveal key={i} delay={i * .04}>
                <div className="svcCard" style={{ padding:"36px 28px", background:T.bg2, position:"relative", overflow:"hidden" }}>
                  <span style={{ fontFamily:T.serif, fontSize:40, color:`${T.amber}18`, lineHeight:1, display:"block", marginBottom:12 }}>0{i+1}</span>
                  <h3 style={{ fontFamily:T.serif, fontSize:18, fontWeight:600, color:T.text, marginBottom:8 }}>{sv.n}</h3>
                  <p style={{ fontFamily:T.sans, fontSize:13, lineHeight:1.8, color:T.text2 }}>{sv.d}</p>
                  <div className="svcLine" style={{ position:"absolute", bottom:0, left:0, height:2, background:T.amber, width:0, transition:"width .4s ease" }} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" style={{ padding:"120px 48px", maxWidth:1320, margin:"0 auto" }}>
        <Reveal>
          <div style={{ textAlign:"center", marginBottom:72 }}>
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Our Work</span>
            <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:0 }}>Featured <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Projects</span></h2>
          </div>
        </Reveal>
        {pr.length === 0
          ? <p style={{ textAlign:"center", fontFamily:T.sans, fontSize:14, color:T.text2, padding:"60px 0" }}>No projects yet — add from the admin panel.</p>
          : <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }} className="g3">
              {pr.map((p, i) => (
                <Reveal key={p.id} delay={i * .08}>
                  <div className="projCard" style={{ background:T.bg2, overflow:"hidden" }}>
                    <div style={{ height:230, overflow:"hidden" }}>
                      <img src={p.img} alt={p.title} className="projImg" style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .7s ease" }} onError={e => e.target.src="https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800"} />
                    </div>
                    <div style={{ padding:"22px 24px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                        <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".2em", textTransform:"uppercase", color:T.amber }}>{p.cat}</span>
                        <span style={{ fontFamily:T.sans, fontSize:11, color:T.text3 }}>{p.year}</span>
                      </div>
                      <h3 style={{ fontFamily:T.serif, fontSize:22, fontWeight:600, color:T.text, marginBottom:8 }}>{p.title}</h3>
                      <p style={{ fontFamily:T.sans, fontSize:13, lineHeight:1.75, color:T.text2 }}>{p.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
        }
      </section>

      {/* ── GALLERY ── */}
      <section id="gallery" style={{ background:T.bg1, padding:"120px 48px" }}>
        <div style={{ maxWidth:1320, margin:"0 auto" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:56 }}>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Portfolio</span>
              <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:0 }}>Photo <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Library</span></h2>
            </div>
          </Reveal>
          {/* filter pills */}
          <Reveal delay={.1}>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap", justifyContent:"center", marginBottom:52 }}>
              {CATS.map(c => (
                <button key={c} onClick={() => setCat(c)} style={{ padding:"7px 18px", background: cat===c ? T.amber : "transparent", color: cat===c ? T.bg : T.text2, border:`1px solid ${cat===c ? T.amber : T.border}`, cursor:"pointer", fontFamily:T.sans, fontSize:10, letterSpacing:".15em", textTransform:"uppercase", transition:"all .22s" }}>{c}</button>
              ))}
            </div>
          </Reveal>
          {filtered.length === 0
            ? <p style={{ textAlign:"center", fontFamily:T.sans, fontSize:14, color:T.text2, padding:"60px 0" }}>No photos in this category.</p>
            : <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gridAutoRows:"200px", gap:3 }} className="gGrid">
                {filtered.map((p, i) => (
                  <div key={p.id} className="gItem" onClick={() => setLb(p)} style={{ position:"relative", overflow:"hidden", cursor:"pointer", gridRow: i%3===1 ? "span 2" : "span 1" }}>
                    <img src={p.src} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .6s ease" }} loading="lazy" onError={e => e.target.src="https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800"} />
                    <div className="gOv" style={{ position:"absolute", inset:0, background:`linear-gradient(to top, ${T.bg}F0, transparent 55%)`, opacity:0, transition:"opacity .3s", display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:16 }}>
                      <span style={{ fontFamily:T.sans, fontSize:9, letterSpacing:".28em", textTransform:"uppercase", color:T.amber }}>{p.cat}</span>
                      <span style={{ fontFamily:T.serif, fontSize:20, color:T.text, marginTop:4 }}>{p.title}</span>
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      </section>

      {/* ── TEAM ── */}
      <section id="team" style={{ padding:"120px 48px", maxWidth:1320, margin:"0 auto" }}>
        <Reveal>
          <div style={{ textAlign:"center", marginBottom:72 }}>
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>The People</span>
            <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:0 }}>Meet Our <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Team</span></h2>
          </div>
        </Reveal>
        {tm.length === 0
          ? <p style={{ textAlign:"center", fontFamily:T.sans, fontSize:14, color:T.text2, padding:"60px 0" }}>No team members yet.</p>
          : <div style={{ display:"grid", gridTemplateColumns:`repeat(${Math.min(tm.length, 4)}, 1fr)`, gap:2 }} className="g4">
              {tm.map((m, i) => (
                <Reveal key={m.id} delay={i * .1}>
                  <div className="tmCard" style={{ padding:"40px 20px", background:T.bg2, textAlign:"center" }}>
                    <div style={{ width:90, height:90, borderRadius:"50%", overflow:"hidden", margin:"0 auto 18px", border:`1px solid ${T.amber}44` }}>
                      {m.photo
                        ? <img src={m.photo} alt={m.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e => e.target.style.display="none"} />
                        : <div style={{ width:"100%", height:"100%", background:T.bg3, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:T.serif, fontSize:34, color:T.amber }}>{m.name[0]}</div>
                      }
                    </div>
                    <h3 style={{ fontFamily:T.serif, fontSize:20, fontWeight:600, color:T.text, marginBottom:6 }}>{m.name}</h3>
                    <p style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".22em", textTransform:"uppercase", color:T.amber, marginBottom:10 }}>{m.role}</p>
                    {m.bio && <p style={{ fontFamily:T.sans, fontSize:13, lineHeight:1.75, color:T.text2 }}>{m.bio}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
        }
        <Reveal delay={.4}>
          <div style={{ display:"flex", alignItems:"center", gap:28, maxWidth:520, margin:"56px auto 0" }}>
            <div style={{ flex:1, height:1, background:`linear-gradient(to right, transparent, ${T.amber}44)` }} />
            <p style={{ fontFamily:T.serif, fontSize:22, fontStyle:"italic", color:T.amber, whiteSpace:"nowrap" }}>"We capture your moment"</p>
            <div style={{ flex:1, height:1, background:`linear-gradient(to left, transparent, ${T.amber}44)` }} />
          </div>
        </Reveal>
      </section>

      {/* ── REVIEWS ── */}
      <section id="reviews" style={{ background:T.bg1, padding:"120px 48px" }}>
        <div style={{ maxWidth:1320, margin:"0 auto" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:72 }}>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Client Words</span>
              <h2 style={{ fontFamily:T.serif, fontSize:"clamp(32px,4vw,54px)", fontWeight:700, lineHeight:1.1, margin:0 }}>What They <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Say</span></h2>
            </div>
          </Reveal>
          {approvedRv.length === 0
            ? <p style={{ textAlign:"center", fontFamily:T.sans, fontSize:14, color:T.text2, marginBottom:64 }}>No reviews yet.</p>
            : <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:72 }} className="g3">
                {approvedRv.map((r, i) => (
                  <Reveal key={r.id} delay={i * .1}>
                    <div className="rvCard" style={{ padding:"36px 28px", background:T.bg2, borderBottom:`2px solid transparent`, transition:"all .3s" }}>
                      <div style={{ fontSize:14, color:T.amber, letterSpacing:3, marginBottom:18 }}>{"★".repeat(r.stars)}</div>
                      <p style={{ fontFamily:T.serif, fontSize:17, lineHeight:1.75, color:T.text, fontStyle:"italic", marginBottom:22 }}>"{r.text}"</p>
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div style={{ flex:1, height:1, background:T.border }} />
                        <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".2em", textTransform:"uppercase", color:T.amber }}>{r.name}</span>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
          }
          {/* leave a review */}
          <Reveal delay={.2}>
            <div style={{ maxWidth:640, margin:"0 auto", padding:"44px", background:T.bg2, border:`1px solid ${T.border}` }}>
              <h3 style={{ fontFamily:T.serif, fontSize:28, fontWeight:600, color:T.text, marginBottom:6 }}>Leave a <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Review</span></h3>
              <p style={{ fontFamily:T.sans, fontSize:12, color:T.text2, marginBottom:28, letterSpacing:".03em" }}>Published after admin approval.</p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:0 }} className="g2">
                <input className="si" style={SI} type="text" placeholder="Your Name *" value={rvF.name} onChange={e => setRvF(f => ({ ...f, name:e.target.value }))} />
                <input className="si" style={SI} type="email" placeholder="Email (optional)" value={rvF.email} onChange={e => setRvF(f => ({ ...f, email:e.target.value }))} />
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:10 }}>
                <span style={{ fontFamily:T.sans, fontSize:11, color:T.text2 }}>Rating</span>
                {[1,2,3,4,5].map(s => <button key={s} onClick={() => setRvF(f => ({ ...f, stars:s }))} style={{ background:"none", border:"none", cursor:"pointer", fontSize:22, color: s <= rvF.stars ? T.amber : T.text3, padding:2 }}>{s <= rvF.stars ? "★" : "☆"}</button>)}
              </div>
              <textarea className="si" style={{ ...SI, resize:"vertical", minHeight:100, marginBottom:16 }} placeholder="Your review *" value={rvF.text} onChange={e => setRvF(f => ({ ...f, text:e.target.value }))} />
              <button className="pBtn" style={{ padding:"12px 28px", background:T.amber, color:T.bg, border:"none", cursor:"pointer", fontFamily:T.sans, fontSize:11, fontWeight:700, letterSpacing:".2em", textTransform:"uppercase" }} onClick={submitRv}>Submit Review →</button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CONTACT + BOOKING ── */}
      <section id="contact" style={{ padding:"120px 48px", maxWidth:1320, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80 }} className="g2">
          {/* booking */}
          <Reveal>
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Schedule</span>
            <h2 style={{ fontFamily:T.serif, fontSize:"clamp(28px,4vw,48px)", fontWeight:700, lineHeight:1.1, margin:"0 0 28px" }}>Book a <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Session</span></h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }} className="g2">
              <input className="si" style={SI} type="text" placeholder="Name *" value={bkF.name} onChange={e => setBkF(f => ({ ...f, name:e.target.value }))} />
              <input className="si" style={SI} type="email" placeholder="Email *" value={bkF.email} onChange={e => setBkF(f => ({ ...f, email:e.target.value }))} />
              <input className="si" style={SI} type="tel" placeholder="Phone" value={bkF.phone} onChange={e => setBkF(f => ({ ...f, phone:e.target.value }))} />
              <input className="si" style={SI} type="date" value={bkF.date} onChange={e => setBkF(f => ({ ...f, date:e.target.value }))} />
            </div>
            <select className="si" style={{ ...SI, background:"transparent" }} value={bkF.service} onChange={e => setBkF(f => ({ ...f, service:e.target.value }))}>
              <option value="">Select Service *</option>
              {SVCS.map(s => <option key={s.n} value={s.n}>{s.n}</option>)}
            </select>
            <textarea className="si" style={{ ...SI, resize:"vertical", minHeight:90 }} placeholder="Additional details..." value={bkF.msg} onChange={e => setBkF(f => ({ ...f, msg:e.target.value }))} />
            <button className="pBtn" style={{ padding:"12px 28px", background:T.amber, color:T.bg, border:"none", cursor:"pointer", fontFamily:T.sans, fontSize:11, fontWeight:700, letterSpacing:".2em", textTransform:"uppercase" }} onClick={submitBk}>Request Booking →</button>
          </Reveal>
          {/* contact */}
          <Reveal delay={.2}>
            <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".4em", textTransform:"uppercase", color:T.amber, display:"block", marginBottom:14 }}>Contact</span>
            <h2 style={{ fontFamily:T.serif, fontSize:"clamp(28px,4vw,48px)", fontWeight:700, lineHeight:1.1, margin:"0 0 20px" }}>Get In <span style={{ color:T.amber, fontStyle:"italic", fontWeight:400 }}>Touch</span></h2>
            <div style={{ marginBottom:28 }}>
              {[["📧","info@thecandidstudio.com"],["📞","+977 98XXXXXXXX"],["📍","Nepal & Middle East"],["🌐","www.companyprofile.com.np"]].map(([ic,v]) => (
                <div key={v} style={{ display:"flex", alignItems:"center", gap:14, padding:"10px 0", borderBottom:`1px solid ${T.border}` }}>
                  <span style={{ fontSize:16, width:24 }}>{ic}</span>
                  <span style={{ fontFamily:T.sans, fontSize:13, color:T.text2 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }} className="g2">
              <input className="si" style={SI} type="text" placeholder="Name *" value={ctF.name} onChange={e => setCtF(f => ({ ...f, name:e.target.value }))} />
              <input className="si" style={SI} type="email" placeholder="Email *" value={ctF.email} onChange={e => setCtF(f => ({ ...f, email:e.target.value }))} />
            </div>
            <input className="si" style={SI} type="text" placeholder="Subject" value={ctF.subject} onChange={e => setCtF(f => ({ ...f, subject:e.target.value }))} />
            <textarea className="si" style={{ ...SI, resize:"vertical", minHeight:100 }} placeholder="Message *" value={ctF.msg} onChange={e => setCtF(f => ({ ...f, msg:e.target.value }))} />
            <button className="pBtn" style={{ padding:"12px 28px", background:T.amber, color:T.bg, border:"none", cursor:"pointer", fontFamily:T.sans, fontSize:11, fontWeight:700, letterSpacing:".2em", textTransform:"uppercase" }} onClick={submitCt}>Send Message →</button>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop:`1px solid ${T.border}`, padding:"36px 48px" }}>
        <div style={{ maxWidth:1320, margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:26, height:26, borderRadius:"50%", border:`1px solid ${T.amber}`, display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ color:T.amber, fontSize:9 }}>◎</span></div>
            <span style={{ fontFamily:T.serif, fontSize:14, fontWeight:600, letterSpacing:".18em", color:T.text }}>THE CANDID STUDIO</span>
          </div>
          <p style={{ fontFamily:T.serif, fontSize:15, fontStyle:"italic", color:T.text2 }}>We Capture Your Moments</p>
          <span style={{ fontFamily:T.sans, fontSize:11, color:T.text3 }}>© 2024 The Candid Studio</span>
        </div>
      </footer>

      {/* ── LIGHTBOX ── */}
      {lb && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.95)", zIndex:800, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={() => setLb(null)}>
          <div style={{ position:"relative", maxWidth:1000, width:"100%" }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setLb(null)} style={{ position:"absolute", top:-44, right:0, background:"none", border:`1px solid ${T.border}`, color:T.text, fontSize:11, cursor:"pointer", padding:"7px 14px", fontFamily:T.sans, letterSpacing:".12em" }}>ESC · Close</button>
            <button onClick={() => lbNav(-1)} style={{ position:"absolute", top:"50%", left:8, transform:"translateY(-50%)", background:`${T.bg}CC`, border:`1px solid ${T.border}`, color:T.text, fontSize:32, cursor:"pointer", padding:"10px 14px", lineHeight:1, zIndex:1 }}>‹</button>
            <img src={lb.src} alt={lb.title} style={{ width:"100%", maxHeight:"80vh", objectFit:"contain" }} />
            <button onClick={() => lbNav(1)} style={{ position:"absolute", top:"50%", right:8, transform:"translateY(-50%)", background:`${T.bg}CC`, border:`1px solid ${T.border}`, color:T.text, fontSize:32, cursor:"pointer", padding:"10px 14px", lineHeight:1, zIndex:1 }}>›</button>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"12px 0" }}>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".26em", color:T.amber, textTransform:"uppercase" }}>{lb.cat}</span>
              <span style={{ fontFamily:T.serif, fontSize:20, color:T.text }}>{lb.title}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════════════════
   A D M I N   P A N E L
═════════════════════════════════════════════════════════*/
function AdminPanel({ data, up, onExit }) {
  const [tab,   setTab]   = useState("dash");
  const [toast, setToast] = useState(null);
  const showT = (msg, type="success") => setToast({ msg, type });

  const TABS = [
    { id:"dash",     icon:"◈", label:"Dashboard",  badge:0 },
    { id:"photos",   icon:"◈", label:"Gallery",     badge:0 },
    { id:"projects", icon:"◈", label:"Projects",    badge:0 },
    { id:"team",     icon:"◈", label:"Team",        badge:0 },
    { id:"reviews",  icon:"◈", label:"Reviews",     badge: data.rv.filter(r => !r.approved).length },
    { id:"bookings", icon:"◈", label:"Bookings",    badge: data.bk.filter(b => b.status==="pending").length },
    { id:"messages", icon:"◈", label:"Messages",    badge: data.ct.filter(c => !c.read).length },
  ];

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:T.bg, color:T.text }}>
      <style>{CSS}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {/* SIDEBAR */}
      <aside style={{ width:220, background:T.bg1, borderRight:`1px solid ${T.border}`, display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh", flexShrink:0 }}>
        <div style={{ padding:"24px 20px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:"50%", border:`1px solid ${T.amber}`, display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ color:T.amber, fontSize:12 }}>◎</span></div>
          <div><p style={{ fontFamily:T.serif, fontSize:13, color:T.text, letterSpacing:".1em" }}>CANDID STUDIO</p><p style={{ fontFamily:T.sans, fontSize:10, color:T.text2, letterSpacing:".06em" }}>Admin</p></div>
        </div>
        <nav style={{ flex:1, paddingTop:8 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", width:"100%", background: tab===t.id ? `${T.amber}12` : "none", border:"none", borderLeft: tab===t.id ? `2px solid ${T.amber}` : "2px solid transparent", color: tab===t.id ? T.amber : T.text2, padding:"12px 20px", textAlign:"left", fontFamily:T.sans, fontSize:12, cursor:"pointer", letterSpacing:".04em", transition:"all .2s" }}>
              <span>{t.label}</span>
              {t.badge > 0 && <span style={{ background:T.red, color:"#fff", fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:10 }}>{t.badge}</span>}
            </button>
          ))}
        </nav>
        <button onClick={onExit} style={{ padding:"16px 20px", background:"none", border:"none", borderTop:`1px solid ${T.border}`, color:T.text3, cursor:"pointer", fontFamily:T.sans, fontSize:11, textAlign:"left", letterSpacing:".06em", transition:"color .2s" }}>← View Website</button>
      </aside>

      {/* MAIN */}
      <main style={{ flex:1, padding:"36px 40px", overflowY:"auto" }}>
        {tab==="dash"     && <ADash     data={data} />}
        {tab==="photos"   && <APhotos   data={data} up={up} showT={showT} />}
        {tab==="projects" && <AProjects data={data} up={up} showT={showT} />}
        {tab==="team"     && <ATeam     data={data} up={up} showT={showT} />}
        {tab==="reviews"  && <AReviews  data={data} up={up} showT={showT} />}
        {tab==="bookings" && <ABookings data={data} up={up} showT={showT} />}
        {tab==="messages" && <AMessages data={data} up={up} showT={showT} />}
      </main>
    </div>
  );
}

/* ── ADMIN: Dashboard ── */
function ADash({ data }) {
  const { ph, tm, rv, pr, bk, ct } = data;
  const stats = [
    { l:"Gallery Photos",    v:ph.length,                              c:T.amber   },
    { l:"Team Members",      v:tm.length,                              c:"#5dade2" },
    { l:"Pending Reviews",   v:rv.filter(r=>!r.approved).length,       c:"#f39c12" },
    { l:"Projects",          v:pr.length,                              c:T.green   },
    { l:"Bookings",          v:bk.length,                              c:"#9b59b6" },
    { l:"Messages",          v:ct.length,                              c:T.red     },
  ];
  return (
    <div>
      <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text, marginBottom:28 }}>Dashboard</h2>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:28 }} className="g3">
        {stats.map(s => (
          <div key={s.l} style={{ background:T.bg2, border:`1px solid ${T.border}`, borderTop:`2px solid ${s.c}`, padding:"22px" }}>
            <p style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".15em", textTransform:"uppercase", color:T.text2, marginBottom:8 }}>{s.l}</p>
            <p style={{ fontFamily:T.serif, fontSize:44, color:s.c, lineHeight:1 }}>{s.v}</p>
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }} className="g2">
        <div style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"22px" }}>
          <h3 style={{ fontFamily:T.serif, fontSize:18, color:T.text, marginBottom:16 }}>Recent Bookings</h3>
          {bk.length === 0 ? <p style={{ fontFamily:T.sans, fontSize:13, color:T.text3 }}>No bookings yet.</p> : bk.slice(-5).reverse().map(b => (
            <div key={b.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:`1px solid ${T.border}` }}>
              <div><p style={{ fontFamily:T.serif, fontSize:16, color:T.text }}>{b.name}</p><p style={{ fontFamily:T.sans, fontSize:11, color:T.text2 }}>{b.service}</p></div>
              <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".1em", padding:"3px 10px", textTransform:"uppercase", background: b.status==="pending"?`${T.amber}18`:`${T.green}18`, color: b.status==="pending"?T.amber:T.green }}>{b.status}</span>
            </div>
          ))}
        </div>
        <div style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"22px" }}>
          <h3 style={{ fontFamily:T.serif, fontSize:18, color:T.text, marginBottom:16 }}>Pending Reviews</h3>
          {rv.filter(r=>!r.approved).length === 0 ? <p style={{ fontFamily:T.sans, fontSize:13, color:T.text3 }}>None pending.</p> : rv.filter(r=>!r.approved).slice(0,4).map(r => (
            <div key={r.id} style={{ padding:"9px 0", borderBottom:`1px solid ${T.border}` }}>
              <p style={{ fontFamily:T.serif, fontSize:16, color:T.text }}>{r.name}</p>
              <p style={{ fontFamily:T.sans, fontSize:12, color:T.text2 }}>{r.text.slice(0,55)}…</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── ADMIN: Photos ── */
const PHOTO_CATS = ["Wedding","Event","Portrait","Aerial","Corporate","Food","Real Estate","Travel"];

function APhotos({ data, up, showT }) {
  const { ph } = data;
  const [modal, setModal] = useState(false);
  const [form,  setForm]  = useState({ src:"", cat:"Wedding", title:"", featured:false });

  const handleFile = async (b64) => setForm(f => ({ ...f, src:b64 }));

  const addPhoto = () => {
    if (!form.src || !form.title) { showT("Photo and title are required", "error"); return; }
    up("ph", [...ph, { id:uid(), ...form }]);
    setModal(false); setForm({ src:"", cat:"Wedding", title:"", featured:false });
    showT("Photo added to gallery!");
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:12 }}>
        <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text }}>Gallery Photos</h2>
        <Btn onClick={() => setModal(true)}>+ Add Photo</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }} className="g4">
        {ph.map(p => (
          <div key={p.id} style={{ background:T.bg2, border:`1px solid ${T.border}`, overflow:"hidden" }}>
            <div style={{ height:130, overflow:"hidden", position:"relative" }}>
              <img src={p.src} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.target.src="https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400"} />
              {p.featured && <span style={{ position:"absolute", top:6, left:6, fontFamily:T.sans, fontSize:9, letterSpacing:".1em", padding:"3px 8px", background:T.bg, color:T.amber, border:`1px solid ${T.amber}44` }}>Featured</span>}
            </div>
            <div style={{ padding:"10px 12px" }}>
              <p style={{ fontFamily:T.serif, fontSize:14, color:T.text, marginBottom:3 }}>{p.title}</p>
              <p style={{ fontFamily:T.sans, fontSize:10, color:T.amber, letterSpacing:".12em", marginBottom:8 }}>{p.cat}</p>
              <Btn danger sm onClick={() => { if (window.confirm("Delete this photo?")) { up("ph", ph.filter(x => x.id !== p.id)); showT("Deleted."); } }}>Delete</Btn>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="Add Photo to Gallery" onClose={() => setModal(false)}>
          <UploadZone onFile={handleFile} preview={form.src} label="Drop photo or click to upload" />
          <Lbl>Title *</Lbl>
          <Inp placeholder="e.g. Golden Sunset" value={form.title} onChange={e => setForm(f => ({ ...f, title:e.target.value }))} />
          <Lbl>Category</Lbl>
          <Sel value={form.cat} onChange={e => setForm(f => ({ ...f, cat:e.target.value }))}>
            {PHOTO_CATS.map(c => <option key={c}>{c}</option>)}
          </Sel>
          <label style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", fontFamily:T.sans, fontSize:12, color:T.text2, marginBottom:18 }}>
            <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured:e.target.checked }))} style={{ accentColor:T.amber }} />
            Mark as Featured
          </label>
          <div style={{ display:"flex", gap:10 }}>
            <Btn onClick={addPhoto}>Add Photo</Btn>
            <Btn ghost onClick={() => setModal(false)}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── ADMIN: Projects ── */
function AProjects({ data, up, showT }) {
  const { pr } = data;
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { title:"", cat:"Wedding", img:"", desc:"", year:String(new Date().getFullYear()) };
  const [form, setForm] = useState(blank);
  const PCATS = ["Wedding","Event","Corporate","Travel","Portrait","Aerial","Food","Real Estate"];

  const open = (p = null) => { setForm(p ? { title:p.title, cat:p.cat, img:p.img, desc:p.desc, year:p.year } : blank); setEditing(p?.id ?? null); setModal(true); };
  const save2 = () => {
    if (!form.title || !form.img) { showT("Title and image required", "error"); return; }
    if (editing) { up("pr", pr.map(p => p.id===editing ? { ...p, ...form } : p)); showT("Project updated!"); }
    else { up("pr", [...pr, { id:uid(), ...form }]); showT("Project added!"); }
    setModal(false);
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:12 }}>
        <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text }}>Projects</h2>
        <Btn onClick={() => open()}>+ Add Project</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }} className="g3">
        {pr.map(p => (
          <div key={p.id} style={{ background:T.bg2, border:`1px solid ${T.border}`, overflow:"hidden" }}>
            <div style={{ height:160, overflow:"hidden" }}>
              <img src={p.img} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.target.src="https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400"} />
            </div>
            <div style={{ padding:"14px 16px" }}>
              <p style={{ fontFamily:T.sans, fontSize:10, color:T.amber, letterSpacing:".15em", textTransform:"uppercase", marginBottom:4 }}>{p.cat} · {p.year}</p>
              <p style={{ fontFamily:T.serif, fontSize:17, color:T.text, marginBottom:6 }}>{p.title}</p>
              <p style={{ fontFamily:T.sans, fontSize:12, color:T.text2, lineHeight:1.65, marginBottom:12 }}>{p.desc}</p>
              <div style={{ display:"flex", gap:8 }}>
                <Btn sm ghost onClick={() => open(p)}>Edit</Btn>
                <Btn sm danger onClick={() => { if(window.confirm("Delete?")) up("pr", pr.filter(x => x.id !== p.id)); }}>Delete</Btn>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editing ? "Edit Project" : "Add Project"} wide onClose={() => setModal(false)}>
          <UploadZone onFile={b64 => setForm(f => ({ ...f, img:b64 }))} preview={form.img} label="Upload project cover photo" />
          <Lbl>Title *</Lbl>
          <Inp value={form.title} onChange={e => setForm(f => ({ ...f, title:e.target.value }))} placeholder="Project title" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <div>
              <Lbl>Category</Lbl>
              <Sel value={form.cat} onChange={e => setForm(f => ({ ...f, cat:e.target.value }))}>{PCATS.map(c => <option key={c}>{c}</option>)}</Sel>
            </div>
            <div>
              <Lbl>Year</Lbl>
              <Inp value={form.year} onChange={e => setForm(f => ({ ...f, year:e.target.value }))} placeholder="2024" />
            </div>
          </div>
          <Lbl>Description</Lbl>
          <Txta value={form.desc} onChange={e => setForm(f => ({ ...f, desc:e.target.value }))} placeholder="Brief description of the project..." />
          <div style={{ display:"flex", gap:10, marginTop:4 }}>
            <Btn onClick={save2}>{editing ? "Update" : "Add"} Project</Btn>
            <Btn ghost onClick={() => setModal(false)}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── ADMIN: Team ── */
function ATeam({ data, up, showT }) {
  const { tm } = data;
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { name:"", role:"", photo:"", bio:"" };
  const [form, setForm] = useState(blank);

  const open = (m = null) => { setForm(m ? { name:m.name, role:m.role, photo:m.photo, bio:m.bio } : blank); setEditing(m?.id ?? null); setModal(true); };
  const save2 = () => {
    if (!form.name || !form.role) { showT("Name and role are required", "error"); return; }
    if (editing) { up("tm", tm.map(m => m.id===editing ? { ...m, ...form } : m)); showT("Member updated!"); }
    else { up("tm", [...tm, { id:uid(), ...form }]); showT("Team member added!"); }
    setModal(false);
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:12 }}>
        <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text }}>Team Members</h2>
        <Btn onClick={() => open()}>+ Add Member</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }} className="g3">
        {tm.map(m => (
          <div key={m.id} style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"22px", display:"flex", gap:14, alignItems:"flex-start" }}>
            <div style={{ width:64, height:64, borderRadius:"50%", overflow:"hidden", flexShrink:0, border:`1px solid ${T.amber}44` }}>
              {m.photo
                ? <img src={m.photo} alt={m.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.target.style.display="none"} />
                : <div style={{ width:"100%", height:"100%", background:T.bg3, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:T.serif, fontSize:24, color:T.amber }}>{m.name[0]}</div>
              }
            </div>
            <div style={{ flex:1 }}>
              <p style={{ fontFamily:T.serif, fontSize:17, color:T.text, marginBottom:3 }}>{m.name}</p>
              <p style={{ fontFamily:T.sans, fontSize:10, color:T.amber, letterSpacing:".15em", textTransform:"uppercase", marginBottom:8 }}>{m.role}</p>
              {m.bio && <p style={{ fontFamily:T.sans, fontSize:12, color:T.text2, lineHeight:1.7, marginBottom:12 }}>{m.bio}</p>}
              <div style={{ display:"flex", gap:8 }}>
                <Btn sm ghost onClick={() => open(m)}>Edit</Btn>
                <Btn sm danger onClick={() => { if(window.confirm("Remove member?")) up("tm", tm.filter(x => x.id !== m.id)); }}>Remove</Btn>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editing ? "Edit Team Member" : "Add Team Member"} onClose={() => setModal(false)}>
          {/* profile photo upload */}
          <Lbl>Profile Photo</Lbl>
          <div style={{ display:"flex", alignItems:"flex-start", gap:16, marginBottom:14 }}>
            <UploadZone onFile={b64 => setForm(f => ({ ...f, photo:b64 }))} preview={form.photo} label="Upload portrait" square />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <div><Lbl>Full Name *</Lbl><Inp value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))} placeholder="Full name" /></div>
            <div><Lbl>Role / Position *</Lbl><Inp value={form.role} onChange={e => setForm(f => ({ ...f, role:e.target.value }))} placeholder="e.g. Lead Photographer" /></div>
          </div>
          <Lbl>Short Bio</Lbl>
          <Txta value={form.bio} onChange={e => setForm(f => ({ ...f, bio:e.target.value }))} placeholder="A brief description of their work and expertise..." />
          <div style={{ display:"flex", gap:10, marginTop:4 }}>
            <Btn onClick={save2}>{editing ? "Update" : "Add"} Member</Btn>
            <Btn ghost onClick={() => setModal(false)}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── ADMIN: Reviews ── */
function AReviews({ data, up, showT }) {
  const { rv } = data;
  const pending  = rv.filter(r => !r.approved);
  const approved = rv.filter(r =>  r.approved);
  const approve = id => { up("rv", rv.map(r => r.id===id ? { ...r, approved:true } : r)); showT("Review approved!"); };
  const del     = id => { if(window.confirm("Delete review?")) { up("rv", rv.filter(r => r.id!==id)); showT("Deleted."); } };

  const Card = ({ r, extra }) => (
    <div style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"18px 20px", marginBottom:10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8, flexWrap:"wrap", gap:8 }}>
        <div><p style={{ fontFamily:T.serif, fontSize:17, color:T.text }}>{r.name}</p><p style={{ fontFamily:T.sans, fontSize:11, color:T.text2 }}>{r.date} · {"★".repeat(r.stars)}</p></div>
        <div style={{ display:"flex", gap:8 }}>{extra}<Btn sm danger onClick={() => del(r.id)}>Delete</Btn></div>
      </div>
      <p style={{ fontFamily:T.sans, fontSize:13, color:T.text2, lineHeight:1.7 }}>"{r.text}"</p>
    </div>
  );

  return (
    <div>
      <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text, marginBottom:28 }}>Reviews</h2>
      {pending.length > 0 && <>
        <h3 style={{ fontFamily:T.sans, fontSize:12, letterSpacing:".2em", textTransform:"uppercase", color:T.amber, marginBottom:14 }}>Pending Approval ({pending.length})</h3>
        {pending.map(r => <Card key={r.id} r={r} extra={<Btn sm onClick={() => approve(r.id)}>✓ Approve</Btn>} />)}
        <div style={{ height:1, background:T.border, margin:"24px 0" }} />
      </>}
      <h3 style={{ fontFamily:T.sans, fontSize:12, letterSpacing:".2em", textTransform:"uppercase", color:T.text2, marginBottom:14 }}>Approved ({approved.length})</h3>
      {approved.length === 0 ? <p style={{ fontFamily:T.sans, fontSize:13, color:T.text3 }}>No approved reviews yet.</p> : approved.map(r => <Card key={r.id} r={r} extra={null} />)}
    </div>
  );
}

/* ── ADMIN: Bookings ── */
function ABookings({ data, up, showT }) {
  const { bk } = data;
  const setStatus = (id, s) => { up("bk", bk.map(b => b.id===id ? { ...b, status:s } : b)); showT(`Booking ${s}.`); };
  const del = id => { if(window.confirm("Delete booking?")) up("bk", bk.filter(b => b.id!==id)); };

  return (
    <div>
      <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text, marginBottom:28 }}>Bookings ({bk.length})</h2>
      {bk.length === 0 ? <p style={{ fontFamily:T.sans, fontSize:14, color:T.text3, padding:"60px 0", textAlign:"center" }}>No booking requests yet.</p> : bk.slice().reverse().map(b => (
        <div key={b.id} style={{ background:T.bg2, border:`1px solid ${T.border}`, padding:"18px 22px", marginBottom:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8, flexWrap:"wrap" }}>
                <p style={{ fontFamily:T.serif, fontSize:20, color:T.text }}>{b.name}</p>
                <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".1em", textTransform:"uppercase", padding:"3px 10px", background: b.status==="pending"?`${T.amber}18`:b.status==="confirmed"?`${T.green}18`:`${T.red}18`, color: b.status==="pending"?T.amber:b.status==="confirmed"?T.green:T.red }}>{b.status}</span>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"4px 20px", marginBottom:8 }}>
                {[["📧",b.email],["📞",b.phone||"—"],["🗓",b.date||"—"],["🎯",b.service],["📅",b.submitted||"—"]].map(([ic,v]) => <p key={ic+v} style={{ fontFamily:T.sans, fontSize:12, color:T.text2 }}><span style={{ marginRight:6 }}>{ic}</span>{v}</p>)}
              </div>
              {b.msg && <p style={{ fontFamily:T.sans, fontSize:13, color:T.text2, fontStyle:"italic" }}>"{b.msg}"</p>}
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {b.status==="pending" && <Btn sm onClick={() => setStatus(b.id,"confirmed")}>✓ Confirm</Btn>}
              {b.status==="pending" && <Btn sm ghost onClick={() => setStatus(b.id,"cancelled")}>✕ Cancel</Btn>}
              <Btn sm danger onClick={() => del(b.id)}>Delete</Btn>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── ADMIN: Messages ── */
function AMessages({ data, up, showT }) {
  const { ct } = data;
  const markRead = id => up("ct", ct.map(c => c.id===id ? { ...c, read:true } : c));
  const del      = id => { if(window.confirm("Delete message?")) up("ct", ct.filter(c => c.id!==id)); };

  return (
    <div>
      <h2 style={{ fontFamily:T.serif, fontSize:36, fontWeight:600, color:T.text, marginBottom:28 }}>Messages ({ct.length})</h2>
      {ct.length === 0 ? <p style={{ fontFamily:T.sans, fontSize:14, color:T.text3, padding:"60px 0", textAlign:"center" }}>No messages yet.</p> : ct.slice().reverse().map(c => (
        <div key={c.id} style={{ background:T.bg2, border:`1px solid ${T.border}`, borderLeft:`2px solid ${c.read ? T.border : T.amber}`, padding:"18px 22px", marginBottom:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:16 }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4, flexWrap:"wrap" }}>
                <p style={{ fontFamily:T.serif, fontSize:18, color:T.text }}>{c.name}</p>
                {!c.read && <span style={{ fontFamily:T.sans, fontSize:10, letterSpacing:".1em", padding:"2px 8px", background:`${T.amber}18`, color:T.amber }}>New</span>}
              </div>
              <p style={{ fontFamily:T.sans, fontSize:11, color:T.text2, marginBottom:8 }}>{c.email} · {c.date}</p>
              {c.subject && <p style={{ fontFamily:T.sans, fontSize:13, color:T.amber2, fontWeight:600, marginBottom:6 }}>{c.subject}</p>}
              <p style={{ fontFamily:T.sans, fontSize:14, color:T.text2, lineHeight:1.75 }}>{c.msg}</p>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {!c.read && <Btn sm ghost onClick={() => markRead(c.id)}>Mark Read</Btn>}
              <Btn sm danger onClick={() => del(c.id)}>Delete</Btn>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═════════════════════════════════════════════════════════
   GLOBAL CSS
═════════════════════════════════════════════════════════*/
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Outfit:wght@300;400;500;600&display=swap');

*, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
html { scroll-behavior:smooth; }
body { background:${T.bg}; }
::selection { background:${T.amber}44; }

::-webkit-scrollbar { width:4px; }
::-webkit-scrollbar-track { background:${T.bg}; }
::-webkit-scrollbar-thumb { background:${T.amber}66; border-radius:2px; }

@keyframes spin { to { transform:rotate(360deg); } }
@keyframes vline { 0%,100%{opacity:.12;} 50%{opacity:.55;} }

/* Hero entrances */
.hEye  { animation: hFade .9s ease .15s both; }
.hTit  { animation: hFade 1s  ease .35s both; }
.hSub  { animation: hFade .9s ease .55s both; }
.hBtns { animation: hFade .9s ease .72s both; }
@keyframes hFade { from{opacity:0;transform:translateY(28px);} to{opacity:1;transform:none;} }

/* Nav */
.nBtn:hover { color:${T.amber} !important; }
.dNav .nBtn { transition:color .2s; }

/* Buttons */
.pBtn:hover { background:${T.amber2} !important; }
.gBtn:hover { border-color:${T.amber} !important; color:${T.amber} !important; }

/* Service cards */
.svcCard:hover { background:${T.bg3} !important; }
.svcCard:hover .svcLine { width:100% !important; }

/* Project cards */
.projCard { transition:transform .3s; }
.projCard:hover { transform:translateY(-4px); }
.projCard:hover .projImg { transform:scale(1.05) !important; }

/* Gallery */
.gItem:hover img { transform:scale(1.07) !important; }
.gItem:hover .gOv { opacity:1 !important; }

/* Team */
.tmCard { transition:background .25s; }
.tmCard:hover { background:${T.bg3} !important; }

/* Reviews */
.rvCard:hover { border-bottom-color:${T.amber} !important; transform:translateY(-3px); }

/* Site inputs */
.si:focus { border-color:${T.amber} !important; outline:none; }
.si::placeholder { color:${T.text3}; }
.si option { background:${T.bg3}; }

/* Admin form inputs */
.fi:focus { border-color:${T.amber} !important; outline:none; }
.fi::placeholder { color:${T.text3}; }
.fi option { background:${T.bg3}; }

/* Upload hover reveal */
.uploadHover { pointer-events:none; }
*:hover > .uploadHover { opacity:1 !important; }

/* Responsive grid helpers */
@media(max-width:1024px) {
  .dNav  { display:none !important; }
  .burger{ display:flex !important; }
  .g3    { grid-template-columns:1fr 1fr !important; }
  .g4    { grid-template-columns:1fr 1fr !important; }
}
@media(max-width:640px) {
  .g2    { grid-template-columns:1fr !important; }
  .g3    { grid-template-columns:1fr !important; }
  .gGrid { grid-template-columns:1fr 1fr !important; grid-auto-rows:200px !important; }
}
`;
