import { useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS } from './filters.js';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [activeFilterId, setActiveFilterId] = useState('all');

  function addTodo(text, completed) {
    const newTodo = {
      id: crypto.randomUUID(),
      text,
      completed,
      createdAt: Date.now(),
    };
    setTodos((prev) => [...prev, newTodo]);
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  const activeFilter = FILTERS.find((filter) => filter.id === activeFilterId);
  const visibleTodos = todos.filter(activeFilter.predicate);

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} />
      <Filters
        filters={FILTERS}
        activeFilterId={activeFilterId}
        onChange={setActiveFilterId}
      />
      <Stats todos={todos} />
      <TodoList todos={visibleTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </main>
  );
}
