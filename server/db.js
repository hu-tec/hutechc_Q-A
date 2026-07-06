const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes("localhost")
    ? false
    : { rejectUnauthorized: false }
});

const SEED_POSTS = [
  {
    category_big: "교육",
    category_mid: "신청",
    category_small: "일정",
    title: "교육 신청 후 일정 변경이 가능한가요?",
    author: "김지현",
    content: "교육을 신청했는데 내부 일정이 변경되어 기존 신청일을 다른 날짜로 옮길 수 있는지 문의드립니다.",
    answer: "교육 시작 전이라면 일정 변경이 가능하며, 변경 희망일을 알려주시면 담당자 확인 후 가능한 날짜를 안내드립니다.",
    answered_by: "관리자",
    attachments: ["교육일정표.pdf", "신청서.docx"],
    views: 128
  },
  {
    category_big: "기관",
    category_mid: "단체",
    category_small: "절차",
    title: "기관 단체 신청 시 별도 절차가 있나요?",
    author: "이서연",
    content: "직원 20명 단체 교육을 신청하려고 하는데 개인 신청과 다른 절차나 준비 서류가 있는지 궁금합니다.",
    answer: "단체 신청은 담당자 정보와 참여 인원 명단 확인 후 별도 일정 협의를 진행합니다.",
    answered_by: "관리자",
    attachments: ["단체신청서.xlsx"],
    views: 94
  },
  {
    category_big: "자격",
    category_mid: "발급",
    category_small: "기준",
    title: "수료증과 자격증 발급 기준이 궁금합니다.",
    author: "박민수",
    content: "교육을 모두 들으면 수료증과 자격증이 동시에 발급되는지, 각각 별도 기준이 있는지 알고 싶습니다.",
    answer: "수료증은 교육 이수 기준으로, 자격증은 별도 검정 기준을 충족한 경우 발급됩니다.",
    answered_by: "관리자",
    attachments: [],
    views: 217
  }
];

async function init() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(schema);

  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM qa_posts");
  if (rows[0].count === 0) {
    for (const post of SEED_POSTS) {
      await pool.query(
        `INSERT INTO qa_posts
          (category_big, category_mid, category_small, title, author, content, answer, answered_by, answered_at, attachments, views)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8, now(), $9, $10)`,
        [
          post.category_big,
          post.category_mid,
          post.category_small,
          post.title,
          post.author,
          post.content,
          post.answer,
          post.answered_by,
          JSON.stringify(post.attachments),
          post.views
        ]
      );
    }
  }
}

module.exports = { pool, init };
