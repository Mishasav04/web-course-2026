import { memo, useState } from 'react';

const MAX_LENGTH = 100;

function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  function validate(value) {
    if (value === '') return 'Введите текст задачи';
    if (value.length > MAX_LENGTH) return `Не больше ${MAX_LENGTH} символов`;
    return '';
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    const validationError = validate(trimmed);

    if (validationError) {
      setError(validationError);
      return;
    }

    onAdd(trimmed, completed);
    setText('');
    setCompleted(false);
    setError('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="todo-form__row">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Новая задача"
        />
        <select
          value={completed ? 'done' : 'active'}
          onChange={(event) => setCompleted(event.target.value === 'done')}
        >
          <option value="active">Невыполненная</option>
          <option value="done">Выполненная</option>
        </select>
        <button type="submit">Добавить</button>
      </div>
      <p className="todo-form__error">{error}</p>
    </form>
  );
}

export default memo(TodoForm);
