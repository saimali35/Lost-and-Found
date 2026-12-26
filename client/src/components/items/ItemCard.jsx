import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import { BADGE_STYLES, formatCategory } from '../../utils/constants.js';
import { formatDate } from '../../utils/formatDate.js';
import { CategoryIcon } from '../CategoryIcon.jsx';

export function ItemCard({ item }) {
  const [imageError, setImageError] = useState(false);

  const returned = item.status === 'returned';
  const badgeStyle = BADGE_STYLES[returned ? 'returned' : item.type] || BADGE_STYLES.lost;
  const badgeLabel = returned ? 'Returned' : item.type === 'found' ? 'Found' : 'Lost';
  const hasImage = Boolean(item.imageUrl) && !imageError;

  return (
    <article className="h-full bg-light-surface border border-light-outline hover:border-light-primary rounded-lg overflow-hidden shadow-sm transition-colors duration-150 group">
      <Link to={`/items/${encodeURIComponent(item.id)}`} className="h-full flex flex-col">
        <div className="aspect-[16/10] w-full bg-light-surface-subtle relative overflow-hidden">
          {hasImage ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-light-secondary/40 flex flex-col items-center justify-center gap-2 px-4 text-center">
              <div className="w-12 h-12 rounded bg-light-surface text-light-primary border border-light-outline flex items-center justify-center">
                <CategoryIcon category={item.category} className="w-6 h-6" />
              </div>
              <span className="font-body text-body-sm text-light-on-surface-muted">
                {formatCategory(item.category)}
              </span>
            </div>
          )}
          <span
            className={`absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full font-body text-label-sm ${badgeStyle}`}
          >
            {badgeLabel}
          </span>
        </div>

        <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
          <div>
            <span className="font-body text-label-sm text-light-on-surface-muted">
              {formatCategory(item.category)}
            </span>
            <h3 className="font-headline text-headline-sm text-light-on-surface mt-1 group-hover:text-light-primary transition-colors duration-150">
              {item.title}
            </h3>
          </div>

          <div className="flex flex-col gap-1 pt-2 border-t border-light-outline text-light-on-surface-muted">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm truncate">{item.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm tabular-nums">
                {formatDate(item.dateReported)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default ItemCard;
