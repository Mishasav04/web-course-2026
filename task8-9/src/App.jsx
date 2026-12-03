import { useCallback, useEffect, useMemo, useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Sorting from './components/Sorting.jsx';
import Stats from './components/Stats.jsx';
import ImportTodos from './components/ImportTodos.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS } from './filters.js';
import { SORTS } from './sorts.js';
import { loadTodos, saveTodos } from './storage.js';

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [activeFilterId, setActiveFilterId] = useState('all');
  const [activeSortId, setActiveSortId] = useState('old');

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const addTodo = useCallback((text, completed) => {
    const newTodo = {
      id: crypto.randomUUID(),
      text,
      completed,
      createdAt: Date.now(),
    };
    setTodos((prev) => [...prev, newTodo]);
  }, []);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  const importTodos = useCallback((imported) => {
    setTodos((prev) => {
      const existingIds = new Set(prev.map((todo) => todo.id));
      return [...prev, ...imported.filter((todo) => !existingIds.has(todo.id))];
    });
  }, []);

  const visibleTodos = useMemo(() => {
    const filter = FILTERS.find((item) => item.id === activeFilterId);
    const sort = SORTS.find((item) => item.id === activeSortId);
    return [...todos.filter(filter.predicate)].sort(sort.compare);
  }, [todos, activeFilterId, activeSortId]);

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} />
      <div className="controls">
        <Filters
          filters={FILTERS}
          activeFilterId={activeFilterId}
          onChange={setActiveFilterId}
        />
        <Sorting
          sorts={SORTS}
          activeSortId={activeSortId}
          onChange={setActiveSortId}
        />
      </div>
      <Stats todos={todos} />
      <TodoList todos={visibleTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
      <ImportTodos onImport={importTodos} />
    </main>
  );
}
