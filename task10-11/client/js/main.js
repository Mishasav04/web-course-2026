import * as api from './api.js';
import * as ui from './ui.js';

const SETTINGS_KEY = 'zenMoneySettings';
const MAX_COMMENT_LENGTH = 200;

const state = {
  categories: [],
  transactions: [],
  editingId: null,
};

const $ = (id) => document.getElementById(id);
const els = {
  themeToggle: $('theme-toggle'),
  message: $('message'),
  txForm: $('transaction-form'),
  formTitle: $('form-title'),
  txType: $('tx-type'),
  txCategory: $('tx-category'),
  txAmount: $('tx-amount'),
  txDate: $('tx-date'),
  txComment: $('tx-comment'),
  txSubmit: $('tx-submit'),
  txCancel: $('tx-cancel'),
  catForm: $('category-form'),
  catName: $('cat-name'),
  catType: $('cat-type'),
  filterType: $('filter-type'),
  filterCategory: $('filter-category'),
  filterFrom: $('filter-from'),
  filterTo: $('filter-to'),
  filterReset: $('filter-reset'),
  tbody: $('transactions-body'),
};


function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveSettings(patch) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...loadSettings(), ...patch }));
  } catch {
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  els.themeToggle.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
}


function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function categoriesOfType(type) {
  return type ? state.categories.filter((category) => category.type === type) : state.categories;
}

function calcSummary(transactions) {
  let income = 0;
  let expense = 0;
  for (const item of transactions) {
    if (item.category_type === 'income') income += item.amount;
    else expense += item.amount;
  }
  return { income, expense, balance: income - expense };
}

function refreshCategorySelects() {
  ui.fillCategorySelect(els.txCategory, categoriesOfType(els.txType.value), {
    placeholder: 'Выберите категорию',
    selectedId: els.txCategory.value,
  });
  ui.fillCategorySelect(els.filterCategory, categoriesOfType(els.filterType.value), {
    placeholder: 'Все категории',
    selectedId: els.filterCategory.value,
  });
}

function readFilters() {
  return {
    category_id: els.filterCategory.value,
    type: els.filterType.value,
    from: els.filterFrom.value,
    to: els.filterTo.value,
  };
}


let lastRequestId = 0;

async function loadTransactions() {
  const filters = readFilters();

  if (filters.from && filters.to && filters.from > filters.to) {
    ui.setFieldError('filter-error', 'Дата «С» не может быть позже даты «По»');
    return;
  }
  ui.setFieldError('filter-error', '');
  saveSettings({ filters });

  const requestId = ++lastRequestId;
  try {
    const transactions = await api.getTransactions(filters);
    if (requestId !== lastRequestId) return; // пришёл устаревший ответ
    state.transactions = transactions;
    ui.renderTransactions(els.tbody, transactions, { onEdit: startEdit, onDelete: removeTransaction });
    ui.renderSummary(calcSummary(transactions));
  } catch (error) {
    ui.showMessage(error.message);
  }
}

function validateTransaction({ amount, category_id, date, comment }) {
  if (!Number.isFinite(amount) || amount <= 0) return 'Введите сумму больше 0';
  if (!category_id) return 'Выберите категорию';
  if (!date) return 'Укажите дату';
  if (comment.length > MAX_COMMENT_LENGTH) {
    return `Комментарий не длиннее ${MAX_COMMENT_LENGTH} символов`;
  }
  return '';
}

function resetTransactionForm() {
  state.editingId = null;
  els.txForm.reset();
  els.txDate.value = today();
  refreshCategorySelects();
  els.formTitle.textContent = 'Новая операция';
  els.txSubmit.textContent = 'Добавить';
  els.txCancel.hidden = true;
  ui.setFieldError('transaction-error', '');
}

async function handleTransactionSubmit(event) {
  event.preventDefault();

  const comment = els.txComment.value.trim();
  const data = {
    amount: Number(els.txAmount.value),
    category_id: Number(els.txCategory.value),
    date: els.txDate.value,
    comment,
  };

  const error = validateTransaction(data);
  if (error) {
    ui.setFieldError('transaction-error', error);
    return;
  }
  ui.setFieldError('transaction-error', '');

  const payload = { ...data, comment: comment || null };
  try {
    if (state.editingId === null) {
      await api.createTransaction(payload);
      ui.showMessage('Операция добавлена', 'success');
    } else {
      await api.updateTransaction(state.editingId, payload);
      ui.showMessage('Операция обновлена', 'success');
    }
    resetTransactionForm();
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

function startEdit(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  if (!item) return;

  state.editingId = id;
  els.txType.value = item.category_type;
  ui.fillCategorySelect(els.txCategory, categoriesOfType(item.category_type), {
    placeholder: 'Выберите категорию',
    selectedId: item.category_id,
  });
  els.txAmount.value = item.amount;
  els.txDate.value = item.date;
  els.txComment.value = item.comment ?? '';

  els.formTitle.textContent = 'Редактирование операции';
  els.txSubmit.textContent = 'Сохранить';
  els.txCancel.hidden = false;
  ui.setFieldError('transaction-error', '');
  els.txForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function removeTransaction(id) {
  if (!confirm('Удалить операцию?')) return;
  try {
    await api.deleteTransaction(id);
    if (state.editingId === id) resetTransactionForm();
    ui.showMessage('Операция удалена', 'success');
    await loadTransactions();
  } catch (error) {
    ui.showMessage(error.message);
  }
}



async function handleCategorySubmit(event) {
  event.preventDefault();

  const name = els.catName.value.trim();
  const type = els.catType.value;

  let error = '';
  if (name === '') error = 'Введите название категории';
  else if (name.length > 50) error = 'Название не длиннее 50 символов';
  else if (state.categories.some((c) => c.type === type && c.name.toLowerCase() === name.toLowerCase())) {
    error = 'Такая категория уже есть';
  }
  if (error) {
    ui.setFieldError('category-error', error);
    return;
  }
  ui.setFieldError('category-error', '');

  try {
    const created = await api.createCategory({ name, type });
    state.categories.push(created);
    els.catName.value = '';
    refreshCategorySelects();
    ui.showMessage(`Категория «${created.name}» создана`, 'success');
  } catch (err) {
    ui.showMessage(err.message);
  }
}


function setupEvents() {
  els.txForm.addEventListener('submit', handleTransactionSubmit);
  els.txCancel.addEventListener('click', resetTransactionForm);
  els.txType.addEventListener('change', refreshCategorySelects);

  els.catForm.addEventListener('submit', handleCategorySubmit);

  els.filterType.addEventListener('change', () => {
    refreshCategorySelects();
    loadTransactions();
  });
  for (const input of [els.filterCategory, els.filterFrom, els.filterTo]) {
    input.addEventListener('change', loadTransactions);
  }
  els.filterReset.addEventListener('click', () => {
    els.filterType.value = '';
    els.filterFrom.value = '';
    els.filterTo.value = '';
    els.filterCategory.value = '';
    refreshCategorySelects();
    loadTransactions();
  });

  els.themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    saveSettings({ theme });
  });

  els.message.addEventListener('click', ui.hideMessage);
}


async function init() {
  const settings = loadSettings();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(settings.theme ?? (prefersDark ? 'dark' : 'light'));

  setupEvents();
  els.txDate.value = today();

  try {
    state.categories = await api.getCategories();
  } catch (error) {
    ui.showMessage(error.message);
  }

  const saved = settings.filters ?? {};
  els.filterType.value = saved.type ?? '';
  els.filterFrom.value = saved.from ?? '';
  els.filterTo.value = saved.to ?? '';
  ui.fillCategorySelect(els.filterCategory, categoriesOfType(els.filterType.value), {
    placeholder: 'Все категории',
    selectedId: saved.category_id,
  });
  refreshCategorySelects();

  await loadTransactions();
}

init();
