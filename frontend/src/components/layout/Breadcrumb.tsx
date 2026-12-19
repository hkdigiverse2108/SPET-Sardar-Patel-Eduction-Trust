import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <Fragment key={item.label}>
            {idx > 0 && <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-muted)' }}
              >
                {item.label}
              </Link>
            ) : (
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: isLast ? 600 : 500,
                  color: isLast ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
