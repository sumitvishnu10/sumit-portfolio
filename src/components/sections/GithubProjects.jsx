import { useRef } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import githubData from '../../data/github-repos.json';
import { FEATURED_PROJECTS, PROJECTS } from '../../data/projects';
import { ALL_SKILLS } from '../../data/skills';
import { SOCIAL_LINKS } from '../../config/links';
import { useSplitText } from '../../hooks/useSplitText';
import { useReveal } from '../../hooks/useReveal';
import { useTilt } from '../../hooks/useTilt';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useSelectedWorkScroll } from '../../hooks/scroll/useSelectedWorkScroll';
import RollingText from '../ui/RollingText';

const FEATURED_REPO_URLS = new Set(PROJECTS.map((p) => p.repoUrl));

const LANGUAGE_COLORS = {
  JavaScript: '#E9C98B',
  HTML: '#C96E4B',
  CSS: '#5E7650',
  Python: '#4B7B9E',
  Java: '#8A7158',
  PHP: '#7A6898',
  'C++': '#5C4637',
};

export default function GithubProjects() {
  const sectionRef = useRef(null);

  const openSourceRepos = githubData.repos
    .filter((repo) => !FEATURED_REPO_URLS.has(repo.url))
    .slice(0, 12);

  useSplitText(sectionRef, '#opensource-heading', { start: 'top 85%' });
  useSelectedWorkScroll(sectionRef);
  useReveal(sectionRef, '.gh-stat-num', { type: 'counter', start: 'top 88%' });
  useTilt(sectionRef, '.gh-card', { maxTilt: 4 });
  useMagnetic(sectionRef, '[data-magnetic]');

  return (
    <section
      ref={sectionRef}
      id="opensource"
      data-theme="light"
      className="gh-section panel topo-bg"
      aria-labelledby="opensource-heading"
    >
      <div className="section-container">
        <div className="gh-header">
          <div>
            <p className="section-kicker">Selected Work / Open Source</p>
            <h2 id="opensource-heading" className="gh-heading">
              GitHub Repositories
            </h2>
          </div>

          <div className="gh-header-right">
            <div className="gh-stats-strip" aria-label="Portfolio build counts">
              <div className="gh-stat-item">
                <span className="gh-stat-num" data-count-target={FEATURED_PROJECTS.length}>
                  {FEATURED_PROJECTS.length}
                </span>
                <span className="gh-stat-label">Featured</span>
              </div>
              <div className="gh-stat-item">
                <span className="gh-stat-num" data-count-target={githubData.repos.length}>
                  {githubData.repos.length}
                </span>
                <span className="gh-stat-label">Public Repos</span>
              </div>
              <div className="gh-stat-item">
                <span className="gh-stat-num" data-count-target={ALL_SKILLS.length}>
                  {ALL_SKILLS.length}
                </span>
                <span className="gh-stat-label">Tools</span>
              </div>
            </div>

            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-profile-link"
              data-magnetic
            >
              <RollingText>View Full GitHub</RollingText>
              <ArrowUpRight size={16} className="btn-arrow-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="gh-grid">
          {openSourceRepos.map((repo) => {
            const langs = repo.languages?.length
              ? repo.languages.slice(0, 3)
              : repo.language
                ? [repo.language]
                : ['Code'];

            return (
              <article key={repo.name} className="gh-card">
                <div className="card-glare" aria-hidden="true" />
                <div>
                  <h3 className="gh-card-title">{repo.name}</h3>
                  <p className="gh-card-desc">
                    {repo.description ||
                      `Built with ${langs.join(', ')} — source available on GitHub.`}
                  </p>
                </div>

                <div className="gh-card-bottom">
                  <div className="gh-lang-list">
                    {langs.map((lang) => (
                      <span key={lang} className="gh-lang-pill">
                        <span
                          className="gh-lang-dot"
                          aria-hidden="true"
                          style={{ backgroundColor: LANGUAGE_COLORS[lang] || '#7D965F' }}
                        />
                        <span>{lang}</span>
                      </span>
                    ))}
                  </div>

                  <div className="gh-card-links">
                    {repo.homepage && (
                      <a
                        href={repo.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gh-card-link"
                        aria-label={`Open live site for ${repo.name}`}
                      >
                        <RollingText>Live</RollingText>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gh-card-link"
                      aria-label={`Open ${repo.name} on GitHub`}
                    >
                      <RollingText>Repo</RollingText>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
