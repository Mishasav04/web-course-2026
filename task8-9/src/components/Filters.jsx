import { memo } from 'react';

function Filters({ filters, activeFilterId, onChange }) {
  return (
    <div className="filters">
      {filters.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={filter.id === activeFilterId ? 'active' : ''}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export default memo(Filters);
