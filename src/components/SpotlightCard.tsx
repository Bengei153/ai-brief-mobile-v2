import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, ExternalLink, Sparkles, Star } from 'lucide-react';
import { AITool } from '../types/api';

interface SpotlightCardProps {
  tool?: AITool;
  isLoading?: boolean;
  /** Compact layout for lists; the default is the large hero card used on Home and Tools. */
  variant?: 'hero' | 'compact';
}

/** The "Tool Spotlight" of the day, built to sit near the top of a screen instead of at the bottom. */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({ tool, isLoading = false, variant = 'hero' }) => {
  const [logoFailed, setLogoFailed] = useState(false);

  if (isLoading) {
    return (
      <section className="m-spotlight m-spotlight--loading" aria-busy="true" aria-label="Tool spotlight loading">
        <div className="m-skel m-skel--pill" />
        <div className="m-skel m-skel--title" />
        <div className="m-skel m-skel--line" />
        <div className="m-skel m-skel--line m-skel--short" />
      </section>
    );
  }

  if (!tool) {
    return (
      <section className="m-spotlight m-spotlight--empty" aria-labelledby="spotlight-empty-title">
        <span className="m-spotlight__eyebrow"><Award size={14} aria-hidden="true" />Tool spotlight</span>
        <h2 id="spotlight-empty-title" className="font-serif">Discover your next useful tool</h2>
        <p>Browse the directory and find something that fits what you want to do.</p>
        <Link to="/tools" className="m-spotlight__cta m-spotlight__cta--solid">Browse tools<ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    );
  }

  const tags = tool.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4);
  const showLogo = Boolean(tool.logoUrl) && !logoFailed;

  return (
    <section className={`m-spotlight m-spotlight--${variant}`} aria-labelledby={`spotlight-${tool.id}`}>
      <div className="m-spotlight__glow" aria-hidden="true" />
      <span className="m-spotlight__eyebrow"><Award size={14} aria-hidden="true" />Tool spotlight</span>

      <div className="m-spotlight__identity">
        {showLogo ? (
          <img className="m-spotlight__logo" src={tool.logoUrl ?? undefined} alt="" loading="lazy" decoding="async" onError={() => setLogoFailed(true)} />
        ) : (
          <span className="m-spotlight__logo m-spotlight__logo--fallback" aria-hidden="true"><Sparkles size={22} /></span>
        )}
        <div className="m-spotlight__name">
          <h2 id={`spotlight-${tool.id}`} className="font-serif">{tool.name}</h2>
          <div className="m-spotlight__meta">
            {tool.rating > 0 && <span className="m-spotlight__rating"><Star size={13} aria-hidden="true" />{tool.rating.toFixed(1)}</span>}
            {tool.pricing && <span>{tool.pricing}</span>}
          </div>
        </div>
      </div>

      <p className="m-spotlight__desc">{tool.description}</p>

      {tags.length > 0 && (
        <ul className="m-spotlight__tags" aria-label="Tags">
          {tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      )}

      <div className="m-spotlight__actions">
        <a className="m-spotlight__cta m-spotlight__cta--solid" href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
          Open {tool.name}<ExternalLink size={15} aria-hidden="true" />
        </a>
        <Link className="m-spotlight__cta" to="/tools">All tools<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
};
