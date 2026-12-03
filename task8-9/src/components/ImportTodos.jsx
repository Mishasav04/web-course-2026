import { memo, useState } from 'react';

const URL = 'https://jsonplaceholder.typicode.com/todos?_limit=10';

function ImportTodos({ onImport }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const now = Date.now();
      onImport(
        data.map((item, index) => ({
          id: `jp-${item.id}`,
          text: item.title,
          completed: item.completed,
          createdAt: now + index,
        }))
      );
    } catch {
      setError('Не удалось загрузить задачи');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="import">
      <button type="button" onClick={handleClick} disabled={loading}>
        {loading ? 'Загрузка...' : 'Загрузить с jsonplaceholder'}
      </button>
      {error && <span className="import__error">{error}</span>}
    </div>
  );
}

export default memo(ImportTodos);
