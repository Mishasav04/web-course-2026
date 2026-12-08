const amountFormat = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(iso) {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}

export function fillCategorySelect(select, categories, { placeholder, selectedId } = {}) {
  select.replaceChildren();
  if (placeholder) select.append(new Option(placeholder, ''));
  for (const category of categories) {
    select.append(new Option(category.name, String(category.id)));
  }
  if (selectedId !== undefined && selectedId !== null) {
    const value = String(selectedId);
    if ([...select.options].some((option) => option.value === value)) {
      select.value = value;
    }
  }
}

export function renderTransactions(tbody, transactions, { onEdit, onDelete }) {
  tbody.replaceChildren();

  if (transactions.length === 0) {
    const row = createElement('tr');
    const cell = createElement('td', 'empty', 'Операций нет');
    cell.colSpan = 5;
    row.append(cell);
    tbody.append(row);
    return;
  }

  for (const item of transactions) {
    const isIncome = item.category_type === 'income';
    const row = createElement('tr', isIncome ? 'row-income' : 'row-expense');

    const amount = createElement(
      'td',
      `num amount ${item.category_type}`,
      `${isIncome ? '+' : '−'}${amountFormat.format(item.amount)}`
    );

    const editButton = createElement('button', 'btn btn-small btn-ghost', 'Изменить');
    editButton.type = 'button';
    editButton.addEventListener('click', () => onEdit(item.id));

    const deleteButton = createElement('button', 'btn btn-small btn-danger', 'Удалить');
    deleteButton.type = 'button';
    deleteButton.addEventListener('click', () => onDelete(item.id));

    const actions = createElement('td', 'actions');
    actions.append(editButton, deleteButton);

    row.append(
      createElement('td', '', formatDate(item.date)),
      createElement('td', '', item.category_name),
      createElement('td', 'comment', item.comment ?? ''),
      amount,
      actions
    );
    tbody.append(row);
  }
}

export function renderSummary({ income, expense, balance }) {
  document.getElementById('sum-income').textContent = amountFormat.format(income);
  document.getElementById('sum-expense').textContent = amountFormat.format(expense);

  const balanceElement = document.getElementById('sum-balance');
  balanceElement.textContent = amountFormat.format(balance);
  balanceElement.className = `summary__value ${balance < 0 ? 'expense' : 'income'}`;
}

let hideTimer;

export function hideMessage() {
  document.getElementById('message').hidden = true;
}

export function showMessage(text, kind = 'error') {
  const box = document.getElementById('message');
  clearTimeout(hideTimer);
  box.textContent = text;
  box.className = `message ${kind}`;
  box.hidden = false;
  if (kind === 'success') hideTimer = setTimeout(hideMessage, 3000);
}

export function setFieldError(id, text) {
  document.getElementById(id).textContent = text;
}
