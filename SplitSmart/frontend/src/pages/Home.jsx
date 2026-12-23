
import React, { useEffect, useRef, useState } from "react";
import {
  Wallet,
  ArrowRight,
  ArrowUpRight,
  Users,
  Receipt,
  ChartNoAxesCombined,
  ShieldCheck,
  CheckCircle2,
  Menu,
  X,
  Sparkles,
  TrendingUp,
  CircleDollarSign,
  MoveUpRight,
  Zap,
  Clock3,
  ChevronDown,
  Plus,
  ArrowDownLeft,
} from "lucide-react";


function Home({ onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pageRef = useRef(null);

  const navigate = (page) => {
    setMenuOpen(false);
    if (onNavigate) onNavigate(page);
  };
  // 3D CARD MOUSE MOVEMENT
const handleCardMouseMove = (e) => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();

  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  // Calculate mouse position
  const rotateY = ((mouseX - centerX) / centerX) * 4;
const rotateX = ((centerY - mouseY) / centerY) * 4;

  card.style.transform = `
    perspective(1200px)
    rotateX(${rotateX}deg)
    rotateY(${rotateY}deg)
    translateY(-4px)
scale(1.012)
  `;
};

// RESET CARD POSITION
const handleCardMouseLeave = (e) => {
  e.currentTarget.style.transform = "";
};

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const elements = root.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
  const handleHeroMouseMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();

  e.currentTarget.style.setProperty(
    "--cursor-x",
    `${e.clientX - rect.left}px`
  );

  e.currentTarget.style.setProperty(
    "--cursor-y",
    `${e.clientY - rect.top}px`
  );
};

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="home-page" ref={pageRef}>
      {/* NAVIGATION */}
      <nav className="home-navbar">
        <a
          href="#home"
          className="home-logo"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("home");
          }}
        >
          <div className="home-logo-icon">
            <img
  src="/rs-logo.png"
  alt="SplitSmart"
  className="home-logo-image"
/>
          </div>
          <span>Split<span className="logo-smart">Smart.</span></span>
        </a>

        <div className="home-nav-links">
          <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo("home"); }}>
            Home
          </a>
          <a href="#features" onClick={(e) => { e.preventDefault(); scrollTo("features"); }}>
            Features
          </a>
          <a href="#about" onClick={(e) => { e.preventDefault(); scrollTo("about"); }}>
            About
          </a>
        </div>

        <div className="home-nav-actions">
          <button className="home-login-btn" onClick={() => navigate("login")}>
            Log in
          </button>
          <button className="home-signup-btn" onClick={() => navigate("signup")}>
            Get started <ArrowUpRight size={17} />
          </button>
        </div>

        <button
          className="home-mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        {menuOpen && (
          <div className="home-mobile-dropdown">
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo("home"); }}>
              Home
            </a>
            <a href="#features" onClick={(e) => { e.preventDefault(); scrollTo("features"); }}>
              Features
            </a>
            <a href="#about" onClick={(e) => { e.preventDefault(); scrollTo("about"); }}>
              About
            </a>
            <div className="mobile-dropdown-divider" />
            <button onClick={() => navigate("login")}>Log in</button>
            <button className="mobile-dropdown-signup" onClick={() => navigate("signup")}>
              Create account <ArrowRight size={16} />
            </button>
          </div>
        )}
      </nav>

      {/* HERO */}
      <main>
        <section
  className="home-hero"
  id="home"
  onMouseMove={handleHeroMouseMove}
>
          <div className="hero-background-glow" />
          <div className="hero-grid-pattern" />
          <div className="hero-cursor-glow" />
        <div className="money-particles" aria-hidden="true">
  <span className="money-note note-one">₹</span>
  <span className="money-note note-two">₹</span>
  <span className="money-note note-three">₹</span>
  <span className="money-note note-four">₹</span>
  <span className="money-note note-five">₹</span>
  <span className="money-note note-six">₹</span>
</div>
          <div className="home-hero-content">
            <div className="home-hero-tag">
              <span className="hero-tag-dot" />
              <Sparkles size={14} />
              <span>THE SMARTER WAY TO SHARE</span>
            </div>

            <h1>
              Money brings
              <br />
              us <span className="hero-title-highlight">together.</span>
              <br />
              Not apart.
            </h1>

            <p className="hero-description">
              Group expenses shouldn't be complicated.
              Split bills, track every contribution and settle
              up with friends — without the awkward maths.
            </p>

            <div className="home-hero-actions">
              <button
                className="home-primary-btn"
                onClick={() => navigate("signup")}
              >
                Start splitting <ArrowUpRight size={19} />
              </button>
              <button
                className="home-secondary-btn"
                onClick={() => scrollTo("features")}
              >
                Explore features <ArrowDownLeft size={17} />
              </button>
            </div>

            <div className="hero-bottom-note">
              <div className="hero-mini-avatars">
                <span>R</span>
                <span>A</span>
                <span>K</span>
                <span>+</span>
              </div>
              <div>
                <strong>Better together.</strong>
                <span>Every expense, in one place.</span>
              </div>
            </div>
          </div>

          {/* DASHBOARD VISUAL */}
          <div className="home-hero-visual">
            <div className="visual-orbit visual-orbit-one" />
            <div className="visual-orbit visual-orbit-two" />
            {/* FLOATING FINANCE CHIPS */}
<div className="dashboard-float-chip chip-balance">
  <span className="chip-icon">₹</span>
  <div>
    <strong>Balanced</strong>
    <small>Group expenses</small>
  </div>
  <CheckCircle2 size={15} />
</div>

<div className="dashboard-float-chip chip-expense">
  <span className="chip-icon">↗</span>
  <div>
    <strong>₹850</strong>
    <small>Shared expense</small>
  </div>
</div>

            <div className="visual-floating-label visual-label-one">
              <div className="floating-label-icon">
                <TrendingUp size={17} />
              </div>
              <div>
                <strong>Everything balanced</strong>
                <span>Less confusion, more clarity</span>
              </div>
            </div>

           <div
  className="hero-dashboard-card"
  onMouseMove={handleCardMouseMove}
  onMouseLeave={handleCardMouseLeave}
>
              <div className="dashboard-topbar">
                <div className="dashboard-brand">
                  <div className="dashboard-brand-icon">
                    <Wallet size={16} />
                  </div>
                  <span>SplitSmart <i>preview</i></span>
                </div>
                <div className="dashboard-menu-dots">
                  <span /><span /><span />
                </div>
              </div>

              <div className="dashboard-heading">
                <div>
                  <span className="dashboard-eyebrow">YOUR GROUP SPACE</span>
                  <h3>Weekend escape <span>↗</span></h3>
                  <p>4 members · Shared expenses</p>
                </div>
                <div className="dashboard-group-avatar">
                  <Users size={20} />
                </div>
              </div>

              <div className="dashboard-total-card">
                <div className="total-card-top">
                  <span>Total group spending</span>
                  <span className="total-period">THIS TRIP</span>
                </div>
                <h2>₹12,500<span>.00</span></h2>
                <div className="total-card-bottom">
                  <div className="total-card-status">
                    <CheckCircle2 size={14} /> Expenses organised
                  </div>
                  <div className="total-card-icon">
                    <ChartNoAxesCombined size={19} />
                  </div>
                </div>
                <div className="total-progress">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="dashboard-members-heading">
                <strong>Group contributions</strong>
                <span>View all <ArrowUpRight size={13} /></span>
              </div>

              <div className="dashboard-member-list">
                <div className="dashboard-member">
                  <div className="dashboard-member-avatar member-r">R</div>
                  <div className="dashboard-member-info">
                    <strong>Rithun</strong>
                    <span>You</span>
                  </div>
                  <strong className="member-amount">₹3,500</strong>
                </div>
                <div className="dashboard-member">
                  <div className="dashboard-member-avatar member-a">A</div>
                  <div className="dashboard-member-info">
                    <strong>Arun</strong>
                    <span>Member</span>
                  </div>
                  <strong className="member-amount">₹3,000</strong>
                </div>
                <div className="dashboard-member">
                  <div className="dashboard-member-avatar member-s">S</div>
                  <div className="dashboard-member-info">
                    <strong>Sanjay</strong>
                    <span>Member</span>
                  </div>
                  <strong className="member-amount">₹3,500</strong>
                </div>
                <div className="dashboard-member">
                  <div className="dashboard-member-avatar member-k">K</div>
                  <div className="dashboard-member-info">
                    <strong>Karthik</strong>
                    <span>Member</span>
                  </div>
                  <strong className="member-amount">₹2,500</strong>
                </div>
              </div>

              <div className="dashboard-settlement">
                <div className="settlement-icon">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <strong>Stay on top of balances</strong>
                  <span>Know who owes whom.</span>
                </div>
                <ArrowUpRight size={17} />
              </div>
            </div>

            <div className="visual-floating-label visual-label-two">
              <div className="floating-label-icon receipt-float">
                <Receipt size={18} />
              </div>
              <div>
                <strong>Expense added</strong>
                <span>Shared with your group</span>
              </div>
              <div className="floating-live-dot" />
            </div>

            <div className="visual-floating-label visual-label-three">
              <div className="floating-label-icon money-float">
                <CircleDollarSign size={19} />
              </div>
              <div>
                <strong>₹3,125</strong>
                <span>Equal share example</span>
              </div>
            </div>
          </div>

          <div className="hero-scroll-indicator">
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown size={16} />
          </div>
        </section>

        {/* MARQUEE */}
        <section className="home-marquee">
          <div className="marquee-track">
            {[0, 1].map((item) => (
              <div className="marquee-content" key={item}>
                <span>SHARE SMARTER</span><i>✳</i>
                <span>TRACK TOGETHER</span><i>✳</i>
                <span>SETTLE SIMPLER</span><i>✳</i>
                <span>KEEP FRIENDSHIPS</span><i>✳</i>
              </div>
            ))}
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="home-intro-section">
          <div className="intro-left reveal">
            <span className="section-eyebrow">A BETTER WAY TO SPLIT</span>
            <h2>
              Good times
              <br />
              shouldn't come
              <br />
              with <span>calculations.</span>
            </h2>
          </div>
          <div className="intro-right reveal">
            <div className="intro-line" />
            <p>
              From weekend trips to everyday shared bills,
              SplitSmart brings your group's money matters
              into one simple space.
            </p>
            <button onClick={() => navigate("signup")} className="intro-link">
              Make your first group <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

        {/* FEATURES */}
        <section className="home-features" id="features">
          <div className="features-header reveal">
            <div>
              <span className="section-eyebrow">BUILT FOR YOUR GROUP</span>
              <h2>
                Less sorting.
                <br />
                <span>More living.</span>
              </h2>
            </div>
            <p>
              Everything you need to keep shared spending
              organised, transparent and stress-free.
            </p>
          </div>

          <div className="home-feature-grid">
            <article className="home-feature-card feature-large reveal">
              <div className="feature-card-top">
                <div className="home-feature-icon feature-icon-navy">
                  <Users size={24} />
                </div>
                <span className="feature-number">01 / GROUPS</span>
              </div>
              <div className="feature-illustration group-illustration">
                <div className="group-orbit" />
                <div className="group-person person-one">R</div>
                <div className="group-person person-two">A</div>
                <div className="group-person person-three">K</div>
                <div className="group-person person-four">S</div>
                <div className="group-center"><Users size={25} /></div>
              </div>
              <div className="feature-card-content">
                <h3>Bring your people together.</h3>
                <p>
                  Create groups, add members and keep every
                  shared expense organised in one place.
                </p>
              </div>
              <span className="feature-card-index">01</span>
            </article>

            <article className="home-feature-card reveal">
              <div className="feature-card-top">
                <div className="home-feature-icon feature-icon-blue">
                  <Receipt size={23} />
                </div>
                <span className="feature-number">02 / TRACK</span>
              </div>
              <div className="feature-mini-visual">
                <div className="mini-receipt">
                  <div className="mini-receipt-head">
                    <span>EXPENSES</span>
                    <Plus size={15} />
                  </div>
                  <div className="mini-receipt-row"><span>Food</span><b>₹850</b></div>
                  <div className="mini-receipt-row"><span>Travel</span><b>₹1,200</b></div>
                  <div className="mini-receipt-row"><span>Stay</span><b>₹2,500</b></div>
                  <div className="mini-receipt-line" />
                  <div className="mini-receipt-total"><span>Total</span><b>₹4,550</b></div>
                </div>
              </div>
              <div className="feature-card-content">
                <h3>Every rupee accounted for.</h3>
                <p>Record expenses and understand exactly where the group's money goes.</p>
              </div>
              <span className="feature-card-index">02</span>
            </article>

            <article className="home-feature-card reveal">
              <div className="feature-card-top">
                <div className="home-feature-icon feature-icon-green">
                  <ChartNoAxesCombined size={23} />
                </div>
                <span className="feature-number">03 / SETTLE</span>
              </div>
              <div className="feature-mini-visual settlement-illustration">
                <div className="settlement-person"><span>R</span><b>Rithun</b></div>
                <div className="settlement-flow">
                  <span /><ArrowRight size={18} /><span />
                </div>
                <div className="settlement-person"><span>A</span><b>Arun</b></div>
                <div className="settlement-amount">₹500 <CheckCircle2 size={14} /></div>
              </div>
              <div className="feature-card-content">
                <h3>Clear balances. Clear minds.</h3>
                <p>Understand who owes whom and simplify the settlement process.</p>
              </div>
              <span className="feature-card-index">03</span>
            </article>

            <article className="home-feature-card feature-wide reveal">
              <div className="feature-wide-copy">
                <div className="feature-card-top">
                  <div className="home-feature-icon feature-icon-purple">
                    <ShieldCheck size={23} />
                  </div>
                  <span className="feature-number">04 / EXPERIENCE</span>
                </div>
                <div className="feature-card-content">
                  <h3>Simple by design. Useful every day.</h3>
                  <p>
                    A clean, straightforward experience that helps
                    your group focus on moments, not money confusion.
                  </p>
                </div>
              </div>
              <div className="feature-wide-art">
                <div className="wide-art-circle circle-one" />
                <div className="wide-art-circle circle-two" />
                <div className="wide-art-card">
                  <Zap size={22} />
                  <strong>Everything</strong>
                  <span>in one place.</span>
                  <div className="wide-art-check"><CheckCircle2 size={16} /> Organised</div>
                </div>
              </div>
              <span className="feature-card-index">04</span>
            </article>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="home-process-section">
          <div className="process-heading reveal">
            <span className="section-eyebrow">NO COMPLICATED STEPS</span>
            <h2>
              Three steps.
              <br />
              <span>That's all it takes.</span>
            </h2>
          </div>

          <div className="process-grid">
            <div className="process-step reveal">
              <span className="process-number">01</span>
              <div className="process-icon"><Users size={23} /></div>
              <h3>Create a group</h3>
              <p>Bring your friends together in a shared group.</p>
              <div className="process-line" />
            </div>
            <div className="process-step reveal">
              <span className="process-number">02</span>
              <div className="process-icon"><Receipt size={23} /></div>
              <h3>Add expenses</h3>
              <p>Record bills and contributions as you go.</p>
              <div className="process-line" />
            </div>
            <div className="process-step reveal">
              <span className="process-number">03</span>
              <div className="process-icon"><CheckCircle2 size={23} /></div>
              <h3>Settle with ease</h3>
              <p>Check balances and make settling up simpler.</p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="home-cta" id="about">
          <div className="cta-glow" />
          <div className="cta-pattern" />
          <div className="cta-content reveal">
            <span className="cta-eyebrow">
              <Sparkles size={14} /> MAKE SHARING SIMPLE
            </span>
            <h2>
              Keep the memories.
              <br />
              <span>Forget the maths.</span>
            </h2>
            <p>
              Start organising your shared expenses
              and enjoy more of what matters.
            </p>
            <button
              className="home-cta-btn"
              onClick={() => navigate("signup")}
            >
              Create your account <ArrowUpRight size={19} />
            </button>
            <div className="cta-footnote">
              <ShieldCheck size={15} /> A simpler way to manage group expenses.
            </div>
          </div>
          <div className="cta-decoration-card reveal">
            <div className="cta-card-icon"><Wallet size={22} /></div>
            <span>THE GROUP WALLET</span>
            <strong>Shared moments.<br />Clear balances.</strong>
            <div className="cta-card-bottom">
              <div className="cta-card-avatars"><i>R</i><i>A</i><i>K</i></div>
              <span>Better together <MoveUpRight size={14} /></span>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="home-footer">
        <a
          href="#home"
          className="home-logo"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("home");
          }}
        >
          <img
  src="/rs-logo.png"
  alt="SplitSmart"
  className="home-logo-image"
/> 
          <span>Split<span className="logo-smart">Smart.</span></span>
        </a>
        <p>© 2026 SplitSmart. Made for sharing.</p>
        <button
          className="footer-back-top"
          onClick={() => scrollTo("home")}
        >
          Back to top <ArrowUpRight size={15} />
        </button>
      </footer>
    </div>
  );
}

export default Home;
