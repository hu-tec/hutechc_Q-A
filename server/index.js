const express = require("express");
const cors = require("cors");
const { pool, init } = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, service: "qa-backend" });
});

app.get("/api/questions", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM qa_posts ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "질문 목록을 불러오지 못했습니다." });
  }
});

app.post("/api/questions", async (req, res) => {
  const { category_big, category_mid, category_small, title, author, content, attachments } = req.body;

  if (!category_big || !category_mid || !category_small || !title || !author || !content) {
    return res.status(400).json({ error: "필수 항목이 누락되었습니다." });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO qa_posts
        (category_big, category_mid, category_small, title, author, content, attachments)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        category_big,
        category_mid,
        category_small,
        title,
        author,
        content,
        JSON.stringify(Array.isArray(attachments) ? attachments : [])
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "질문 등록에 실패했습니다." });
  }
});

app.post("/api/questions/:id/view", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "UPDATE qa_posts SET views = views + 1 WHERE id = $1 RETURNING views",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "조회수 갱신에 실패했습니다." });
  }
});

app.patch("/api/questions/:id/answer", async (req, res) => {
  const { answer, answered_by } = req.body;
  if (!answer) {
    return res.status(400).json({ error: "답변 내용이 필요합니다." });
  }
  try {
    const { rows } = await pool.query(
      `UPDATE qa_posts
       SET answer = $1, answered_by = $2, answered_at = now()
       WHERE id = $3
       RETURNING *`,
      [answer, answered_by || "관리자", req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "답변 등록에 실패했습니다." });
  }
});

const PORT = process.env.PORT || 4000;

init()
  .then(() => {
    app.listen(PORT, () => console.log(`qa-backend listening on ${PORT}`));
  })
  .catch((err) => {
    console.error("DB 초기화 실패:", err);
    process.exit(1);
  });
