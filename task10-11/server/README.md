# Zen-Money — backend (лаб. 10, часть 1)

Сервер на Node.js + Express с базой данных SQLite (`better-sqlite3`).

## Установка и запуск

```bash
cd task8-9/server
npm install
npm start        # или: node server.js
```

Сервер стартует на http://localhost:3001. При первом запуске создаются таблицы `categories` и `transactions` (файл `database.sqlite`) и три стартовые категории: «Еда» и «Транспорт» (expense), «Зарплата» (income).

## Структура

```
server/
├── server.js              # запуск, express.json(), cors(), подключение роутов
├── db.js                  # подключение к SQLite, создание таблиц, стартовые категории
├── validate.js            # общие проверки (даты, id, типы)
└── routes/
    ├── categories.js      # GET, POST /categories
    └── transactions.js    # GET, POST, PUT, DELETE /transactions
```

## API

| Метод | Роут | Что делает |
|---|---|---|
| GET | `/categories` | все категории |
| POST | `/categories` | создать категорию (`name`, `type`) → 201 |
| GET | `/transactions` | операции; фильтры `?category_id=`, `?type=`, `?from=&to=` (SQL `WHERE`) |
| POST | `/transactions` | создать операцию → 201 |
| PUT | `/transactions/:id` | обновить операцию |
| DELETE | `/transactions/:id` | удалить операцию |

Коды ответов: `400` — неверные входные данные, `404` — операции с таким id нет, `500` — внутренняя ошибка. Тело ошибки всегда `{ "error": "..." }`.

## Лог проверки через curl

```
$ curl http://localhost:3001/categories
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]
HTTP 200

$ curl -X POST http://localhost:3001/categories -H 'Content-Type: application/json' -d '{"name":"Кафе","type":"expense"}'
{"id":4,"name":"Кафе","type":"expense"}
HTTP 201

$ curl -X POST http://localhost:3001/categories -H 'Content-Type: application/json' -d '{"name":"","type":"foo"}'
{"error":"name должен быть непустой строкой"}
HTTP 400

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":1500.5,"category_id":1,"date":"2026-12-01","comment":"Продукты"}'
{"id":1,"amount":1500.5,"category_id":1,"date":"2026-12-01","comment":"Продукты","category_name":"Еда","category_type":"expense"}
HTTP 201

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":3000,"category_id":3,"date":"2026-12-05","comment":"Аванс"}'
{"id":2,"amount":3000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","category_type":"income"}
HTTP 201

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":-5,"category_id":1,"date":"2026-12-01"}'
{"error":"amount должен быть числом больше 0"}
HTTP 400

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":10,"category_id":999,"date":"2026-12-01"}'
{"error":"Категория с таким category_id не существует"}
HTTP 400

$ curl http://localhost:3001/transactions
[{"id":2,"amount":3000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","category_type":"income"},{"id":1,"amount":1500.5,"category_id":1,"date":"2026-12-01","comment":"Продукты","category_name":"Еда","category_type":"expense"}]
HTTP 200

$ curl 'http://localhost:3001/transactions?type=expense'
[{"id":1,"amount":1500.5,"category_id":1,"date":"2026-12-01","comment":"Продукты","category_name":"Еда","category_type":"expense"}]
HTTP 200

$ curl 'http://localhost:3001/transactions?category_id=3'
[{"id":2,"amount":3000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","category_type":"income"}]
HTTP 200

$ curl 'http://localhost:3001/transactions?from=2026-12-02&to=2026-12-31'
[{"id":2,"amount":3000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","category_type":"income"}]
HTTP 200

$ curl -X PUT http://localhost:3001/transactions/1 -H 'Content-Type: application/json' -d '{"amount":1700,"category_id":1,"date":"2026-12-01","comment":"Продукты (обновлено)"}'
{"id":1,"amount":1700,"category_id":1,"date":"2026-12-01","comment":"Продукты (обновлено)","category_name":"Еда","category_type":"expense"}
HTTP 200

$ curl -X PUT http://localhost:3001/transactions/999 -H 'Content-Type: application/json' -d '{"amount":1,"category_id":1,"date":"2026-12-01"}'
{"error":"Операция не найдена"}
HTTP 404

$ curl -X DELETE http://localhost:3001/transactions/2
{"deleted":2}
HTTP 200

$ curl -X DELETE http://localhost:3001/transactions/999
{"error":"Операция не найдена"}
HTTP 404

```
