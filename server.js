const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 8889;
const DB_PATH = path.join(__dirname, 'db.json');
const SECRET = 'task-manager-secret';

// Initialize DB if not exists
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ users: [], tasks: [] }, null, 2));
}

function getDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function hashPassword(password) {
  return crypto.createHmac('sha256', SECRET).update(password).digest('hex');
}

function generateToken(user) {
  const payload = JSON.stringify({ id: user.id, email: user.email, exp: Date.now() + 86400000 });
  const base64Payload = Buffer.from(payload).toString('base64url');
  const signature = crypto.createHmac('sha256', SECRET).update(base64Payload).digest('base64url');
  return `${base64Payload}.${signature}`;
}

function verifyToken(token) {
  try {
    const [payload, signature] = token.split('.');
    const expectedSignature = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
    if (signature !== expectedSignature) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch (e) { return null; }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method;

  // Static files handler
  if (method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
    return;
  }

  // API Routes
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    const jsonBody = body ? JSON.parse(body) : {};
    
    // Auth Middleware Helper
    const cookies = req.headers.cookie ? Object.fromEntries(req.headers.cookie.split('; ').map(c => c.split('='))) : {};
    const user = verifyToken(cookies.token || '');

    if (url.pathname === '/api/auth/register' && method === 'POST') {
      const db = getDB();
      if (db.users.find(u => u.email === jsonBody.email)) {
        res.writeHead(400); res.end(JSON.stringify({ error: 'User exists' })); return;
      }
      db.users.push({ id: crypto.randomUUID(), email: jsonBody.email, password: hashPassword(jsonBody.password) });
      saveDB(db);
      res.writeHead(201); res.end(JSON.stringify({ message: 'Registered' }));
      return;
    }

    if (url.pathname === '/api/auth/login' && method === 'POST') {
      const db = getDB();
      const userFound = db.users.find(u => u.email === jsonBody.email && u.password === hashPassword(jsonBody.password));
      if (!userFound) {
        res.writeHead(401); res.end(JSON.stringify({ error: 'Invalid credentials' })); return;
      }
      const token = generateToken(userFound);
      res.writeHead(200, { 'Set-Cookie': `token=${token}; HttpOnly; Path=/; Max-Age=86400; SameSite=Strict` });
      res.end(JSON.stringify({ message: 'Logged in' }));
      return;
    }

    if (url.pathname === '/api/auth/logout') {
      res.writeHead(200, { 'Set-Cookie': `token=; HttpOnly; Path=/; Max-Age=0` });
      res.end(JSON.stringify({ message: 'Logged out' }));
      return;
    }

    // Protected Routes
    if (!user && url.pathname.startsWith('/api/tasks')) {
      res.writeHead(401); res.end(JSON.stringify({ error: 'Unauthorized' })); return;
    }

    if (url.pathname === '/api/tasks' && method === 'GET') {
      const db = getDB();
      let tasks = db.tasks.filter(t => t.userId === user.id);
      const status = url.searchParams.get('status');
      const search = url.searchParams.get('search');
      if (status) tasks = tasks.filter(t => t.status === status);
      if (search) tasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(tasks));
      return;
    }

    if (url.pathname === '/api/tasks' && method === 'POST') {
      const db = getDB();
      const task = { id: crypto.randomUUID(), userId: user.id, ...jsonBody, createdAt: new Date().toISOString() };
      db.tasks.push(task); saveDB(db);
      res.writeHead(201); res.end(JSON.stringify(task));
      return;
    }

    if (url.pathname.startsWith('/api/tasks/') && method === 'DELETE') {
      const id = url.pathname.split('/').pop();
      const db = getDB();
      db.tasks = db.tasks.filter(t => !(t.id === id && t.userId === user.id));
      saveDB(db);
      res.writeHead(200); res.end(JSON.stringify({ message: 'Deleted' }));
      return;
    }

    res.writeHead(404); res.end('Not Found');
  });
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
