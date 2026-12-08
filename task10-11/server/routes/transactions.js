const express = require("express");
const db = require("../db");
const { TYPES, isValidDate, parseId } = require("../validate");

const router = express.Router();

const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS category_type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

function validateTransaction(body) {
  const { amount, category_id, date, comment } = body ?? {};

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "amount должен быть числом больше 0";
  }
  if (!Number.isInteger(category_id)) {
    return "category_id должен быть целым числом";
  }
  if (!db.prepare("SELECT 1 FROM categories WHERE id = ?").get(category_id)) {
    return "Категория с таким category_id не существует";
  }
  if (!isValidDate(date)) {
    return "date должна быть в формате YYYY-MM-DD";
  }
  if (comment !== undefined && comment !== null && typeof comment !== "string") {
    return "comment должен быть строкой";
  }
  return null;
}

router.get("/", (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const where = [];
    const params = [];

    if (category_id !== undefined) {
      const id = parseId(category_id);
      if (id === null) return res.status(400).json({ error: "category_id должен быть целым числом" });
      where.push("t.category_id = ?");
      params.push(id);
    }
    if (type !== undefined) {
      if (!TYPES.includes(type)) {
        return res.status(400).json({ error: "type должен быть \"income\" или \"expense\"" });
      }
      where.push("c.type = ?");
      params.push(type);
    }
    if (from !== undefined) {
      if (!isValidDate(from)) return res.status(400).json({ error: "from должна быть датой YYYY-MM-DD" });
      where.push("t.date >= ?");
      params.push(from);
    }
    if (to !== undefined) {
      if (!isValidDate(to)) return res.status(400).json({ error: "to должна быть датой YYYY-MM-DD" });
      where.push("t.date <= ?");
      params.push(to);
    }

    const sql =
      SELECT_WITH_CATEGORY +
      (where.length ? " WHERE " + where.join(" AND ") : "") +
      " ORDER BY t.date DESC, t.id DESC";
    res.json(db.prepare(sql).all(...params));
  } catch (err) {
    res.status(500).json({ error: "Не удалось получить операции: " + err.message });
  }
});

// POST /transactions — создать операцию
router.post("/", (req, res) => {
  try {
    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    const { amount, category_id, date, comment = null } = req.body;
    const result = db
      .prepare("INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)")
      .run(amount, category_id, date, comment);
    const created = db.prepare(SELECT_WITH_CATEGORY + " WHERE t.id = ?").get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Не удалось создать операцию: " + err.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "id должен быть положительным целым числом" });

    if (!db.prepare("SELECT 1 FROM transactions WHERE id = ?").get(id)) {
      return res.status(404).json({ error: "Операция не найдена" });
    }

    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    const { amount, category_id, date, comment = null } = req.body;
    db.prepare("UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?")
      .run(amount, category_id, date, comment, id);
    res.json(db.prepare(SELECT_WITH_CATEGORY + " WHERE t.id = ?").get(id));
  } catch (err) {
    res.status(500).json({ error: "Не удалось обновить операцию: " + err.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "id должен быть положительным целым числом" });

    const result = db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: "Операция не найдена" });
    }
    res.json({ deleted: id });
  } catch (err) {
    res.status(500).json({ error: "Не удалось удалить операцию: " + err.message });
  }
});

module.exports = router;
