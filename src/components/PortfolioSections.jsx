import { useEffect, useState } from 'react';
import SpotlightCard from './reactbits/SpotlightCard';
import ScrollReveal from './reactbits/ScrollReveal';
import { SpiralArcCard, SpiralStage } from './SpiralStage';
import HeroPhotoFrame from './HeroPhotoFrame';
import BugSquasher from './BugSquasher';
import {
  BackendIcon,
  ExternalIcon,
  FrontendIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from './Icons';
import {
  ABOUT_DETAILS,
  ACHIEVEMENTS,
  CONTACT_INFO,
  EXPERIENCES,
  PROFILE_BARS,
  PROJECTS,
  SKILL_CATEGORIES,
  SKILLS,
} from '../data/portfolioData';

function SectionHeader({ tag, title, subtitle }) {
  return (
    <div className="section-header">
      <span className="section-tag" aria-hidden="true">
        {tag}
      </span>
      <ScrollReveal
        as="h2"
        containerClassName="section-title-reveal"
        textClassName="section-title"
        mode="enter"
        effect="rise"
        baseOpacity={0.35}
        blurStrength={1.5}
        duration={0.38}
        stagger={0.035}
      >
        {title}
      </ScrollReveal>
      <p className="section-subtitle">{subtitle}</p>
    </div>
  );
}

export function HeroSection({ onNavigate }) {
  return (
    <SpiralStage id="hero" ariaLabel="Hero introduction" index={0} isHero={true}>
      <div className="hero-inner">
        <div className="hero-content">
          <div className="hero-badge">SYS.READY // FULL-STACK</div>
          <h1 className="hero-name" aria-label="Atharv Raj Pandab">
            <span className="glitch hero-name-first" data-text="ATHARV">
              ATHARV
            </span>
            <span className="hero-name-last">RAJ PANDAB</span>
          </h1>

          <BugSquasher />

          <div className="hero-actions">
            <a
              href="#projects"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('projects');
              }}
            >
              <span>Explore Projects</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
            <a
              href="#contact"
              className="btn btn-outline"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('contact');
              }}
            >
              <span>Get in Touch</span>
            </a>
          </div>

          <div className="hero-social">
            <a
              href={CONTACT_INFO.heroGithubUrl}
              id="link-github"
              className="social-link"
              aria-label="GitHub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon />
            </a>
            <a
              href={CONTACT_INFO.heroLinkedinUrl}
              id="link-linkedin"
              className="social-link"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon />
            </a>
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="social-link"
              aria-label="Email"
            >
              <MailIcon />
            </a>
          </div>
        </div>

        <HeroPhotoFrame />
      </div>

      <div className="scroll-indicator" aria-hidden="true">
        <span>SCROLL TO EXPLORE</span>
        <div className="scroll-arrow" />
      </div>
    </SpiralStage>
  );
}

export function AboutSection({ theme }) {
  const spotColor = theme === 'light' ? '#4d7c0f' : '#a3e635';

  return (
    <SpiralStage id="about" ariaLabel="About Atharv" index={1}>
      <SectionHeader
        tag="01 // PROFILE"
        title="Developer Profile"
        subtitle="Academic foundation, engineering experience, and core metrics"
      />
      <div className="about-grid">
        <SpiralArcCard index={0}>
          <SpotlightCard
            className="about-card player-card console-card portfolio-spotlight"
            spotlightColor={spotColor}
            spotlightSize={280}
            intensity={0.07}
            borderGlow={0.32}
            theme={theme}
          >
            <div className="player-card-header">
              <div
                className="player-avatar"
                role="img"
                aria-label="Atharv Raj Pandab avatar"
              >
                ARP
              </div>
              <div className="player-info">
                <h3>Atharv Raj Pandab</h3>
                <span className="player-class">
                  Full-Stack Developer &middot; Systems Thinker
                </span>
              </div>
              <div className="player-level">LVL 4</div>
            </div>
            <div className="player-card-body">
              <p>
                A CS undergraduate at SRM Institute with a 9.53 CGPA and
                production engineering experience across{' '}
                <strong>Hyundai Motor India</strong>,{' '}
                <strong>open-source repositories</strong>, and{' '}
                <strong>national hackathons</strong>. I build full-stack
                applications that solve real problems — from AI workflow
                automation to civic platforms and monorepo SaaS systems.
              </p>
            </div>
            <div className="player-card-bars">
              {PROFILE_BARS.map((bar) => (
                <div className="bar-item" key={bar.label}>
                  <span className="bar-label">{bar.label}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill animated"
                      style={{ '--fill-width': `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </SpiralArcCard>

        <div className="about-details">
          {ABOUT_DETAILS.map((detail, idx) => (
            <SpiralArcCard index={idx + 1} key={detail.title}>
              <SpotlightCard
                className="detail-card console-card portfolio-spotlight"
                spotlightColor={spotColor}
                spotlightSize={220}
                intensity={0.06}
                borderGlow={0.28}
                theme={theme}
              >
                <div className="card-meta-row">
                  <span className="card-index" aria-hidden="true">
                    [{String(idx + 1).padStart(2, '0')}]
                  </span>
                </div>
                <h4>{detail.title}</h4>
                <p>{detail.body}</p>
                <span className="detail-meta">{detail.meta}</span>
              </SpotlightCard>
            </SpiralArcCard>
          ))}
        </div>
      </div>
    </SpiralStage>
  );
}

export function SkillsSection() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && selectedSkill) {
        setSelectedSkill(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedSkill]);

  return (
    <SpiralStage id="skills" ariaLabel="Technical skills" index={2}>
      <SectionHeader
        tag="02 // STACK"
        title="Technical Stack"
        subtitle="Select any node to inspect proficiency"
      />
      <div className="skills-filter" role="tablist" aria-label="Skill categories">
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`filter-btn ${activeFilter === cat.id ? 'active' : ''}`}
            data-filter={cat.id}
            role="tab"
            aria-selected={activeFilter === cat.id}
            onClick={() => setActiveFilter(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>
      <div className="skills-grid" role="tabpanel">
        {SKILLS.map((skill) => {
          const hidden =
            activeFilter !== 'all' && skill.category !== activeFilter;
          return (
            <div
              key={skill.name}
              className={`skill-node revealed ${hidden ? 'hidden-node' : ''}`}
              data-category={skill.category}
              tabIndex={hidden ? -1 : 0}
              role="button"
              aria-label={`${skill.name} skill`}
              onClick={() => setSelectedSkill(skill)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedSkill(skill);
                }
              }}
            >
              <div className="skill-icon" aria-hidden="true">
                {skill.icon}
              </div>
              <span className="skill-name">{skill.name}</span>
              <div
                className="skill-level"
                style={{ '--skill-level': `${skill.level}%` }}
              />
            </div>
          );
        })}
      </div>

      <div
        id="skill-popup"
        className={`skill-popup ${selectedSkill ? 'visible' : ''}`}
        role="dialog"
        aria-hidden={!selectedSkill}
        aria-label="Skill detail"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedSkill(null);
        }}
      >
        <div className="skill-popup-inner">
          <button
            className="skill-popup-close"
            aria-label="Close skill details"
            onClick={() => setSelectedSkill(null)}
          >
            &times;
          </button>
          <div className="skill-popup-icon" id="popup-icon" aria-hidden="true">
            {selectedSkill?.icon || ''}
          </div>
          <h3 id="popup-name">{selectedSkill?.name || ''}</h3>
          <div className="skill-popup-bar-track">
            <div
              className="skill-popup-bar-fill"
              id="popup-bar"
              style={{ width: selectedSkill ? `${selectedSkill.level}%` : '0%' }}
            />
          </div>
          <span className="skill-popup-level" id="popup-level">
            {selectedSkill ? `Proficiency: ${selectedSkill.level}%` : ''}
          </span>
          <div className="skill-popup-hint">
            <span className="kbd-badge">ESC</span> to close
          </div>
        </div>
      </div>
    </SpiralStage>
  );
}

export function ExperienceSection({ theme }) {
  const spotColor = theme === 'light' ? '#4d7c0f' : '#a3e635';

  return (
    <SpiralStage id="experience" ariaLabel="Work experience" index={3}>
      <SectionHeader
        tag="03 // EXPERIENCE"
        title="Engineering Log"
        subtitle="Production internships, open-source contributions, and leadership"
      />
      <div className="timeline timeline-spiral">
        {EXPERIENCES.map((exp, idx) => (
          <SpiralArcCard
            key={exp.role}
            index={idx}
            className={`timeline-item revealed ${
              idx % 2 === 0 ? 'spiral-side-left' : 'spiral-side-right'
            }`}
          >
            <div className="timeline-marker" aria-hidden="true">
              <div className="marker-dot" />
            </div>
            <SpotlightCard
              className="timeline-card console-card portfolio-spotlight"
              spotlightColor={spotColor}
              spotlightSize={280}
              intensity={0.07}
              borderGlow={0.32}
              theme={theme}
            >
              <div className="card-meta-row">
                <div className={`quest-badge ${exp.badgeClass}`.trim()}>
                  {exp.badge}
                </div>
                <span className="card-index" aria-hidden="true">
                  [{String(idx + 1).padStart(2, '0')}]
                </span>
              </div>
              <div className="quest-header">
                <h3>{exp.role}</h3>
                <span className="quest-org">{exp.org}</span>
                <span className="quest-date">{exp.date}</span>
              </div>
              <ul className="quest-objectives">
                {exp.objectives.map((obj, oIdx) => (
                  <li key={oIdx}>
                    <span className="objective-check" aria-hidden="true">
                      –
                    </span>
                    <span>
                      {obj.prefix}
                      {obj.strong && <strong>{obj.strong}</strong>}
                      {obj.suffix}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="quest-tags">
                {exp.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="quest-reward">
                <span>XP Earned:</span> <strong>{exp.xp}</strong>
              </div>
            </SpotlightCard>
          </SpiralArcCard>
        ))}
      </div>
    </SpiralStage>
  );
}

function ProjectLinkIcon({ kind }) {
  if (kind === 'live') return <ExternalIcon size={16} />;
  if (kind === 'frontend') return <FrontendIcon size={16} />;
  if (kind === 'backend') return <BackendIcon size={16} />;
  return <GitHubIcon size={16} />;
}

export function ProjectsSection({ theme }) {
  const [expandedMap, setExpandedMap] = useState({});
  const spotColor = theme === 'light' ? '#4d7c0f' : '#a3e635';

  const toggleCard = (id) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <SpiralStage id="projects" ariaLabel="Projects" index={4}>
      <SectionHeader
        tag="04 // PROJECTS"
        title="Selected Builds"
        subtitle="Select any build to inspect architecture and outcomes"
      />
      <div className="projects-grid">
        {PROJECTS.map((proj, idx) => {
          const isExpanded = Boolean(expandedMap[proj.id]);
          return (
            <SpiralArcCard key={proj.id} index={idx}>
              <SpotlightCard
                as="article"
                className={`project-card console-card portfolio-spotlight revealed ${
                  isExpanded ? 'expanded' : ''
                }`}
                spotlightColor={spotColor}
                spotlightSize={280}
                intensity={0.07}
                borderGlow={0.35}
                theme={theme}
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isExpanded) {
                    e.preventDefault();
                    toggleCard(proj.id);
                  }
                }}
              >
                <div
                  className="project-card-front"
                  onClick={() => toggleCard(proj.id)}
                >
                  <div className="card-meta-row">
                    <div className="project-difficulty">
                      <span className="diff-label">SCOPE</span>
                      <div className="diff-stars" aria-label={proj.starsLabel}>
                        {proj.stars}
                      </div>
                    </div>
                    <span className="card-index" aria-hidden="true">
                      [{String(idx + 1).padStart(2, '0')}]
                    </span>
                  </div>
                  <h3 className="project-name">{proj.name}</h3>
                  <p className="project-subtitle">{proj.subtitle}</p>
                  <div className="project-tech">
                    {proj.tech.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="project-expand-hint">
                    <span>
                      {isExpanded ? 'Spec open ↓' : 'Inspect spec →'}
                    </span>
                    <span className="kbd-badge" aria-hidden="true">
                      {isExpanded ? 'OPEN' : 'ENTER'}
                    </span>
                  </div>
                </div>

                <div className="project-card-detail">
                  <div className="battle-report">
                    <div className="report-section">
                      <h4>Problem</h4>
                      <p>{proj.challenge}</p>
                    </div>
                    <div className="report-section">
                      <h4>Architecture</h4>
                      <p>{proj.approach}</p>
                    </div>
                    <div className="report-section">
                      <h4>Outcome</h4>
                      <p>
                        {proj.resultPrefix}
                        {proj.resultStrong && <strong>{proj.resultStrong}</strong>}
                        {proj.resultSuffix}
                      </p>
                    </div>
                  </div>
                  <div className="project-links">
                    {proj.links.map((link) => (
                      <a
                        key={link.id}
                        href={link.href}
                        id={link.id}
                        className={`project-link ${link.kind === 'live' ? 'live' : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ProjectLinkIcon kind={link.kind} />
                        {link.label}
                      </a>
                    ))}
                  </div>
                  <button
                    className="project-collapse"
                    aria-label="Collapse project details"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedMap((prev) => ({ ...prev, [proj.id]: false }));
                    }}
                  >
                    Close ↑
                  </button>
                </div>
              </SpotlightCard>
            </SpiralArcCard>
          );
        })}
      </div>
    </SpiralStage>
  );
}

export function AchievementsSection({ theme }) {
  const spotColor = theme === 'light' ? '#4d7c0f' : '#a3e635';

  return (
    <SpiralStage id="achievements" ariaLabel="Achievements" index={5}>
      <SectionHeader
        tag="05 // CREDENTIALS"
        title="Honors & Milestones"
        subtitle="Competitive hackathons, client deliveries, and certifications"
      />
      <div className="achievements-grid">
        {ACHIEVEMENTS.map((ach, idx) => (
          <SpiralArcCard key={ach.title} index={idx}>
            <SpotlightCard
              className="achievement-card console-card portfolio-spotlight revealed"
              data-rarity={ach.rarity}
              spotlightColor={spotColor}
              spotlightSize={240}
              intensity={0.07}
              borderGlow={0.32}
              theme={theme}
            >
              <div className="card-meta-row card-meta-row--center">
                <span className="card-index" aria-hidden="true">
                  [{String(idx + 1).padStart(2, '0')}]
                </span>
              </div>
              <h4>{ach.title}</h4>
              <p>{ach.desc}</p>
              <span className="achievement-meta">{ach.meta}</span>
              <div className="achievement-rarity">{ach.rarityLabel}</div>
            </SpotlightCard>
          </SpiralArcCard>
        ))}
      </div>
    </SpiralStage>
  );
}

export function ContactSection({ theme }) {
  const spotColor = theme === 'light' ? '#4d7c0f' : '#a3e635';

  return (
    <SpiralStage id="contact" ariaLabel="Contact" index={6}>
      <SectionHeader
        tag="06 // CONNECT"
        title="Open Communication"
        subtitle="Direct channels and terminal contact"
      />
      <SpiralArcCard index={0}>
        <SpotlightCard
          className="terminal-container console-card portfolio-spotlight revealed"
          spotlightColor={spotColor}
          spotlightSize={320}
          intensity={0.06}
          borderGlow={0.3}
          theme={theme}
        >
          <div className="terminal-header">
            <div className="terminal-dots" aria-hidden="true">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <span className="terminal-title">atharv@portfolio:~</span>
          </div>
          <div className="terminal-body">
            <div className="terminal-line">
              <span className="prompt" aria-hidden="true">
                $
              </span>
              <span className="cmd">cat contact_info.json</span>
            </div>
            <div className="terminal-output">
              <pre>
                {`{\n  "email":    "`}
                <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
                {`",\n  "phone":    "${CONTACT_INFO.phone}",\n  "github":   "`}
                <a
                  href={CONTACT_INFO.githubUrl}
                  id="contact-github"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/Atharv-start
                </a>
                {`",\n  "linkedin": "`}
                <a
                  href={CONTACT_INFO.contactLinkedinUrl}
                  id="contact-linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  linkedin.com/in/atharvraj1122
                </a>
                {`",\n  "status":   "Open to opportunities "\n}`}
              </pre>
            </div>
            <div className="terminal-line">
              <span className="prompt" aria-hidden="true">
                $
              </span>
              <span className="cmd">
                echo &quot;Let&apos;s build something together&quot;
              </span>
            </div>
            <div className="terminal-output">
              <p className="terminal-response">
                Let&apos;s build something together
              </p>
            </div>
            <div className="terminal-line cta-line">
              <span className="prompt" aria-hidden="true">
                $
              </span>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="terminal-cta"
              >
                send_message --to atharv --subject &quot;Let&apos;s Connect&quot;
              </a>
              <span className="kbd-badge" aria-hidden="true">
                ↵
              </span>
            </div>
          </div>
        </SpotlightCard>
      </SpiralArcCard>

      <div className="contact-alternatives revealed">
        <p>Or connect directly:</p>
        <div className="contact-links">
          <a href={`mailto:${CONTACT_INFO.email}`} className="contact-btn">
            <MailIcon size={20} />
            Email Me
          </a>
          <a
            href={CONTACT_INFO.githubUrl}
            id="contact-github-btn"
            className="contact-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitHubIcon size={20} />
            GitHub
          </a>
          <a
            href={CONTACT_INFO.contactLinkedinUrl}
            id="contact-linkedin-btn"
            className="contact-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedInIcon size={20} />
            LinkedIn
          </a>
        </div>
      </div>
    </SpiralStage>
  );
}
