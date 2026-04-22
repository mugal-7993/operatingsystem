/**
 * EduSphere — Express Server
 * Run: node server.js
 * Visit: http://localhost:3000
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Static files middleware ────────────────────────
app.use(express.static(path.join(__dirname)));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── CORS headers (for development) ────────────────
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// ── Routes ────────────────────────────────────────

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Mock API: Enroll a student
app.post('/api/enroll', (req, res) => {
  const { firstName, lastName, email, level } = req.body;
  if (!firstName || !email) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }
  console.log(`✓ New enrollment: ${firstName} ${lastName} <${email}> — Level: ${level}`);
  res.json({
    success: true,
    message: `Welcome, ${firstName}! Check your email for next steps.`,
    student: { id: Date.now(), name: `${firstName} ${lastName}`, email, level }
  });
});

// Mock API: Get curriculum units
app.get('/api/units', (req, res) => {
  res.json({
    units: [
      { id: 1, name: 'HTML5 & CSS3 Foundations', lessons: 8, hours: 12 },
      { id: 2, name: 'JavaScript Fundamentals', lessons: 10, hours: 16 },
      { id: 3, name: 'Advanced JS & Async', lessons: 9, hours: 18 },
      { id: 4, name: 'DOM Manipulation & Tooling', lessons: 8, hours: 14 },
      { id: 5, name: 'TypeScript Fundamentals', lessons: 8, hours: 16 },
      { id: 6, name: 'TypeScript for Web Apps & QA', lessons: 10, hours: 20 },
    ]
  });
});

// Mock API: Get quiz questions
app.get('/api/quiz/:unitId', (req, res) => {
  const unitId = parseInt(req.params.unitId, 10);
  const questions = {
    1: [{ q: 'What does HTML stand for?', options: ['HyperText Markup Language','HighText Machine Language','Hyperlink Text Markup Language','None of above'], correct: 0 }],
    2: [{ q: 'What keyword declares a block-scoped variable in JS?', options: ['var','let','def','dim'], correct: 1 }],
    3: [{ q: 'What does async/await help handle?', options: ['CSS styles','Asynchronous code','HTML forms','File uploads'], correct: 1 }],
  };
  res.json({ questions: questions[unitId] || [] });
});

// Mock API: Live session status
app.get('/api/session/status', (req, res) => {
  res.json({
    active: true,
    instructor: 'Prof. Sharma',
    topic: 'CSS Grid & Flexbox',
    studentsOnline: Math.floor(Math.random() * 8) + 8,
    duration: '42 min',
  });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

// ── Start server ──────────────────────────────────
app.listen(PORT, () => {
  console.log('\n');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║   🎓  EduSphere Virtual Classroom    ║');
  console.log('  ╠══════════════════════════════════════╣');
  console.log(`  ║   Server running on port ${PORT}         ║`);
  console.log(`  ║   Open: http://localhost:${PORT}          ║`);
  console.log('  ╚══════════════════════════════════════╝');
  console.log('\n  Available API endpoints:');
  console.log('  POST /api/enroll        — Enroll a student');
  console.log('  GET  /api/units         — Get all curriculum units');
  console.log('  GET  /api/quiz/:unitId  — Get quiz questions');
  console.log('  GET  /api/session/status — Live session info');
  console.log('\n');
});

module.exports = app;
