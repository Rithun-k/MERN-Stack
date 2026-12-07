
import React from "react";
import {
  Wallet,
  ArrowRight,
  Users,
  Receipt,
  ChartNoAxesCombined,
  ShieldCheck,
  CheckCircle,
  Menu,
} from "lucide-react";

function Home({ onNavigate }) {
  return (
    <div className="home-page">
      {/* Navigation */}
      <nav className="home-navbar">
        <div className="home-logo">
          <div className="home-logo-icon">
            <Wallet size={24} />
          </div>
          <span>SplitSmart</span>
        </div>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="home-nav-actions">
          <button
            className="home-login-btn"
            onClick={() => onNavigate("login")}
          >
            Login
          </button>

          <button
            className="home-signup-btn"
            onClick={() => onNavigate("signup")}
          >
            Create Account
            <ArrowRight size={17} />
          </button>
        </div>

        <button
          className="home-mobile-menu"
          onClick={() => onNavigate("login")}
          aria-label="Go to login"
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="home-hero" id="home">
        <div className="home-hero-content">
          <div className="home-hero-tag">
            <span className="hero-tag-dot"></span>
            SMARTER WAY TO MANAGE SHARED EXPENSES
          </div>

          <h1>
            Split expenses.
            <br />
            <span>Not friendships.</span>
          </h1>

          <p>
            Sharing expenses with friends should be simple.
            Track group spending, calculate balances and
            manage settlements all in one place.
          </p>

          <div className="home-hero-actions">
            <button
              className="home-primary-btn"
              onClick={() => onNavigate("signup")}
            >
              Get Started
              <ArrowRight size={19} />
            </button>

            <button
              className="home-secondary-btn"
              onClick={() => onNavigate("login")}
            >
              I already have an account
            </button>
          </div>

          <div className="home-trust-info">
            <div className="trust-avatars">
              <span>R</span>
              <span>A</span>
              <span>S</span>
            </div>
            <p>Make group expenses simple and transparent.</p>
          </div>
        </div>

        {/* Expense Preview */}
        <div className="home-hero-visual">
          <div className="expense-preview-card">
            <div className="preview-header">
              <div>
                <span className="preview-label">GROUP OVERVIEW</span>
                <h3>Weekend Trip</h3>
              </div>
              <div className="preview-wallet-icon">
                <Wallet size={21} />
              </div>
            </div>

            <div className="preview-total">
              <span>Total group expenses</span>
              <h2>₹12,500.00</h2>
              <span className="preview-status">
                <CheckCircle size={14} />
                Expenses tracked
              </span>
            </div>

            <div className="preview-divider"></div>

            <div className="preview-members-heading">
              <span>Group members</span>
              <span>4 people</span>
            </div>

            <div className="preview-member">
              <div className="member-avatar avatar-purple">R</div>
              <div className="member-info">
                <strong>Rithun</strong>
                <span>You</span>
              </div>
              <strong>₹3,500</strong>
            </div>

            <div className="preview-member">
              <div className="member-avatar avatar-blue">A</div>
              <div className="member-info">
                <strong>Arun</strong>
                <span>Group member</span>
              </div>
              <strong>₹3,000</strong>
            </div>

            <div className="preview-member">
              <div className="member-avatar avatar-orange">S</div>
              <div className="member-info">
                <strong>Sanjay</strong>
                <span>Group member</span>
              </div>
              <strong>₹3,500</strong>
            </div>

            <div className="preview-member">
              <div className="member-avatar avatar-green">K</div>
              <div className="member-info">
                <strong>Karthik</strong>
                <span>Group member</span>
              </div>
              <strong>₹2,500</strong>
            </div>

            <div className="preview-settlement">
              <div className="settlement-check">
                <CheckCircle size={19} />
              </div>
              <div>
                <strong>Stay on top of balances</strong>
                <span>Know who owes whom.</span>
              </div>
            </div>
          </div>

          <div className="floating-card floating-card-top">
            <div className="floating-icon">
              <Receipt size={20} />
            </div>
            <div>
              <strong>Expense added</strong>
              <span>Group spending updated</span>
            </div>
          </div>

          <div className="floating-card floating-card-bottom">
            <div className="floating-icon green-icon">
              <ChartNoAxesCombined size={20} />
            </div>
            <div>
              <strong>Smart settlements</strong>
              <span>Clear balances, less confusion</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="home-features" id="features">
        <div className="home-section-heading">
          <span>WHY SPLITSMART?</span>
          <h2>Everything you need to split smarter</h2>
          <p>
            Keep your shared expenses organised without
            complicated calculations.
          </p>
        </div>

        <div className="home-feature-grid">
          <div className="home-feature-card">
            <div className="home-feature-icon purple-feature">
              <Users size={25} />
            </div>
            <h3>Group Management</h3>
            <p>
              Create groups, add members and manage shared
              expenses in one place.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon blue-feature">
              <Receipt size={25} />
            </div>
            <h3>Expense Tracking</h3>
            <p>
              Record expenses, view spending history and
              understand how money is shared.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon green-feature">
              <ChartNoAxesCombined size={25} />
            </div>
            <h3>Smart Settlements</h3>
            <p>
              Calculate who owes whom and make group
              balances easier to understand.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon orange-feature">
              <ShieldCheck size={25} />
            </div>
            <h3>Simple Experience</h3>
            <p>
              A clean and organised way to manage shared
              spending with your group.
            </p>
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section className="home-cta" id="about">
        <div>
          <span>START WITH SPLITSMART</span>
          <h2>Make every split simple.</h2>
          <p>
            Bring your group expenses together and spend
            more time enjoying the moments.
          </p>
        </div>

        <button
          className="home-cta-btn"
          onClick={() => onNavigate("signup")}
        >
          Create Your Free Account
          <ArrowRight size={18} />
        </button>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-logo">
          <div className="home-logo-icon">
            <Wallet size={21} />
          </div>
          <span>SplitSmart</span>
        </div>

        <p>© 2026 SplitSmart. Make every split simple.</p>
      </footer>
    </div>
  );
}

export default Home;
