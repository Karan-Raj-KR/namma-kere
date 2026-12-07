import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import LakeCard from '../components/LakeCard';
import Reveal from '../components/Reveal';
import { Cat, Cloud, LeafBranch } from '../components/Illustrations';
import { EmptyState, ErrorState, Skeleton } from '../components/ui';

const FILTERS = [
  { id: 'all', label: 'All lakes' },
  { id: 'critical', label: 'Critical' },
  { id: 'watch', label: 'Watch' },
  { id: 'healthy', label: 'Healthy' },
];

export default function Lakes() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [sort, setSort] = useState(params.get('sort') || 'name');

  const path = useMemo(() => {
    const search = new URLSearchParams();
    search.set('limit', '50');
    if (query.trim()) search.set('q', query.trim());
    if (status !== 'all') search.set('status', status);
    if (sort === 'critical') search.set('sort', 'critical');
    return `/lakes?${search.toString()}`;
  }, [query, status, sort]);

  const { data, loading, error, reload } = useFetch(path);
  const items = data?.items || [];

  const sorted = useMemo(() => {
    if (sort === 'name') {
      return [...items].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'score') {
      return [...items].sort((a, b) => b.health.score - a.health.score);
    }
    return items;
  }, [items, sort]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (status !== 'all') next.set('status', status);
    if (sort !== 'name') next.set('sort', sort);
    setParams(next, { replace: true });
  }, [query, status, sort, setParams]);

  return (
    <>
      <section className="page-hero page-hero--lakes">
        <Cloud className="page-hero__cloud page-hero__cloud--one" />
        <Cloud className="page-hero__cloud page-hero__cloud--two" />
        <LeafBranch className="page-hero__branch" />
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" /> Lake directory
            </p>
            <h1>
              Ten lakes. <span className="hand">One city.</span>
            </h1>
            <p className="page-hero__lead">
              Search by name or ward, filter by Kere Score, and open any lake to see its
              reports, cleanups and assigned official.
            </p>
          </div>
          <div className="page-hero__aside">
            <Cat pose="peek" eyes />
            <div>
              <span className="hand">every score is live</span>
              <p>Scores change as reports come in and officials close them.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container">
          <div className="directory-toolbar">
            <label className="search-field">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search Bellandur, HSR, Ward 150…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search lakes"
              />
              {query && (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            <div className="filter-chips" role="group" aria-label="Filter by health">
              {FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`filter-chip ${status === filter.id ? 'is-active' : ''}`}
                  onClick={() => setStatus(filter.id)}
                  aria-pressed={status === filter.id}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <label className="sort-select">
              <SlidersHorizontal size={16} />
              <span className="sr-only">Sort lakes</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="name">A to Z</option>
                <option value="critical">Most critical</option>
                <option value="score">Best score</option>
              </select>
            </label>
          </div>

          <div className="results-line">
            <span>
              {loading ? 'Looking for lakes…' : `${sorted.length} lake${sorted.length === 1 ? '' : 's'} found`}
            </span>
            <Link to="/report" className="text-link">
              <Plus size={15} /> Add a report instead
            </Link>
          </div>

          {error && <ErrorState error={error} onRetry={reload} />}

          {loading && (
            <div className="lake-grid lake-grid--three">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="lake-card lake-card--skeleton" key={index}>
                  <Skeleton className="skeleton--art" />
                  <div className="lake-card__body">
                    <Skeleton style={{ width: '65%', height: 20 }} />
                    <Skeleton style={{ width: '45%', height: 13 }} />
                    <Skeleton style={{ width: '100%', height: 8 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && sorted.length === 0 && (
            <EmptyState
              title="No lake matches that yet."
              text="Try a different ward or clear the filters. If a lake is missing, tell your ward office — and us."
              action={
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    setQuery('');
                    setStatus('all');
                    setSort('name');
                  }}
                >
                  Clear filters
                </button>
              }
            />
          )}

          {!loading && !error && sorted.length > 0 && (
            <div className="lake-grid lake-grid--three">
              {sorted.map((lake, index) => (
                <Reveal key={lake.id} delay={(index % 3) * 60}>
                  <LakeCard lake={lake} index={index} />
                </Reveal>
              ))}
            </div>
          )}

          <div className="lake-legend">
            <div>
              <span className="dot dot--healthy" />
              <strong>Healthy · 70–100</strong>
              <p>Few active issues, or recent fixes are lifting the score.</p>
            </div>
            <div>
              <span className="dot dot--watch" />
              <strong>Watch · 40–69</strong>
              <p>Open reports are adding up. Worth a visit and a follow-up.</p>
            </div>
            <div>
              <span className="dot dot--critical" />
              <strong>Critical · 0–39</strong>
              <p>Multiple serious issues, often older sewage or encroachment.</p>
            </div>
            <Link to="/about" className="lake-legend__link">
              <MapPin size={15} /> How the score is calculated
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
