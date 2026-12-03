import { memo } from 'react';

function Sorting({ sorts, activeSortId, onChange }) {
  return (
    <select
      className="sorting"
      value={activeSortId}
      onChange={(event) => onChange(event.target.value)}
    >
      {sorts.map((sort) => (
        <option key={sort.id} value={sort.id}>
          {sort.label}
        </option>
      ))}
    </select>
  );
}

export default memo(Sorting);
