import { memo, useMemo } from 'react';

function Stats({ todos }) {
  const { total, done, left } = useMemo(() => {
    const total = todos.length;
    const done = todos.filter((todo) => todo.completed).length;
    return { total, done, left: total - done };
  }, [todos]);

  return (
    <p className="stats">
      Всего: {total}, Осталось: {left}, Выполнено: {done}
    </p>
  );
}

export default memo(Stats);
