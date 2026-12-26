import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  FilePenLine,
  HeartHandshake,
  Megaphone,
  MessageSquare,
  Search,
} from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { CATEGORIES, formatCategory, ITEMS_PER_PAGE, UNIVERSITY_NAME } from '../utils/constants.js';
import { CategoryIcon } from '../components/CategoryIcon.jsx';
import { ItemCard } from '../components/items/ItemCard.jsx';
import { FilterBar } from '../components/items/FilterBar.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { Loader } from '../components/common/Loader.jsx';

const STEPS = [
  {
    icon: FilePenLine,
    title: 'Report an Item',
    text: 'Post a lost or found report in under two minutes with a photo, location and date.',
  },
  {
    icon: MessageSquare,
    title: 'Connect with the Owner',
    text: 'Submit an ownership claim with verifying details so the finder can confirm a match.',
  },
  {
    icon: BadgeCheck,
    title: 'Recover Your Belongings',
    text: 'Arrange a safe handoff at a public campus spot and carry your college ID.',
  },
];

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const itemsSectionRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [heroSearch, setHeroSearch] = useState(searchParams.get('q') || '');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'all');
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    itemApi
      .getAll()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || err?.message || 'Unable to load reported items.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // category cards count only items that are still active
  const categoryCounts = useMemo(
    () =>
      CATEGORIES.reduce((acc, cat) => {
        acc[cat] = items.filter((item) => item.category === cat && item.status !== 'returned').length;
        return acc;
      }, {}),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const place = location.trim().toLowerCase();
    const list = items.filter((item) => {
      const returned = item.status === 'returned';
      if (typeFilter === 'returned' && !returned) return false;
      if ((typeFilter === 'lost' || typeFilter === 'found') && (item.type !== typeFilter || returned)) {
        return false;
      }
      if (category !== 'All' && item.category !== category) return false;
      if (place && !item.location.toLowerCase().includes(place)) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.location} ${formatCategory(item.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const byDate = (a, b) => String(a.dateReported).localeCompare(String(b.dateReported));
    return [...list].sort((a, b) => (sortBy === 'oldest' ? byDate(a, b) : byDate(b, a)));
  }, [items, search, typeFilter, category, location, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const scrollToItems = () => {
    itemsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateUrl = (q, cat) => {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (cat !== 'All') next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    setSearch(trimmed);
    setCurrentPage(1);
    updateUrl(trimmed, category);
    scrollToItems();
  };

  const handleCategoryClick = (cat) => {
    setCategory(cat);
    setCurrentPage(1);
    updateUrl(search.trim(), cat);
    scrollToItems();
  };

  const handleResetFilters = () => {
    setHeroSearch('');
    setSearch('');
    setCategory('All');
    setTypeFilter('all');
    setLocation('');
    setSortBy('newest');
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      {/* Hero Section */}
      <section className="border-b border-light-outline bg-light-background py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="font-headline text-display-lg text-light-on-background text-balance">
              Lost Something? Let&apos;s Find It.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-muted max-w-2xl mx-auto text-pretty">
              A campus community platform for {UNIVERSITY_NAME} to report missing belongings, post
              found items, and reunite students with their essentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/report?type=lost"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover transition-colors whitespace-nowrap shrink-0"
            >
              <Megaphone className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-body text-label-lg">Report Lost Item</span>
            </Link>
            <Link
              to="/report?type=found"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-secondary transition-colors whitespace-nowrap shrink-0"
            >
              <HeartHandshake className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-body text-label-lg">Report Found Item</span>
            </Link>
          </div>

          <form
            role="search"
            onSubmit={handleHeroSearch}
            className="w-full max-w-2xl flex items-center bg-light-surface border border-light-outline-strong rounded-lg p-1 focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors shadow-sm"
          >
            <Search className="ml-3 text-light-on-surface-muted w-5 h-5 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              aria-label="Search lost or found items"
              placeholder="Search by item name, location, or keyword (e.g., phone, library)..."
              className="w-full border-0 bg-transparent px-3 py-2 text-light-on-surface placeholder:text-light-on-surface-muted focus:outline-none focus:ring-0 font-body text-body-md"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg shrink-0 transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 border-b border-light-outline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-6 gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-background">Browse by Category</h2>
              <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                Filter active campus reports by item type.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryClick('All')}
              className="font-body text-label-lg text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all items
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {CATEGORIES.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(isSelected ? 'All' : cat)}
                  className={`bg-light-surface border rounded-lg p-4 transition-colors flex flex-col items-center text-center gap-3 cursor-pointer group ${
                    isSelected
                      ? 'border-light-primary ring-1 ring-light-primary'
                      : 'border-light-outline hover:border-light-primary'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-secondary text-light-primary group-hover:bg-light-primary group-hover:text-light-on-primary'
                    }`}
                  >
                    <CategoryIcon category={cat} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">{formatCategory(cat)}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-muted tabular-nums mt-1">
                      {count} {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Reported Items + FilterBar */}
      <section ref={itemsSectionRef} className="py-12 border-b border-light-outline scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-background">Recently Reported Items</h2>
              <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                Latest belongings logged by students and campus staff.
              </p>
            </div>
            <Link
              to="/report"
              className="font-body text-label-lg text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Report an item
            </Link>
          </div>

          <FilterBar
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setHeroSearch(val);
              setCurrentPage(1);
            }}
            typeFilter={typeFilter}
            onTypeFilterChange={(val) => {
              setTypeFilter(val);
              setCurrentPage(1);
            }}
            category={category}
            onCategoryChange={(val) => {
              setCategory(val);
              setCurrentPage(1);
            }}
            location={location}
            onLocationChange={(val) => {
              setLocation(val);
              setCurrentPage(1);
            }}
            sortBy={sortBy}
            onSortChange={(val) => {
              setSortBy(val);
              setCurrentPage(1);
            }}
            resultCount={filteredItems.length}
            onReset={handleResetFilters}
          />

          {loading ? (
            <Loader label="Loading campus items..." />
          ) : error ? (
            <div role="alert" className="bg-error-container text-on-error-container rounded-lg p-6 text-center font-body text-body-md">
              {error}
            </div>
          ) : paginatedItems.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {paginatedItems.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  scrollToItems();
                }}
              />
            </>
          ) : (
            <div className="bg-light-surface border border-light-outline rounded-lg py-12 px-6 text-center flex flex-col items-center gap-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">No matching items found</h3>
              <p className="font-body text-body-md text-light-on-surface-muted max-w-md">
                Try clearing your filters or submit a report so the campus community can help.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 px-4 py-2 rounded border border-light-outline-strong bg-light-surface text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <h2 className="font-headline text-headline-md text-light-on-background">How It Works</h2>
            <p className="font-body text-body-md text-light-on-surface-muted mt-1">
              Three straightforward steps to reunite campus belongings with their owners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-light-background border border-light-outline rounded-lg p-6 flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-light-secondary text-light-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface">{title}</h3>
                <p className="font-body text-body-md text-light-on-surface-muted text-pretty">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;