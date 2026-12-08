const express = require("express");
const db = require("../db");
const { TYPES } = require("../validate");

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const categories = db.prepare("SELECT * FROM categories ORDER BY id").all();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: "Не удалось получить категории: " + err.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { name, type } = req.body ?? {};

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "name должен быть непустой строкой" });
    }
    if (!TYPES.includes(type)) {
      return res.status(400).json({ error: "type должен быть \"income\" или \"expense\"" });
    }

    const result = db
      .prepare("INSERT INTO categories (name, type) VALUES (?, ?)")
      .run(name.trim(), type);
    const created = db.prepare("SELECT * FROM categories WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Не удалось создать категорию: " + err.message });
  }
});

module.exports = router;
