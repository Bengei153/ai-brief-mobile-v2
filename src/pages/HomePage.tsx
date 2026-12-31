/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight, Award, BarChart3, BookOpen, Bookmark, Clock, GraduationCap, Newspaper, PlayCircle, Rocket, Sliders, Sparkles, Users, Wallet,
} from 'lucide-react';
import { useAuth } from '../store/authStore';
import { getArticles } from '../api/articles';
import { getAiTools } from '../api/aiTools';
import { getCourses } from '../api/courses';
import { Article } from '../types/api';
import { ArticleCard } from '../components/ArticleCard';
import { CourseCard } from '../components/CourseCard';
import { ContentState } from '../components/ContentState';
import { SpotlightCard } from '../components/SpotlightCard';
import { LearningProgress } from '../components/LearningProgress';
import { DiscoveryPaths } from '../components/DiscoveryPaths';
import { OnboardingChecklist } from '../components/OnboardingChecklist';
import { useOnboarding } from '../hooks/useOnboarding';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { Reveal } from '../components/Reveal';

const PILLAR_LABELS: Record<string, string> = {
  AIForStudents: 'AI for Students',
  AIForWork: 'AI for Work',
  AINews: 'AI News',
  AIToolSpotlight: 'Tool Spotlight',
  FutureOfAI: 'Future of AI',
};

// Shortcuts to every section of the website, so nothing is more than one tap from Home.
const SHORTCUTS = [
  { to: '/articles', label: 'Articles', icon: Newspaper },
  { to: '/tools', label: 'Spotlight', icon: Award },
  { to: '/videos', label: 'Videos', icon: PlayCircle },
  { to: '/guides', label: 'Guides', icon: GraduationCap },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/make-money', label: 'Make money', icon: Wallet },
  { to: '/projects', label: 'Projects', icon: Rocket },
  { to: '/showcase', label: 'Community', icon: Users },
  { to: '/benchmarks', label: 'Benchmarks', icon: BarChart3 },
];

const greeting = (): string => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const SectionHead: React.FC<{ title: string; to?: string; icon?: React.ElementType; action?: string }> = ({ title, to, icon: Icon, action = 'See all' }) => (
  <div className="m-section__head">
    <h2 className="font-serif">{Icon && <Icon size={18} aria-hidden="true" />}{title}</h2>
    {to && <Link to={to} className="m-section__more">{action}<ArrowRight size={15} aria-hidden="true" /></Link>}
  </div>
);

const CardSkeleton: React.FC = () => (
  <div className="m-card-skel" aria-hidden="true"><span className="m-skel m-skel--media" /><span className="m-skel m-skel--pill" /><span className="m-skel m-skel--title" /><span className="m-skel m-skel--line" /></div>
);

export const HomePage: React.FC = () => {
  const { user, bookmarks } = useAuth();
  const { isVisible: showGuide } = useOnboarding();

  const articlesQ = useQuery({ queryKey: ['recent-articles'], queryFn: () => getArticles({ pageSize: 6, pageNumber: 1 }) });
  const toolsQ = useQuery({ queryKey: ['featured-tools'], queryFn: () => getAiTools(true) });
  const coursesQ = useQuery({ queryKey: ['home-courses'], queryFn: () => getCourses({ pageSize: 3 }) });

  const articles = articlesQ.data?.items ?? [];
  const lead = articles[0];
  const rest = articles.slice(1, 6);
  const featuredTool = toolsQ.data?.[0];
  const firstName = user?.fullName?.trim().split(/\s+/)[0];
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  // Same interest matching the website uses for "Picked for your interests".
  const picked = React.useMemo(() => {
    if (!user?.interests?.length || articles.length === 0) return [];
    const wanted = user.interests.map((i) => i.toLowerCase());
    return articles.filter((art: Article) => {
      const pillar = art.pillar.toLowerCase();
      const cat = art.categoryName.toLowerCase();
      const summary = art.summary.toLowerCase();
      const title = art.title.toLowerCase();
      return wanted.some((interest) => {
        if (interest === 'programming' && (pillar.includes('work') || title.includes('code') || title.includes('cursor') || summary.includes('dev'))) return true;
        if (interest === 'research' && (pillar.includes('future') || title.includes('gpt-6') || summary.includes('model'))) return true;
        if (interest === 'writing' && (summary.includes('write') || title.includes('writer') || summary.includes('copy'))) return true;
        if (interest === 'design' && (summary.includes('design') || summary.includes('image') || title.includes('v0') || title.includes('art'))) return true;
        if (interest === 'business' && (pillar.includes('work') || summary.includes('workflow') || summary.includes('operation'))) return true;
        if (interest === 'education' && (pillar.includes('student') || summary.includes('study') || summary.includes('tutor'))) return true;
        if (interest === 'productivity' && (summary.includes('productivity') || summary.includes('workflow') || summary.includes('automate'))) return true;
        return cat.includes(interest) || title.includes(interest) || summary.includes(interest);
      });
    }).slice(0, 4);
  }, [user, articles]);

  const leadImage = lead?.coverImageUrl?.trim();

  return (
    <div className="m-home">
      <header className="m-greet">
        <p className="m-greet__date">{today}</p>
        <h1 className="font-serif">{greeting()}{firstName ? `, ${firstName}` : ''}.</h1>
        <p className="m-greet__sub">Here is what is new in AI today.</p>
      </header>

      <nav className="m-shortcuts" aria-label="Browse sections">
        {SHORTCUTS.map(({ to, label, icon: Icon }, i) => (
          <Link key={to} to={to} className="m-shortcut" style={{ ['--m-delay' as any]: `${i * 35}ms` }}>
            <span className="m-shortcut__icon"><Icon size={19} aria-hidden="true" /></span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Top story */}
      <section aria-label="Top story" className="m-lead-wrap">
        {articlesQ.isLoading ? (
          <div className="m-lead m-lead--loading" aria-busy="true"><span className="m-skel m-skel--fill" /></div>
        ) : lead ? (
          <Link to={`/articles/${lead.slug}`} className={`m-lead ${leadImage ? '' : 'm-lead--plain'}`}>
            {leadImage && <img src={leadImage} alt="" className="m-lead__img" decoding="async" />}
            <span className="m-lead__scrim" aria-hidden="true" />
            <div className="m-lead__body">
              <span className="m-pill">{PILLAR_LABELS[lead.pillar] || lead.pillar}</span>
              <h2 className="font-serif">{lead.title}</h2>
              <p className="m-lead__meta"><Clock size={13} aria-hidden="true" />{lead.readTimeMinutes} min read<span aria-hidden="true">·</span>{lead.categoryName}</p>
            </div>
          </Link>
        ) : (
          <ContentState error={articlesQ.isError} retry={() => void articlesQ.refetch()} title={articlesQ.isError ? 'We couldn’t load the latest briefings' : 'A new perspective is on its way'} description="Check back soon, or explore tools and guides in the meantime." to="/tools" action="Browse tools" />
        )}
      </section>

      {/* Spotlight sits right under the top story, not at the bottom of the page */}
      <Reveal className="m-block">
        <SpotlightCard tool={featuredTool} isLoading={toolsQ.isLoading} />
      </Reveal>

      {/* Members see one thing at a time: the quick-start guide until they hide it, then their progress. */}
      {user && <Link className="today-link" to="/today">Today’s 3-minute brief</Link>}
      {user && (showGuide ? <OnboardingChecklist /> : <LearningProgress />)}

      {user && picked.length > 0 && (
        <Reveal as="section" className="m-section">
          <SectionHead title="Picked for you" icon={Sliders} to="/settings" action="Interests" />
          <div className="m-rail" role="list">
            {picked.map((art) => <div key={art.id} className="m-rail__item" role="listitem"><ArticleCard article={art} hideMissingImagePlaceholder={picked.every((a) => !a.coverImageUrl?.trim())} /></div>)}
          </div>
        </Reveal>
      )}

      <Reveal as="section" className="m-section">
        <SectionHead title="Latest briefings" icon={Newspaper} to="/articles" />
        {articlesQ.isLoading ? (
          <div className="m-rail">{[0, 1, 2].map((i) => <div key={i} className="m-rail__item"><CardSkeleton /></div>)}</div>
        ) : rest.length === 0 ? null : (
          <div className="m-rail" role="list">
            {rest.map((art) => <div key={art.id} className="m-rail__item" role="listitem"><ArticleCard article={art} hideMissingImagePlaceholder={rest.every((a) => !a.coverImageUrl?.trim())} /></div>)}
          </div>
        )}
      </Reveal>

      {!user && <Reveal className="m-block"><DiscoveryPaths /></Reveal>}

      <Reveal as="section" className="m-section">
        <SectionHead title="Go deeper, at your pace" icon={GraduationCap} to="/courses" action="All courses" />
        {coursesQ.isLoading ? (
          <div className="m-stack">{[0, 1].map((i) => <CardSkeleton key={i} />)}</div>
        ) : !coursesQ.data?.items?.length ? (
          <ContentState error={coursesQ.isError} retry={() => void coursesQ.refetch()} title={coursesQ.isError ? 'Learning resources couldn’t load' : 'More learning is on its way'} description="You can still explore step-by-step guides and hands-on projects." to="/guides" action="Find a guide" />
        ) : (
          <div className="m-stack">{coursesQ.data.items.map((course) => <CourseCard key={course.id} course={course} />)}</div>
        )}
      </Reveal>

      {user && (
        <Reveal as="section" className="m-section">
          <SectionHead title="Saved for later" icon={Bookmark} to={bookmarks.length > 0 ? '/bookmarks' : undefined} />
          {bookmarks.length === 0 ? (
            <div className="m-empty"><Bookmark size={22} aria-hidden="true" /><p>Tap the bookmark on any article to keep it here.</p></div>
          ) : (
            <ul className="m-saved">
              {bookmarks.slice(0, 4).map((bm) => (
                <li key={bm.articleId}><Link to={`/articles/${bm.slug}`}><strong className="font-serif">{bm.title}</strong><span>{bm.summary}</span></Link></li>
              ))}
            </ul>
          )}
        </Reveal>
      )}

      <Reveal as="section" className="m-section" aria-label="Browse by topic">
        <SectionHead title="Browse by topic" icon={Sparkles} />
        <div className="m-chips">
          {Object.entries(PILLAR_LABELS).map(([pillar, label]) => (
            <Link key={pillar} to={`/articles?pillar=${pillar}`} className="m-chip">{label}</Link>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="m-newsletter" aria-label="Newsletter">
        <h2 className="font-serif">Get the weekly brief</h2>
        <p>One calm email with what matters in AI. No noise.</p>
        <NewsletterSignup />
      </Reveal>

      {!user && (
      <Reveal as="section" className="m-cta">
        <p className="m-cta__kicker">Join the community</p>
        <h2 className="font-serif">Stay ahead on the frontier.</h2>
        <p>See what people like you are making with AI, and share your own.</p>
        <div className="m-cta__actions">
          <Link to="/showcase" className="m-btn m-btn--light">Meet the community</Link>
          <Link to="/guides" className="m-btn m-btn--ghost-light">Start a guide</Link>
        </div>
      </Reveal>
      )}
    </div>
  );
};
