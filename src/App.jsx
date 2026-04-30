import React, { useState, useEffect, useRef } from 'react';

const features = [
  {
    title: 'Blog Generator',
    description: 'Turn rough ideas into polished long-form articles with structure, tone, and SEO-ready sections.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4.75A2.75 2.75 0 0 0 4.25 7.5v9A2.75 2.75 0 0 0 7 19.25h10A2.75 2.75 0 0 0 19.75 16.5v-9A2.75 2.75 0 0 0 17 4.75H7Zm1.25 3.5h7.5m-7.5 3h7.5m-7.5 3h4.5" />
      </svg>
    ),
  },
  {
    title: 'Email Writer',
    description: 'Draft outreach, follow-ups, and client emails in seconds with smart formatting and clear messaging.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m4.75 7.75 6.266 4.7a1.75 1.75 0 0 0 2.1 0l6.134-4.7m-11.5 8h8.5m-11-11h13.5A1.75 1.75 0 0 1 20.5 6.5v11a1.75 1.75 0 0 1-1.75 1.75H5.25A1.75 1.75 0 0 1 3.5 17.5v-11A1.75 1.75 0 0 1 5.25 4.75Z" />
      </svg>
    ),
  },
  {
    title: 'Social Media Content',
    description: 'Create scroll-stopping captions and campaign-ready posts tailored to each platform and audience.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.75c4.556 0 8.25 3.414 8.25 7.625 0 4.212-3.694 7.625-8.25 7.625-.943 0-1.85-.146-2.694-.415L4.5 20.25l1.66-3.489C4.57 15.37 3.75 13.47 3.75 11.375 3.75 7.164 7.444 3.75 12 3.75Zm-3.25 6.875h6.5m-6.5 3h4" />
      </svg>
    ),
  },
  {
    title: 'Smart Content Optimization',
    description: 'Refine grammar, clarity, and style automatically while keeping your original voice intact.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m13.5 4.75 1.24 2.514 2.76.403-2 1.95.472 2.756L13.5 11.07l-2.472 1.303L11.5 9.617l-2-1.95 2.76-.403L13.5 4.75Zm-6 8 1.02 2.067 2.28.334-1.65 1.608.39 2.272L7.5 17.95l-2.04 1.08.39-2.272-1.65-1.608 2.28-.334L7.5 12.75Zm10.5 1.5 1.02 2.067 2.28.334-1.65 1.608.39 2.272-2.04-1.08-2.04 1.08.39-2.272-1.65-1.608 2.28-.334L18 14.25Z" />
      </svg>
    ),
  },
]

const testimonials = [
  {
    name: 'Sophia Lee',
    role: 'Content Strategist',
    review: 'WriteAI helped our team cut drafting time in half while keeping the tone polished and on-brand.',
    avatar: 'SL',
  },
  {
    name: 'Marcus Chen',
    role: 'Startup Founder',
    review: 'The blog and email tools feel like having a fast, dependable copywriter built into our workflow.',
    avatar: 'MC',
  },
  {
    name: 'Ava Patel',
    role: 'Growth Marketer',
    review: 'From social posts to campaign ideas, the outputs are consistently sharp, useful, and easy to customize.',
    avatar: 'AP',
  },
]



function TypingText({ text, speed = 30, onComplete }) {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayedText('');
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, speed, onComplete]);

  return <span>{displayedText}</span>;
}

function RevealOnScroll({ children, className = '', delay = 0 }) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(domRef.current);
        }
      });
    }, { threshold: 0.1 });

    const currentRef = domRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`${className} scroll-reveal ${isVisible ? 'is-visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const stars = Array.from({ length: 5 })


function App() {
  const [userPrompt, setUserPrompt] = useState('');
  const [writingType, setWritingType] = useState('Blog');
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGenerate = async () => {
    if (!userPrompt.trim()) {
      setError('Please enter a prompt first.');
      return;
    }
    setError('');
    setIsGenerating(true);
    setGeneratedOutput('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: userPrompt,
          writingType: writingType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content');
      }

      setGeneratedOutput(data.output);
    } catch (err) {
      console.error('Generation Error:', err);
      setError(err.message || 'An error occurred while connecting to the AI server.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="bg-orb bg-orb-one" />
      <div className="bg-orb bg-orb-two" />
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <nav className="nav container">
          <a className="logo" href="#top" aria-label="WriteAI home">
            <span className="logo-mark">W</span>
            <span>WriteAI</span>
          </a>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#demo">Demo</a>
            <a href="#reviews">Reviews</a>
            <a className="button button-small button-ghost" href="#cta" onClick={(e) => {
              e.preventDefault();
              document.getElementById('cta').scrollIntoView({ behavior: 'smooth' });
            }}>
              Get Started
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero container section">
          <RevealOnScroll className="hero-copy">
            <span className="eyebrow">AI Writing Assistant for fast-moving teams</span>
            <h1>Write Better Content With AI</h1>
            <p className="hero-text">
              WriteAI helps founders, marketers, and creators produce blogs, emails, and social content
              with polished structure, brand-safe tone, and lightning-fast iteration.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#cta" onClick={(e) => {
                e.preventDefault();
                document.getElementById('cta').scrollIntoView({ behavior: 'smooth' });
              }}>
                Start Writing
              </a>
              <a className="button button-secondary" href="#demo" onClick={(e) => {
                e.preventDefault();
                document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
              }}>
                See Demo
              </a>
            </div>
            <div className="hero-metrics">
              <div>
                <strong>50k+</strong>
                <span>Writers onboarded</span>
              </div>
              <div>
                <strong>4.9/5</strong>
                <span>Average satisfaction</span>
              </div>
              <div>
                <strong>3x faster</strong>
                <span>Content delivery</span>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="hero-visual" delay={200}>
            <div className="hero-card hero-card-top float-animation">
              <div className="window-dots">
                <span />
                <span />
                <span />
              </div>
              <div className="dashboard-tag">Live AI Workspace</div>
              <div className="dashboard-prompt">
                <span>Prompt</span>
                <p>Create a product launch email for our AI writing assistant.</p>
              </div>
              <div className="dashboard-output">
                <div className="output-header">
                  <span>Generated draft</span>
                  <span className="badge">Optimized</span>
                </div>
                <div className="output-lines">
                  <span className="line line-full typing-line" style={{ animationDelay: '0.5s' }} />
                  <span className="line line-mid typing-line" style={{ animationDelay: '1.2s' }} />
                  <span className="line line-full typing-line" style={{ animationDelay: '1.9s' }} />
                  <span className="line line-short typing-line" style={{ animationDelay: '2.6s' }} />
                </div>
              </div>
              <div className="floating-chip chip-top pulse-animation">Tone: Professional</div>
              <div className="floating-chip chip-bottom">SEO Score +18%</div>
            </div>
          </RevealOnScroll>
        </section>

        <section id="features" className="section container">
          <RevealOnScroll className="section-heading centered">
            <span className="eyebrow">Features</span>
            <h2>Everything you need to create better content</h2>
            <p>
              Purpose-built workflows help you go from idea to polished draft without slowing down your team.
            </p>
          </RevealOnScroll>
          <div className="feature-grid">
            {features.map((feature, idx) => (
              <RevealOnScroll key={feature.title} className="feature-card" delay={idx * 100}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </RevealOnScroll>
            ))}
          </div>
        </section>

        <section id="demo" className="section container demo-section">
          <RevealOnScroll className="section-heading">
            <span className="eyebrow">Demo Preview</span>
            <h2>See how WriteAI turns one prompt into a polished draft</h2>
            <p>A clean AI workspace designed to help you prompt, generate, refine, and publish with confidence.</p>
          </RevealOnScroll>
          <RevealOnScroll className="demo-panel" delay={200}>
            <div className="demo-sidebar">
              {['Blog', 'Instagram Caption', 'Email', 'Essay', 'Ad Copy'].map((type) => (
                <button
                  key={type}
                  className={`sidebar-pill ${writingType === type ? 'active' : ''}`}
                  onClick={() => setWritingType(type)}
                  type="button"
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="demo-workspace">
              <div className="prompt-box">
                <span>Prompt</span>
                <div className="prompt-content" style={{ marginTop: '0.5rem' }}>
                  <textarea
                    value={userPrompt}
                    onChange={(e) => {
                      setUserPrompt(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="What do you want to write about?"
                    style={{
                      width: '100%',
                      minHeight: '100px',
                      padding: '0.85rem',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(148, 163, 184, 0.4)',
                      background: 'rgba(255, 255, 255, 0.9)',
                      color: '#1e293b',
                      fontSize: '1rem',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                      outline: 'none',
                      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(148, 163, 184, 0.4)'}
                  />
                  {error && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.5rem' }}>{error}</p>}
                </div>
              </div>
              <div className="generated-box">
                <div className="generated-header">
                  <h3>Generated Output</h3>
                  <button 
                    type="button" 
                    onClick={handleGenerate}
                    className={isGenerating ? 'is-loading' : ''}
                    disabled={isGenerating}
                  >
                    {isGenerating ? 'Generating...' : 'Generate'}
                  </button>
                </div>
                <div className="generated-content">
                  {isGenerating ? (
                    <div className="loading-shimmer" />
                  ) : (
                    <div className="typing-container">
                      {generatedOutput ? (
                        <TypingText text={generatedOutput} speed={10} />
                      ) : (
                        <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>Your generated content will appear here...</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </section>

        <section id="reviews" className="section container">
          <RevealOnScroll className="section-heading centered">
            <span className="eyebrow">Testimonials</span>
            <h2>Loved by teams building fast-moving brands</h2>
            <p>Real feedback from people using WriteAI to speed up writing without sacrificing quality.</p>
          </RevealOnScroll>
          <div className="testimonial-grid">
            {testimonials.map((item, idx) => (
              <RevealOnScroll key={item.name} className="testimonial-card" delay={idx * 100}>
                <div className="testimonial-top">
                  <div className="avatar" aria-hidden="true">
                    {item.avatar}
                  </div>
                  <div>
                    <h3>{item.name}</h3>
                    <span>{item.role}</span>
                  </div>
                </div>
                <div className="stars" aria-label="5 star rating">
                  {stars.map((_, index) => (
                    <svg key={index} viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m12 3.5 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 17.27 6.6 20.11l1.03-6.01-4.36-4.25 6.03-.88L12 3.5Z" />
                    </svg>
                  ))}
                </div>
                <p>{item.review}</p>
              </RevealOnScroll>
            ))}
          </div>
        </section>

        <section id="cta" className="section container">
          <RevealOnScroll className="cta-panel">
            <div>
              <span className="eyebrow light">Start creating today</span>
              <h2>Ready to Write Smarter With AI?</h2>
              <p>
                Join teams using WriteAI to move faster, improve quality, and publish content that feels truly on-brand.
              </p>
            </div>
            <a className="button button-light" href="#top" onClick={(e) => {
              e.preventDefault();
              document.getElementById('top').scrollIntoView({ behavior: 'smooth' });
            }}>
              Get Started
            </a>
          </RevealOnScroll>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <a className="logo footer-logo" href="#top">
              <span className="logo-mark">W</span>
              <span>WriteAI</span>
            </a>
            <p className="footer-copy">
              AI-powered writing workflows for blogs, emails, social content, and polished brand communication.
            </p>
          </div>
          <div className="footer-links">
            <a href="#top">About</a>
            <a href="#cta">Contact</a>
            <a href="#top">Privacy Policy</a>
          </div>
          <div className="social-links" aria-label="Social media">
            <a href="#top" aria-label="X">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.64 4.5h2.76l-6.03 6.9 7.1 8.1H15.9l-4.36-4.94-4.32 4.94H4.46l6.45-7.38L4.1 4.5h5.7l3.94 4.49 3.9-4.49Z" />
              </svg>
            </a>
            <a href="#top" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.75 8.25v9m0-12a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm4.5 12v-5.1c0-1.73 1-2.9 2.53-2.9 1.46 0 2.22 1 2.22 2.9v5.1m-4.75 0h-3m8.75 0h-3m3-8.25h3v8.25" />
              </svg>
            </a>
            <a href="#top" aria-label="Dribbble">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8Zm5.51 3.26a10.52 10.52 0 0 1-3.74.49 16.16 16.16 0 0 0-1.01-1.87A6.54 6.54 0 0 1 17.5 7.26ZM12 5.5c.52 0 1.03.06 1.51.18.4.59.77 1.21 1.08 1.84a25.1 25.1 0 0 1-6.01-.2A6.49 6.49 0 0 1 12 5.5ZM6.3 8.26c1.8.42 3.73.6 5.73.55.26.48.5.96.71 1.44-.11.03-.23.06-.34.1-2.64.8-4.48 2.37-5.5 4.68A6.47 6.47 0 0 1 6.3 8.26Zm5.7 10.24a6.46 6.46 0 0 1-3.92-1.32c.68-1.86 2.05-3.14 4.36-3.87.09-.03.18-.05.28-.08.49 1.4.86 2.84 1.08 4.3A6.72 6.72 0 0 1 12 18.5Zm3.34-.92a24.09 24.09 0 0 0-1.02-4.05 14.3 14.3 0 0 1 4.17.02 6.52 6.52 0 0 1-3.15 4.03Zm3.58-5.58a16.18 16.18 0 0 0-5.07-.14c-.17-.38-.35-.76-.54-1.13 2.18-.07 4.06-.33 5.6-.78.22.63.34 1.32.34 2.05-.01 0-.22 0-.33 0Z" />
              </svg>
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© 2026 WriteAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
