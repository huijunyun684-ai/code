import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { sign, verify } from 'hono/jwt'

type Bindings = {
  ASSETS: Fetcher;
  DB: D1Database;
  JWT_SECRET: string;
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', cors())

const JWT_SECRET = 'your-secret-key-change-in-prod'; // Fallback if env not set

// --- Auth Middleware ---
const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = await verify(token, c.env.JWT_SECRET || JWT_SECRET);
    c.set('user', payload);
    await next();
  } catch (e) {
    return c.json({ error: 'Invalid Token' }, 401);
  }
};

// --- Auth Routes ---
app.post('/api/login', async (c) => {
  const { email, code } = await c.req.json();
  
  // Mock Verification Logic
  // Real app: Verify code sent to email
  
  // Check user in DB
  let user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  
  // Auto-signup for Inssa Admin if not exists (for demo)
  if (!user && email === 'huijunyun684@gmail.com') {
     await c.env.DB.prepare("INSERT INTO users (email, name, role, grade) VALUES (?, ?, 'admin', 0)")
        .bind(email, 'Inssa Admin').run();
     user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  }
  
  // Auto-signup for student if not exists (mock)
  if (!user) {
    // Determine grade from somewhere? For now default to 1
    await c.env.DB.prepare("INSERT INTO users (email, name, role, grade) VALUES (?, ?, 'student', 1)")
        .bind(email, email.split('@')[0]).run();
    user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  }

  const token = await sign({ 
    id: user.id, 
    email: user.email, 
    role: user.role,
    grade: user.grade 
  }, c.env.JWT_SECRET || JWT_SECRET);

  return c.json({ token, user });
});

// --- Event Routes ---

// GET /api/events
// Query: grade (1,2,3), start, end
app.get('/api/events', async (c) => {
  const user = c.get('user'); // Optional: fetch personal events if logged in
  const grade = c.req.query('grade') ? Number(c.req.query('grade')) : null;
  
  // Base query: Common events
  let query = `SELECT * FROM events WHERE type = 'common'`;
  const params: any[] = [];

  // Add Grade specific events
  if (grade) {
    query += ` OR (type = 'grade' AND target_grade = ?)`;
    params.push(grade);
  }

  // Add Personal events if user is logged in via header (handling manually since middleware not applied globally)
  const authHeader = c.req.header('Authorization');
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const payload = await verify(token, c.env.JWT_SECRET || JWT_SECRET);
      
      query += ` OR (type = 'personal' AND user_id = ?)`;
      params.push(payload.id);
    } catch (e) {
      // Ignore invalid token for public view
    }
  }

  query += ` ORDER BY start_date ASC`;

  const { results } = await c.env.DB.prepare(query).bind(...params).all();
  return c.json({ events: results });
});

// POST /api/events
app.post('/api/events', authMiddleware, async (c) => {
  const user = c.get('user');
  const { title, start_date, end_date, type, target_grade, description } = await c.req.json();

  // Permission Check
  if (type === 'common' || type === 'grade') {
    if (user.role !== 'admin') {
      return c.json({ error: 'Forbidden: Only admins can create official events' }, 403);
    }
  }

  if (type === 'personal') {
    // User can only create their own personal events
    // Logic is implied by storing user.id
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO events (title, start_date, end_date, type, target_grade, user_id, description, is_official)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    title, 
    start_date, 
    end_date, 
    type, 
    target_grade, 
    user.id, 
    description, 
    (type === 'common' || type === 'grade') ? 1 : 0
  ).run();

  return c.json({ success: true, id: result.meta.last_row_id });
});

// Serve Static Assets (Frontend)
app.get('/*', async (c) => {
  if (c.env && c.env.ASSETS) {
    return await c.env.ASSETS.fetch(c.req.raw)
  }
  return c.json({ error: 'Assets not available in this environment' }, 404)
})

export default app
