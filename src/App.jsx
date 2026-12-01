import { useCallback, useEffect, useState } from 'react';
import SolarSystemBackground from './components/SolarSystemBackground';
import CyberCat from './components/CyberCat';
import {
  Footer,
  LoadingScreen,
  SideNav,
  ThemeToggle,
  XPBar,
} from './components/ChromeUI';
import {
  AboutSection,
  AchievementsSection,
  ContactSection,
  ExperienceSection,
  HeroSection,
  ProjectsSection,
  SkillsSection,
} from './components/PortfolioSections';

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [ready]);

  const handleReady = useCallback(() => setReady(true), []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigateToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <>
      <LoadingScreen onReady={handleReady} />
      <SolarSystemBackground theme={theme} />
      <XPBar />
      <SideNav />
      <ThemeToggle theme={theme} onToggle={toggleTheme} />

      <main id="main-content">
        <HeroSection onNavigate={navigateToSection} />
        <AboutSection theme={theme} />
        <SkillsSection />
        <ExperienceSection theme={theme} />
        <ProjectsSection theme={theme} />
        <AchievementsSection theme={theme} />
        <ContactSection theme={theme} />
      </main>

      <Footer />
      <CyberCat />
    </>
  );
}
