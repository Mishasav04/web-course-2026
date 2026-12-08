const BASE_URL = 'http://localhost:3001';


async function request(path, { method = 'GET', body } = {}) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(BASE_URL + path, options);
  } catch {
    throw new Error(`Сервер недоступен. Проверьте, что он запущен на ${BASE_URL}`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {

  }

  if (!response.ok) {
    throw new Error(data?.error ?? `Ошибка сервера (${response.status})`);
  }
  return data;
}

export function getCategories() {
  return request('/categories');
}

export function createCategory(category) {
  return request('/categories', { method: 'POST', body: category });
}

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return request('/transactions' + (query ? `?${query}` : ''));
}

export function createTransaction(transaction) {
  return request('/transactions', { method: 'POST', body: transaction });
}

export function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, { method: 'PUT', body: transaction });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}
