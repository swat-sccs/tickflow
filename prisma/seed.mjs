import pg from "pg";

const { Pool } = pg;
// Development seed data. Projects that already exist (by slug) are reused.
// Usage: DATABASE_URL=postgresql://... bun prisma/seed.mjs
if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL to the database you want to seed.");
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const users = [
  { name: "Aiko Tanaka",      email: "atanaka@swarthmore.edu",   password: "password" },
  { name: "Marcus Chen",      email: "mchen@swarthmore.edu",     password: "password" },
  { name: "Priya Patel",      email: "ppatel@swarthmore.edu",    password: "password" },
  { name: "Jordan Rivera",    email: "jrivera@swarthmore.edu",   password: "password" },
  { name: "Lena Hoffmann",    email: "lhoffmann@swarthmore.edu", password: "password" },
  { name: "Kwame Asante",     email: "kasante@swarthmore.edu",   password: "password" },
  { name: "Sofia Rossi",      email: "srossi@swarthmore.edu",    password: "password" },
  { name: "Declan O'Brien",   email: "dobrien@swarthmore.edu",   password: "password" },
  { name: "Yuki Nakamura",    email: "ynakamura@swarthmore.edu", password: "password" },
  { name: "Zara Williams",    email: "zwilliams@swarthmore.edu", password: "password" },
];

const projects = [
  { slug: "WEB",     title: "Website",        icon: "Globe" },
  { slug: "HACK",    title: "Hackathon",      icon: "Code" },
  { slug: "INFRA",   title: "Infrastructure", icon: "Server" },
  { slug: "DOCS",    title: "Documentation",  icon: "BookOpen" },
  { slug: "DISCORD", title: "Discord bot",    icon: "Bot" },
  { slug: "SOCIAL",  title: "Social media",   icon: "Megaphone" },
  { slug: "BOX",     title: "Boxing match",   icon: "Zap" },
  { slug: "GPU",     title: "GPU cluster",    icon: "Cpu" },
];

const projectAssignments = [
  // [userIndex, project slug, role]
  [0, "WEB",     "lead"],   // Aiko → WEB lead
  [0, "HACK",    "member"], // Aiko → HACK
  [1, "HACK",    "lead"],   // Marcus → HACK lead
  [1, "INFRA",   "member"], // Marcus → INFRA
  [2, "INFRA",   "lead"],   // Priya → INFRA lead
  [2, "DOCS",    "member"], // Priya → DOCS
  [3, "DISCORD", "lead"],   // Jordan → DISCORD lead
  [3, "SOCIAL",  "member"], // Jordan → SOCIAL
  [4, "DOCS",    "lead"],   // Lena → DOCS lead
  [4, "GPU",     "member"], // Lena → GPU
  [5, "BOX",     "lead"],   // Kwame → BOX lead
  [5, "DISCORD", "member"], // Kwame → DISCORD
  [6, "SOCIAL",  "lead"],   // Sofia → SOCIAL lead
  [6, "WEB",     "member"], // Sofia → WEB
  [7, "GPU",     "lead"],   // Declan → GPU lead
  [7, "INFRA",   "member"], // Declan → INFRA
  [8, "HACK",    "member"], // Yuki → HACK
  [8, "BOX",     "member"], // Yuki → BOX
  [9, "WEB",     "member"], // Zara → WEB
  [9, "SOCIAL",  "member"], // Zara → SOCIAL
];

const newTasks = [
  // [title, description, priority, status, project slug, dueDate]
  ["Design landing page mockups",       "Create Figma wireframes for the home page",    "high",   "inprogress", "WEB",     "2026-06-10"],
  ["Set up CI/CD pipeline",             "Configure GitHub Actions for auto-deploy",     "high",   "todo",       "INFRA",   "2026-06-01"],
  ["Write onboarding guide",            "Draft step-by-step member onboarding doc",     "medium", "done",       "DOCS",    "2026-05-20"],
  ["Bot slash commands",                "Implement /help and /ping commands",           "medium", "shipped",    "DISCORD", "2026-05-15"],
  ["Workshop slide deck",               "Prepare slides for the intro ML workshop",     "low",    "todo",       "SOCIAL",  "2026-06-05"],
  ["GPU driver installation",           "Install CUDA 12 on all compute nodes",        "high",   "blocked",    "GPU",     "2026-05-30"],
  ["Recruit boxing judges",             "Find 3 qualified judges for the match",        "medium", "todo",       "BOX",     "2026-06-15"],
  ["Hackathon judging rubric",          "Define scoring criteria for projects",         "medium", "done",       "HACK",    "2026-05-18"],
  ["Responsive navbar",                 "Make site nav work on mobile",                "medium", "done",       "WEB",     "2026-05-22"],
  ["DB backup automation",              "Script nightly Postgres snapshots",           "high",   "inprogress", "INFRA",   "2026-06-03"],
  ["Sponsor outreach emails",           "Draft and send emails to 10 potential sponsors","high", "inprogress", "BOX",  "2026-06-01"],
  ["Member role assignment bot command","Add /assign-role command to Discord bot",     "low",    "todo",       "DISCORD", "2026-06-08"],
  ["GPU benchmark suite",               "Run and document MLperf benchmarks",          "medium", "backlog",    "GPU",     "2026-06-20"],
  ["Hackathon venue booking",           "Confirm Science Center rooms for 48h event",  "high",   "done",       "HACK",    "2026-05-12"],
  ["Social media graphics",             "Design Instagram posts for workshop promo",   "low",    "done",       "SOCIAL",  "2026-05-19"],
];

// [taskIndex, userIndex]
const taskAssignments = [
  [0, 0], [0, 9],   // Design landing → Aiko, Zara
  [1, 1], [1, 7],   // CI/CD → Marcus, Declan
  [2, 4],           // Onboarding → Lena
  [3, 3], [3, 5],   // Bot commands → Jordan, Kwame
  [4, 6], [4, 9],   // Workshop slides → Sofia, Zara
  [5, 7], [5, 1],   // GPU drivers → Declan, Marcus
  [6, 5], [6, 8],   // Boxing judges → Kwame, Yuki
  [7, 1], [7, 8],   // Hackathon rubric → Marcus, Yuki
  [8, 0], [8, 6],   // Responsive navbar → Aiko, Sofia
  [9, 2], [9, 7],   // DB backup → Priya, Declan
  [10, 5],[10, 3],  // Sponsor emails → Kwame, Jordan
  [11, 3],          // Bot role cmd → Jordan
  [12, 7],[12, 4],  // GPU benchmarks → Declan, Lena
  [13, 1],[13, 8],  // Venue booking → Marcus, Yuki
  [14, 6],[14, 9],  // Social graphics → Sofia, Zara
];

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Insert users
    const insertedUsers = [];
    for (const u of users) {
      const res = await client.query(
        `INSERT INTO "User" (name, email, password, "createdAt")
         VALUES ($1, $2, $3, NOW() - (random() * interval '180 days'))
         ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [u.name, u.email, u.password]
      );
      insertedUsers.push(res.rows[0].id);
    }
    console.log("Users inserted:", insertedUsers);

    // Insert missing projects
    const projectIds = {};
    for (const { slug, title, icon } of projects) {
      const found = await client.query(
        `SELECT id FROM "Project" WHERE slug = $1 ORDER BY id LIMIT 1`,
        [slug]
      );
      const { rows } = found.rows.length
        ? found
        : await client.query(
            `INSERT INTO "Project" (slug, title, description, icon)
             VALUES ($1, $2, '', $3)
             RETURNING id`,
            [slug, title, icon]
          );
      projectIds[slug] = rows[0].id;
    }
    console.log("Projects ready:", projectIds);

    // Insert project memberships
    for (const [ui, slug, role] of projectAssignments) {
      const userId = insertedUsers[ui];
      const projectId = projectIds[slug];
      await client.query(
        `INSERT INTO "ProjectMember" ("userId", "projectId", role)
         VALUES ($1, $2, $3)
         ON CONFLICT ("userId", "projectId") DO NOTHING`,
        [userId, projectId, role]
      );
    }
    console.log("Project memberships done");

    // Insert tasks
    const insertedTaskIds = [];
    for (const [title, description, priority, status, slug, dueDateStr] of newTasks) {
      const res = await client.query(
        `INSERT INTO "Task" (title, description, priority, status, "projectId", "dueDate", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW() - (random() * interval '60 days'))
         RETURNING id`,
        [title, description, priority, status, projectIds[slug], dueDateStr]
      );
      insertedTaskIds.push(res.rows[0].id);
    }
    console.log("Tasks inserted:", insertedTaskIds);

    // Assign tasks to users
    for (const [ti, ui] of taskAssignments) {
      const taskId = insertedTaskIds[ti];
      const userId = insertedUsers[ui];
      if (!taskId || !userId) continue;
      await client.query(
        `INSERT INTO "TaskAssignee" ("taskId", "userId")
         VALUES ($1, $2)
         ON CONFLICT ("taskId", "userId") DO NOTHING`,
        [taskId, userId]
      );
    }
    console.log("Task assignments done");

    await client.query("COMMIT");
    console.log("Seed complete!");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
