import { useState, useEffect, useRef } from "react";

const ACCENT = "#6B3FA0";
const ACCENT_LIGHT = "#8B5FC0";
const ACCENT_BG = "#F5F0FA";
const ACCENT_BORDER = "#D4C4E8";
const DARK = "#1A1A1A";
const MUTED = "#6B6B6B";
const LIGHT_BG = "#FAFAFA";
const WHITE = "#FFFFFF";
const LOGO_SRC = "https://brindavanaccounts.com/wp-content/uploads/blm-logo-web.png";

// ─── Spring Physics Engine ─────────────────────────────────────
function useSpring(target, config = {}) {
  const { stiffness = 120, damping = 14, mass = 1 } = config;
  const val = useRef(target === 1 ? 0 : target);
  const vel = useRef(0);
  const [cur, setCur] = useState(val.current);
  const raf = useRef(null);
  const tgt = useRef(target);
  useEffect(() => {
    tgt.current = target;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.064);
      last = now;
      const dx = val.current - tgt.current;
      const acc = (-stiffness * dx - damping * vel.current) / mass;
      vel.current += acc * dt;
      val.current += vel.current * dt;
      setCur(val.current);
      if (Math.abs(vel.current) > 0.005 || Math.abs(dx) > 0.005) {
        raf.current = requestAnimationFrame(tick);
      } else {
        val.current = tgt.current;
        vel.current = 0;
        setCur(tgt.current);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, stiffness, damping, mass]);
  return cur;
}

function useScrollTrigger(threshold = 0.15) {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setTriggered(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, triggered };
}

function useParallax(speed = 0.15) {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const handler = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      setOffset(center * speed);
    };
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, [speed]);
  return { ref, offset };
}

// ─── Spring Reveal (physics-based scroll animation) ────────────
function SR({ children, delay = 0, dir = "up", stiff = 90, damp = 11, style = {} }) {
  const { ref, triggered } = useScrollTrigger();
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (triggered) { const t = setTimeout(() => setGo(true), delay * 1000); return () => clearTimeout(t); }
  }, [triggered, delay]);
  const p = useSpring(go ? 1 : 0, { stiffness: stiff, damping: damp });
  const d = 65;
  const tf = dir === "up" ? `translateY(${(1 - p) * d}px)`
    : dir === "left" ? `translateX(${(1 - p) * -d}px)`
    : dir === "right" ? `translateX(${(1 - p) * d}px)`
    : `scale(${0.88 + p * 0.12})`;
  return (
    <div ref={ref} style={{ opacity: Math.max(0, Math.min(1, p * 1.4)), transform: tf, willChange: "transform, opacity", ...style }}>
      {children}
    </div>
  );
}

function useCountUp(end, duration = 2000) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!started) return;
    let t0;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const t = Math.min((ts - t0) / duration, 1);
      const c1 = 1.70158, c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      setCount(Math.min(Math.floor(eased * end), end));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, end, duration]);
  return { count, ref };
}

function DotGrid({ opacity = 0.6, color = "#C8C8C8", size = 28 }) {
  return <div style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden", backgroundImage: `radial-gradient(circle, ${color} 1.2px, transparent 1.2px)`, backgroundSize: `${size}px ${size}px`, opacity }} />;
}


// ─── Navigation ────────────────────────────────────────────────
function Nav({ scrolled }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const services = ["Accounting & Bookkeeping","Advisory","Audit Co-ordination","Company Incorporation","Compliance","Corporate Secretary","Payroll","Tax Filing","Outsourced CFO","Nominee Director","Payments","Errand"];
  return (
    <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:1000,padding:scrolled?"10px 0":"18px 0",background:scrolled?"rgba(255,255,255,0.97)":"rgba(255,255,255,0.5)",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",borderBottom:scrolled?"1px solid #e8e8e8":"1px solid transparent",transition:"all 0.35s cubic-bezier(0.16,1,0.3,1)"}}>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <a href="/" style={{display:"flex",alignItems:"center",textDecoration:"none"}}><img src={LOGO_SRC} alt="Brindavan Accounts" style={{height:40}}/></a>
        <div style={{display:"flex",alignItems:"center",gap:36,fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:500,color:DARK}} className="desktop-nav">
          <a href="/" style={{color:DARK,textDecoration:"none"}}>Home</a>
          <a href="/about" style={{color:DARK,textDecoration:"none"}}>About</a>
          <div style={{position:"relative",cursor:"pointer"}} onMouseEnter={()=>setServicesOpen(true)} onMouseLeave={()=>setServicesOpen(false)}>
            <span style={{display:"flex",alignItems:"center",gap:4}}>Services<svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{transform:servicesOpen?"rotate(180deg)":"rotate(0)",transition:"transform 0.2s"}}><path d="M3 4.5L6 7.5L9 4.5" stroke={DARK} strokeWidth="1.5" strokeLinecap="round"/></svg></span>
            {servicesOpen&&<div style={{position:"absolute",top:"100%",left:-20,paddingTop:8,width:260}}><div style={{background:"white",borderRadius:12,padding:"8px 0",boxShadow:"0 12px 40px rgba(0,0,0,0.12)",border:"1px solid #eee"}}>{services.map(s=><a key={s} href={`/services/${s.toLowerCase().replace(/ & /g,"-").replace(/ /g,"-")}`} style={{display:"block",padding:"10px 20px",color:DARK,textDecoration:"none",fontSize:14,transition:"background 0.15s"}} onMouseEnter={e=>e.target.style.background=ACCENT_BG} onMouseLeave={e=>e.target.style.background="transparent"}>{s}</a>)}</div></div>}
          </div>
          <a href="/blog" style={{color:DARK,textDecoration:"none"}}>Blog</a>
          <a href="/contact" style={{color:DARK,textDecoration:"none"}}>Contact</a>
          <a href="/portal" style={{background:ACCENT,color:"white",padding:"10px 24px",borderRadius:100,textDecoration:"none",fontSize:14,fontWeight:600,transition:"all 0.2s"}} onMouseEnter={e=>{e.target.style.background=ACCENT_LIGHT;e.target.style.transform="translateY(-1px)"}} onMouseLeave={e=>{e.target.style.background=ACCENT;e.target.style.transform="translateY(0)"}}>Client Portal</a>
        </div>
        <button className="mobile-hamburger" onClick={()=>setMobileOpen(!mobileOpen)} style={{display:"none",background:"none",border:"none",cursor:"pointer",padding:8,color:DARK}}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">{mobileOpen?<path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>:<path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>}</svg>
        </button>
      </div>
      {mobileOpen&&<div className="mobile-menu" style={{position:"absolute",top:"100%",left:0,right:0,background:"white",borderBottom:"1px solid #eee",padding:"20px 32px",fontFamily:"'DM Sans',sans-serif"}}>
        {["Home","About","Services","Blog","Contact"].map(l=><a key={l} href={`/${l.toLowerCase()}`} style={{display:"block",padding:"12px 0",color:DARK,textDecoration:"none",fontSize:16,fontWeight:500,borderBottom:"1px solid #f0f0f0"}}>{l}</a>)}
        <a href="/portal" style={{display:"inline-block",marginTop:16,background:ACCENT,color:"white",padding:"12px 28px",borderRadius:100,textDecoration:"none",fontWeight:600}}>Client Portal</a>
      </div>}
    </nav>
  );
}

// ─── Hero ──────────────────────────────────────────────────────
function Hero() {
  const [vis, setVis] = useState(false);
  const { ref: pRef, offset } = useParallax(0.12);
  useEffect(() => { setTimeout(() => setVis(true), 150); }, []);
  const sy = useSpring(vis ? 0 : 55, { stiffness: 75, damping: 11 });
  const so = useSpring(vis ? 1 : 0, { stiffness: 55, damping: 14 });
  return (
    <section ref={pRef} style={{position:"relative",minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"140px 24px 80px",overflow:"hidden",background:WHITE}}>
      <DotGrid opacity={0.7} color="#CCCCCC" size={26}/>
      <div style={{position:"relative",zIndex:1,opacity:so,transform:`translateY(${sy+offset}px)`,willChange:"transform,opacity"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,border:`1.5px solid ${ACCENT_BORDER}`,borderRadius:100,padding:"8px 20px",marginBottom:40,background:"rgba(255,255,255,0.85)",backdropFilter:"blur(8px)"}}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill={ACCENT}><path d="M8 0L9.8 5.2L15.2 5.6L11.2 9.2L12.4 14.4L8 11.6L3.6 14.4L4.8 9.2L0.8 5.6L6.2 5.2Z"/></svg>
          <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:500,color:ACCENT}}>Trusted Since 2008 in Singapore</span>
        </div>
        <h1 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(38px,6.5vw,76px)",fontWeight:700,lineHeight:1.06,color:DARK,maxWidth:920,margin:"0 auto",letterSpacing:"-0.025em"}}>
          Your Business{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>Deserves</em><br/>Effortless Compliance
        </h1>
        <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(16px,2vw,20px)",color:MUTED,maxWidth:620,margin:"28px auto 0",lineHeight:1.65}}>
          Brindavan Accounts handles your accounting, tax filing, company incorporation, and compliance — so you can focus on growing your business in Singapore.
        </p>
        <div style={{display:"flex",gap:16,justifyContent:"center",marginTop:44,flexWrap:"wrap"}}>
          <a href="/contact" style={{fontFamily:"'DM Sans',sans-serif",background:ACCENT,color:"white",padding:"16px 40px",borderRadius:100,textDecoration:"none",fontSize:16,fontWeight:600,transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",boxShadow:`0 4px 24px ${ACCENT}40`}} onMouseEnter={e=>{e.target.style.background=ACCENT_LIGHT;e.target.style.transform="translateY(-3px) scale(1.03)";e.target.style.boxShadow=`0 10px 36px ${ACCENT}50`}} onMouseLeave={e=>{e.target.style.background=ACCENT;e.target.style.transform="translateY(0) scale(1)";e.target.style.boxShadow=`0 4px 24px ${ACCENT}40`}}>Get Started</a>
          <a href="/services" style={{fontFamily:"'DM Sans',sans-serif",background:"transparent",color:ACCENT,padding:"16px 40px",borderRadius:100,textDecoration:"none",fontSize:16,fontWeight:600,border:`1.5px solid ${ACCENT}`,transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)"}} onMouseEnter={e=>{e.target.style.background=ACCENT_BG;e.target.style.transform="translateY(-3px) scale(1.03)"}} onMouseLeave={e=>{e.target.style.background="transparent";e.target.style.transform="translateY(0) scale(1)"}}>Explore Services</a>
        </div>
      </div>
    </section>
  );
}

// ─── About + Metrics ───────────────────────────────────────────
function AboutMetrics() {
  const stats = [
    { end:37,suffix:"+",label:"Years of\nExperience",filled:false },
    { end:500,suffix:"+",label:"Businesses\nServed",filled:true },
    { end:12,suffix:"",label:"Service\nVerticals",filled:false },
    { end:99,suffix:"%",label:"Client\nRetention",filled:true },
  ];
  return (
    <section style={{position:"relative",padding:"100px 24px 80px",background:WHITE,overflow:"hidden"}}>
      <DotGrid opacity={0.45} color="#D5D5D5" size={28}/>
      <div style={{maxWidth:1100,margin:"0 auto",position:"relative",zIndex:1}}>
        <SR><div style={{textAlign:"center",marginBottom:12}}><span style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,color:MUTED,textTransform:"uppercase",letterSpacing:"0.12em"}}>ABOUT US</span></div>
          <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4.5vw,48px)",fontWeight:700,color:DARK,textAlign:"center",lineHeight:1.12,marginBottom:60}}>Built for{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>real-world</em> accounting ops</h2>
        </SR>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:48,alignItems:"center"}}>
          <SR delay={0.1} dir="left" stiff={65} damp={10}>
            <div style={{borderRadius:20,overflow:"hidden",border:`3px solid ${ACCENT_BORDER}`,boxShadow:"0 20px 60px rgba(107,63,160,0.1)",maxWidth:420,margin:"0 auto"}}>
              <img src="/uploads/IMG_8526.JPG" alt="Jayasri — Director of Brindavan Accounts" style={{width:"100%",height:"auto",display:"block",objectFit:"cover"}}/>
            </div>
            <div style={{textAlign:"center",marginTop:16}}>
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:16,color:DARK,fontWeight:600}}>Jayasri</p>
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:MUTED,marginTop:2,lineHeight:1.5}}>Founder & Director · 37+ Years in Audit, Finance & Consulting</p>
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,color:ACCENT,marginTop:4,fontWeight:500}}>Vishwa Maanya Award for Finance, 2024</p>
            </div>
          </SR>
          <SR delay={0.25} dir="right" stiff={65} damp={10}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              {stats.map((s,i)=>{
                const {count,ref}=useCountUp(s.end);
                return (<div key={i} ref={ref} style={{background:s.filled?ACCENT:WHITE,border:s.filled?"none":"1px solid #E5E5E5",borderRadius:16,padding:"32px 24px",textAlign:"left",transition:"transform 0.35s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.3s",cursor:"default"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px) scale(1.02)";e.currentTarget.style.boxShadow="0 16px 48px rgba(0,0,0,0.1)"}} onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0) scale(1)";e.currentTarget.style.boxShadow="none"}}>
                  <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:44,fontWeight:700,color:s.filled?WHITE:ACCENT,lineHeight:1,marginBottom:8}}>{count}{s.suffix}</div>
                  <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:s.filled?"rgba(255,255,255,0.8)":MUTED,fontWeight:500,whiteSpace:"pre-line",lineHeight:1.4}}>{s.label}</div>
                </div>);
              })}
            </div>
          </SR>
        </div>
      </div>
    </section>
  );
}

// ─── Problem Section ───────────────────────────────────────────
function ProblemSection() {
  const items = [
    {icon:"📋",title:"Complex Regulations",desc:"Singapore's IRAS, ACRA, and GST regulations change constantly. Missing a deadline means penalties."},
    {icon:"⏱️",title:"Time-Consuming Compliance",desc:"Annual returns, GST filings, payroll — the admin load takes you away from revenue-generating work."},
    {icon:"📊",title:"Scattered Documents",desc:"Bank statements, receipts, and tax docs across email, Dropbox, and desktops. No single source of truth."},
  ];
  return (
    <section style={{position:"relative",padding:"100px 24px",background:LIGHT_BG,overflow:"hidden"}}>
      <DotGrid opacity={0.5} color="#D0D0D0" size={28}/>
      <div style={{maxWidth:1100,margin:"0 auto",position:"relative",zIndex:1}}>
        <SR><h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4vw,46px)",fontWeight:700,color:DARK,textAlign:"center",lineHeight:1.15,marginBottom:12}}>Running a business in Singapore</h2>
        <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4vw,46px)",fontWeight:700,textAlign:"center",lineHeight:1.15,marginBottom:60,color:DARK}}><em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>shouldn't mean drowning</em> in paperwork</h2></SR>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
          {items.map((item,i)=>(
            <SR key={i} delay={i*0.13} stiff={70} damp={9}>
              <div style={{background:WHITE,border:"1px solid #E8E8E8",borderRadius:16,padding:36,transition:"all 0.35s cubic-bezier(0.34,1.56,0.64,1)",cursor:"default",height:"100%"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=ACCENT;e.currentTarget.style.transform="translateY(-6px) scale(1.01)";e.currentTarget.style.boxShadow="0 16px 48px rgba(0,0,0,0.07)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#E8E8E8";e.currentTarget.style.transform="translateY(0) scale(1)";e.currentTarget.style.boxShadow="none"}}>
                <div style={{fontSize:32,marginBottom:16}}>{item.icon}</div>
                <h3 style={{fontFamily:"'DM Sans',sans-serif",fontSize:20,fontWeight:600,color:DARK,marginBottom:10}}>{item.title}</h3>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:MUTED,lineHeight:1.65}}>{item.desc}</p>
              </div>
            </SR>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Workflow Section ──────────────────────────────────────────
function WorkflowSection() {
  const steps = [
    {num:"01",title:"Onboard",desc:"Sign up via the client portal. We create your secure document folder and assign your dedicated accountant."},
    {num:"02",title:"Upload",desc:"Drag and drop bank statements, receipts, and tax docs into your branded portal. No more email attachments."},
    {num:"03",title:"Process",desc:"Our team classifies transactions via Metro AI, files returns with IRAS, and keeps your books balanced."},
    {num:"04",title:"Report",desc:"Receive clear financial reports, compliance updates, and proactive reminders before every deadline."},
  ];
  const {ref:pRef,offset}=useParallax(0.06);
  return (
    <section ref={pRef} style={{position:"relative",padding:"100px 24px",background:WHITE,overflow:"hidden"}}>
      <DotGrid opacity={0.45} color="#D5D5D5" size={28}/>
      <div style={{maxWidth:1100,margin:"0 auto",position:"relative",zIndex:1,transform:`translateY(${offset*0.3}px)`}}>
        <SR><div style={{textAlign:"center",marginBottom:12}}><span style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,color:MUTED,textTransform:"uppercase",letterSpacing:"0.12em"}}>HOW IT WORKS</span></div>
        <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4vw,46px)",fontWeight:700,color:DARK,textAlign:"center",lineHeight:1.12,marginBottom:64}}>Simple.{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>Streamlined.</em> Stress-free.</h2></SR>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:0}}>
          {steps.map((step,i)=>(
            <SR key={i} delay={i*0.14} stiff={60} damp={8}>
              <div style={{padding:"0 24px",textAlign:"left",borderLeft:i>0?"1px solid #E5E5E5":"none",minHeight:200}}>
                <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:48,fontWeight:700,color:ACCENT,opacity:0.2,lineHeight:1,marginBottom:16}}>{step.num}</div>
                <h3 style={{fontFamily:"'DM Sans',sans-serif",fontSize:22,fontWeight:700,color:DARK,marginBottom:10}}>{step.title}</h3>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:MUTED,lineHeight:1.65}}>{step.desc}</p>
              </div>
            </SR>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Services Grid ─────────────────────────────────────────────
function ServicesSection() {
  const S = (d) => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5" dangerouslySetInnerHTML={{__html:d}}/>;
  const services = [
    {title:"Accounting & Bookkeeping",desc:"Full-cycle bookkeeping, financial statements, and cloud accounting for SMEs.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>},
    {title:"Company Incorporation",desc:"Register your Singapore company in 1 day. ACRA compliant. All entity types.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><path d="M3 21h18M5 21V7l8-4v18M13 21V7l6 3v11"/></svg>},
    {title:"Tax Filing",desc:"Corporate tax (Form C-S/C), personal tax, withholding tax. IRAS ASR+ compliant.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/><path d="M9 14l2 2 4-4"/></svg>},
    {title:"GST & Compliance",desc:"GST registration, quarterly F5 filing, and annual compliance calendar management.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>},
    {title:"Corporate Secretary",desc:"ACRA statutory filings, AGM/EGM resolutions, registered office, company registers.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>},
    {title:"Outsourced CFO",desc:"Strategic financial planning, cash flow management, and investor-ready reporting.",icon:<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>},
  ];
  return (
    <section style={{padding:"100px 24px",background:LIGHT_BG,position:"relative"}}>
      <DotGrid opacity={0.5} color="#D0D0D0" size={28}/>
      <div style={{maxWidth:1100,margin:"0 auto",position:"relative",zIndex:1}}>
        <SR><div style={{textAlign:"center",marginBottom:60}}>
          <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4vw,46px)",fontWeight:700,color:DARK,lineHeight:1.12}}>Everything your business needs,{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>under one roof</em></h2>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:17,color:MUTED,maxWidth:560,margin:"16px auto 0",lineHeight:1.6}}>From company setup to annual compliance, we cover every stage of your Singapore business journey.</p>
        </div></SR>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(310px,1fr))",gap:20}}>
          {services.map((s,i)=>(
            <SR key={i} delay={i*0.09} stiff={70} damp={10}>
              <div style={{background:WHITE,borderRadius:16,padding:36,border:"1px solid #E8E8E8",transition:"all 0.35s cubic-bezier(0.34,1.56,0.64,1)",cursor:"default",height:"100%"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=ACCENT;e.currentTarget.style.transform="translateY(-6px) scale(1.01)";e.currentTarget.style.boxShadow="0 16px 48px rgba(0,0,0,0.07)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#E8E8E8";e.currentTarget.style.transform="translateY(0) scale(1)";e.currentTarget.style.boxShadow="none"}}>
                <div style={{width:52,height:52,borderRadius:12,background:ACCENT_BG,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20}}>{s.icon}</div>
                <h3 style={{fontFamily:"'DM Sans',sans-serif",fontSize:19,fontWeight:600,color:DARK,marginBottom:8}}>{s.title}</h3>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:MUTED,lineHeight:1.65}}>{s.desc}</p>
              </div>
            </SR>
          ))}
        </div>
        <SR delay={0.4}><div style={{textAlign:"center",marginTop:48}}>
          <a href="/services" style={{fontFamily:"'DM Sans',sans-serif",color:ACCENT,fontSize:15,fontWeight:600,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:6,transition:"gap 0.2s"}} onMouseEnter={e=>e.currentTarget.style.gap="10px"} onMouseLeave={e=>e.currentTarget.style.gap="6px"}>View all 12 services<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke={ACCENT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
        </div></SR>
      </div>
    </section>
  );
}

// ─── Portal CTA ────────────────────────────────────────────────
function PortalSection() {
  return (
    <section style={{padding:"100px 24px",background:WHITE,position:"relative"}}>
      <DotGrid opacity={0.3} color="#D5D5D5" size={28}/>
      <SR dir="scale" stiff={75} damp={11}>
        <div style={{maxWidth:1000,margin:"0 auto",background:`linear-gradient(135deg,${ACCENT} 0%,#4A2580 100%)`,borderRadius:24,padding:"clamp(40px,6vw,80px)",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle,rgba(255,255,255,0.08) 1.2px,transparent 1.2px)",backgroundSize:"24px 24px"}}/>
          <div style={{position:"relative",zIndex:1,textAlign:"center"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.15)",borderRadius:100,padding:"6px 16px",marginBottom:28,fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,color:"rgba(255,255,255,0.9)"}}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="white"><path d="M7 0a7 7 0 100 14A7 7 0 007 0zm1 10H6V6h2v4zm0-5H6V3h2v2z"/></svg>NEW — Client Document Portal
            </div>
            <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(26px,4vw,42px)",fontWeight:700,color:"white",lineHeight:1.15,marginBottom:16}}>Upload documents.{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontWeight:400}}>Track everything.</em></h2>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:17,color:"rgba(255,255,255,0.75)",maxWidth:520,margin:"0 auto 36px",lineHeight:1.6}}>Securely upload bank statements, receipts, and tax documents through your branded portal. No more email attachments.</p>
            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <a href="/portal" style={{fontFamily:"'DM Sans',sans-serif",background:"white",color:ACCENT,padding:"14px 32px",borderRadius:100,textDecoration:"none",fontSize:15,fontWeight:600,transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)"}} onMouseEnter={e=>{e.target.style.transform="translateY(-3px) scale(1.03)";e.target.style.boxShadow="0 8px 24px rgba(0,0,0,0.2)"}} onMouseLeave={e=>{e.target.style.transform="translateY(0) scale(1)";e.target.style.boxShadow="none"}}>Access Portal</a>
              <a href="/contact" style={{fontFamily:"'DM Sans',sans-serif",background:"transparent",color:"white",padding:"14px 32px",borderRadius:100,textDecoration:"none",fontSize:15,fontWeight:600,border:"1.5px solid rgba(255,255,255,0.35)",transition:"all 0.2s"}} onMouseEnter={e=>e.target.style.borderColor="rgba(255,255,255,0.7)"} onMouseLeave={e=>e.target.style.borderColor="rgba(255,255,255,0.35)"}>Learn More</a>
            </div>
          </div>
        </div>
      </SR>
    </section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────
function Testimonials() {
  const ts = [
    {name:"Rachel Lim",co:"TechVenture Pte Ltd",text:"Brindavan has been handling our compliance and bookkeeping for 5 years. They're always ahead of deadlines and incredibly responsive."},
    {name:"Arun Mehta",co:"Spice Route Trading",text:"Company incorporation was done in one day. The team took care of everything from ACRA registration to bank account setup."},
    {name:"David Tan",co:"GreenLeaf Holdings",text:"Their outsourced CFO service transformed how we manage cash flow. Professional, detail-oriented, and always available."},
  ];
  return (
    <section style={{padding:"100px 24px",background:LIGHT_BG,position:"relative"}}>
      <DotGrid opacity={0.5} color="#D0D0D0" size={28}/>
      <div style={{maxWidth:1100,margin:"0 auto",position:"relative",zIndex:1}}>
        <SR><h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(28px,4vw,46px)",fontWeight:700,color:DARK,textAlign:"center",lineHeight:1.15,marginBottom:60}}>Trusted by{" "}<em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>500+ businesses</em> in Singapore</h2></SR>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:20}}>
          {ts.map((t,i)=>(
            <SR key={i} delay={i*0.12} stiff={70} damp={10}>
              <div style={{background:WHITE,borderRadius:16,padding:36,border:"1px solid #E8E8E8",height:"100%",transition:"all 0.35s cubic-bezier(0.34,1.56,0.64,1)"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-5px)";e.currentTarget.style.boxShadow="0 14px 44px rgba(0,0,0,0.07)"}} onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                <div style={{display:"flex",gap:4,marginBottom:16}}>{[...Array(5)].map((_,j)=><svg key={j} width="16" height="16" viewBox="0 0 16 16" fill={ACCENT}><path d="M8 0L9.8 5.2L15.2 5.6L11.2 9.2L12.4 14.4L8 11.6L3.6 14.4L4.8 9.2L0.8 5.6L6.2 5.2Z"/></svg>)}</div>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:DARK,lineHeight:1.7,marginBottom:24}}>"{t.text}"</p>
                <div><div style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:600,color:DARK}}>{t.name}</div><div style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:MUTED,marginTop:2}}>{t.co}</div></div>
              </div>
            </SR>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ Section ───────────────────────────────────────────────
function FAQSection() {
  const [oi, setOi] = useState(null);
  const faqs = [
    {q:"What services does Brindavan Accounts offer?",a:"We provide a comprehensive suite including accounting & bookkeeping, tax filing, company incorporation, GST registration and filing, corporate secretarial, payroll, audit coordination, advisory, and outsourced CFO services."},
    {q:"How long does it take to incorporate a company in Singapore?",a:"With all documents ready, we can incorporate your Singapore company within 1 business day via ACRA registration, registered address setup, and officer appointments."},
    {q:"What is the Client Document Portal?",a:"Our secure online portal lets you upload bank statements, receipts, tax documents, and contracts to your dedicated folder. Everything is organized, searchable, and accessible anytime."},
    {q:"Do you handle GST filing?",a:"Yes — from initial registration through quarterly F5 return submissions to IRAS. We maintain your compliance calendar so you never miss a deadline."},
    {q:"What are your fees?",a:"Pricing depends on scope and complexity. We offer competitive packages for startups, SMEs, and established businesses. Contact us for a personalized quotation."},
    {q:"How is my data kept secure?",a:"Documents are stored on Google's enterprise-grade infrastructure with encryption and redundancy. Role-based access ensures clients see only their files. All activity is logged in a tamper-proof audit trail."},
  ];
  return (
    <section style={{position:"relative",padding:"100px 24px",background:WHITE,overflow:"hidden"}}>
      <DotGrid opacity={0.4} color="#D5D5D5" size={28}/>
      <div style={{maxWidth:740,margin:"0 auto",position:"relative",zIndex:1}}>
        <SR><h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:"clamp(30px,4.5vw,50px)",fontWeight:700,color:DARK,textAlign:"center",lineHeight:1.1,marginBottom:56}}><em style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:ACCENT,fontWeight:400}}>Frequently</em> Asked Questions.</h2></SR>
        <div>{faqs.map((f,i)=>(
          <SR key={i} delay={i*0.07} stiff={80} damp={11}>
            <div style={{borderBottom:"1px solid #E8E8E8"}}>
              <button onClick={()=>setOi(oi===i?null:i)} style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"22px 0",background:"none",border:"none",cursor:"pointer",textAlign:"left"}}>
                <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:17,fontWeight:500,color:DARK,paddingRight:24}}>{f.q}</span>
                <div style={{width:36,height:36,minWidth:36,borderRadius:10,background:ACCENT,display:"flex",alignItems:"center",justifyContent:"center",transition:"transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",transform:oi===i?"rotate(45deg)":"rotate(0)"}}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
              </button>
              <div style={{maxHeight:oi===i?300:0,overflow:"hidden",transition:"max-height 0.5s cubic-bezier(0.34,1.56,0.64,1)"}}>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:MUTED,lineHeight:1.7,paddingBottom:22,paddingRight:60}}>{f.a}</p>
              </div>
            </div>
          </SR>
        ))}</div>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{background:LIGHT_BG,padding:"60px 24px 32px",fontFamily:"'DM Sans',sans-serif",borderTop:"1px solid #E5E5E5"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:40,marginBottom:48}}>
          <div><img src={LOGO_SRC} alt="Brindavan Accounts" style={{height:36,marginBottom:16}}/><p style={{fontSize:14,color:MUTED,lineHeight:1.65}}>Your trusted partner for accounting, tax, and corporate services in Singapore since 2008.</p></div>
          <div><h4 style={{fontSize:13,fontWeight:600,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:16}}>Services</h4>
            {["Accounting","Tax Filing","Incorporation","Compliance","Payroll","Corporate Secretary"].map(s=><a key={s} href="#" style={{display:"block",fontSize:14,color:DARK,textDecoration:"none",marginBottom:10,transition:"color 0.2s"}} onMouseEnter={e=>e.target.style.color=ACCENT} onMouseLeave={e=>e.target.style.color=DARK}>{s}</a>)}</div>
          <div><h4 style={{fontSize:13,fontWeight:600,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:16}}>Company</h4>
            {["About Us","Our Director","Testimonials","Blog","Contact"].map(s=><a key={s} href="#" style={{display:"block",fontSize:14,color:DARK,textDecoration:"none",marginBottom:10,transition:"color 0.2s"}} onMouseEnter={e=>e.target.style.color=ACCENT} onMouseLeave={e=>e.target.style.color=DARK}>{s}</a>)}</div>
          <div><h4 style={{fontSize:13,fontWeight:600,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:16}}>Contact</h4>
            <p style={{fontSize:14,color:DARK,lineHeight:1.8}}>+65 8139 8215<br/>info@brindavanaccounts.com<br/>Singapore</p>
            <a href="https://wa.me/6581398215" style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:16,padding:"10px 20px",borderRadius:100,background:"#25D366",color:"white",fontSize:13,fontWeight:600,textDecoration:"none",transition:"transform 0.3s cubic-bezier(0.34,1.56,0.64,1)"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px) scale(1.04)"} onMouseLeave={e=>e.currentTarget.style.transform="translateY(0) scale(1)"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.555 4.121 1.523 5.855L0 24l6.335-1.652A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.782 9.782 0 01-5.282-1.545l-.38-.225-3.937 1.027 1.054-3.84-.248-.394A9.762 9.762 0 012.182 12c0-5.41 4.408-9.818 9.818-9.818S21.818 6.59 21.818 12s-4.408 9.818-9.818 9.818z"/></svg>
              WhatsApp Us
            </a>
          </div>
        </div>
        <div style={{borderTop:"1px solid #E5E5E5",paddingTop:24,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <p style={{fontSize:13,color:MUTED}}>© 2026 Brindavan Accounts. All rights reserved.</p>
          <div style={{display:"flex",gap:20}}><a href="#" style={{fontSize:13,color:MUTED,textDecoration:"none"}}>Privacy Policy</a><a href="#" style={{fontSize:13,color:MUTED,textDecoration:"none"}}>Terms of Service</a></div>
        </div>
      </div>
    </footer>
  );
}

// ─── Main App ──────────────────────────────────────────────────
export default function BrindavanHomeV2() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400;1,9..40,500;1,9..40,600;1,9..40,700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>
      <style>{`*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}html{scroll-behavior:smooth}body{font-family:'DM Sans',-apple-system,sans-serif;background:${LIGHT_BG};-webkit-font-smoothing:antialiased}::selection{background:${ACCENT}30;color:${DARK}}@media(max-width:768px){.desktop-nav{display:none!important}.mobile-hamburger{display:block!important}}@media(min-width:769px){.mobile-menu{display:none!important}}`}</style>
      <Nav scrolled={scrolled}/>
      <Hero/>
      <AboutMetrics/>
      <ProblemSection/>
      <WorkflowSection/>
      <ServicesSection/>
      <PortalSection/>
      <Testimonials/>
      <FAQSection/>
      <Footer/>
    </>
  );
}
