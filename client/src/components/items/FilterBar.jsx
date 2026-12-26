import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, formatCategory } from '../../utils/constants.js';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'lost', label: 'Lost' },
  { id: 'found', label: 'Found' },
  { id: 'returned', label: 'Returned' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
];

const controlClass =
  'px-3 py-1.5 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-muted focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none';

// This component only holds the controls. The parent page keeps the values in state,
// waits ~400 ms after typing, and sends them to GET /api/items as query params:
//   search, location, category (omit when "All"), sort,
//   type = "lost" | "found" (omit when "all"), status = "resolved" when the tab is "returned".
export function FilterBar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  category,
  onCategoryChange,
  location,
  onLocationChange,
  sortBy,
  onSortChange,
  resultCount,
  onReset,
}) {
  const hasFilters =
    Boolean(search?.trim()) ||
    Boolean(location?.trim()) ||
    typeFilter !== 'all' ||
    category !== 'All';

  return (
    <div className="bg-light-surface border border-light-outline rounded-lg p-4 sm:p-5 flex flex-col gap-4 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 text-light-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search items by keyword"
            placeholder="Search by item name or description..."
            className={`${controlClass} w-full pl-9 pr-9 py-2`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Type tabs */}
        <div
          role="group"
          aria-label="Filter by item status"
          className="inline-flex items-center gap-1 p-1 bg-light-surface-subtle rounded-lg w-fit max-w-full overflow-x-auto"
        >
          {TABS.map((tab) => {
            const active = typeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTypeFilterChange(tab.id)}
                className={`px-3 py-1.5 rounded font-body text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-surface text-light-primary border border-light-outline shadow-xs'
                    : 'text-light-on-surface-muted hover:text-light-on-surface border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dropdowns and location */}
      <div className="pt-3 border-t border-light-outline flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-light-on-surface-muted font-body text-label-md mr-1">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
          </div>

          <label>
            <span className="sr-only">Category</span>
            <select value={category} onChange={(e) => onCategoryChange(e.target.value)} className={controlClass}>
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {formatCategory(cat)}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="Location"
              className={controlClass}
            />
          </label>

          <label>
            <span className="sr-only">Sort order</span>
            <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} className={controlClass}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
            {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default FilterBar;
