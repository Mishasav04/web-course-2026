export default function Stats({ todos }) {
  const total = todos.length;
  const done = todos.filter((todo) => todo.completed).length;
  const left = total - done;

  return (
    <p className="stats">
      Всего: {total}, Осталось: {left}, Выполнено: {done}
    </p>
  );
}
