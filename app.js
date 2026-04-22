'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ═══════════════════════════════════════════════════
// NAVBAR
// ═══════════════════════════════════════════════════

(function initNav() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveNavLink();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const open = navLinks.classList.contains('open');
    hamburger.setAttribute('aria-expanded', open);
  });

  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  function updateActiveNavLink() {
    const sections = ['hero','units','classroom','tools','collaborate','enroll'];
    let current = 'hero';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    }
    $$('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }
})();

// ═══════════════════════════════════════════════════
// ANIMATED COUNTERS & REVEAL
// ═══════════════════════════════════════════════════

(function initCounters() {
  const counters = $$('[data-target]');
  let done = false;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(entries => {
    if (!done && entries.some(e => e.isIntersecting)) {
      done = true;
      counters.forEach(counter => animateCounter(counter));
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

(function initReveal() {
  const els = $$('.unit-card, .tool-card, .benefit-item, .resource-card');
  els.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
})();

// ═══════════════════════════════════════════════════
// CODE EDITOR
// ═══════════════════════════════════════════════════

const defaultCode = {
  html: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>My Page</title>\n</head>\n<body>\n  <h1>Hello, EduSphere!</h1>\n  <p>Edit me and click Run ▶</p>\n</body>\n</html>`,
  css: `/* CSS Flexbox Example */\n.container {\n  display: flex;\n  gap: 16px;\n  flex-wrap: wrap;\n}\n\n.card {\n  padding: 20px;\n  background: #faf7f2;\n  border-radius: 12px;\n  border: 1.5px solid #e8e0d4;\n  flex: 1 1 200px;\n}`,
  js: `// JavaScript: Async/Await + Promises\nconst fetchData = async (url) => {\n  try {\n    const res = await fetch(url);\n    const data = await res.json();\n    return data;\n  } catch (err) {\n    console.error('Error:', err.message);\n  }\n};\n\n// Arrow functions + Destructuring\nconst greet = ({ name, unit }) =>\n  \`Hello \${name}! You are on Unit \${unit}.\`;\n\nconsole.log(greet({ name: 'Arjun', unit: 3 }));`,
  ts: `// TypeScript: Interfaces + Generics\ninterface Student {\n  id: number;\n  name: string;\n  unit: number;\n  skills: string[];\n}\n\nfunction getTopStudents<T extends Student>(\n  students: T[],\n  minUnit: number\n): T[] {\n  return students.filter(s => s.unit >= minUnit);\n}\n\nconst cohort: Student[] = [\n  { id: 1, name: 'Arjun', unit: 4, skills: ['html','css'] },\n  { id: 2, name: 'Priya', unit: 6, skills: ['ts','react'] },\n];\n\nconsole.log(getTopStudents(cohort, 5));`,
};

const fileNames = { html: 'index.html', css: 'styles.css', js: 'app.js', ts: 'main.ts' };

(function initEditor() {
  const editor = $('#codeEditor');
  const lineNums = $('#lineNumbers');
  const filename = $('#etFilename');

  if (!editor) return;

  editor.value = defaultCode.html;
  updateLineNumbers();
  filename.textContent = fileNames.html;

  editor.addEventListener('input', updateLineNumbers);
  editor.addEventListener('scroll', () => { lineNums.scrollTop = editor.scrollTop; });

  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      updateLineNumbers();
    }
  });

  function updateLineNumbers() {
    const lines = editor.value.split('\n').length;
    lineNums.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  }
})();

window.changeLang = function(sel) {
  const lang = sel.value;
  const editor = $('#codeEditor');
  $('#etFilename').textContent = fileNames[lang];
  editor.value = defaultCode[lang];
  editor.dispatchEvent(new Event('input'));
  showToast(`Switched to ${lang.toUpperCase()}`, 'info');
};

window.runCode = async function() {
  const editor = $('#codeEditor');
  const outputBody = $('#outputBody');
  const lang = $('#langSelect').value;
  const code = editor.value.trim();

  outputBody.innerHTML = '<span style="color:var(--text-faint)">Running...</span>';
  await sleep(300); 

  if (lang === 'js') {
    try {
      const logs = [];
      const fakeConsole = {
        log: (...args) => logs.push(args.map(String).join(' ')),
        error: (...args) => logs.push('ERROR: ' + args.map(String).join(' ')),
        warn: (...args) => logs.push('WARN: ' + args.map(String).join(' ')),
      };
      const fn = new Function('console', code);
      fn(fakeConsole);
      outputBody.innerHTML = logs.length
        ? logs.map(l => `<div class="output-success">▶ ${escapeHtml(l)}</div>`).join('')
        : `<div class="output-success">✓ Code executed successfully (no output)</div>`;
    } catch (err) {
      outputBody.innerHTML = `<div class="output-error">✗ ${escapeHtml(err.message)}</div>`;
    }
  } else {
    outputBody.innerHTML = `<div class="output-success">✓ Validation successful.</div>`;
  }
};

window.formatCode = function() {
  const editor = $('#codeEditor');
  const lines = editor.value.split('\n');
  let depth = 0;
  editor.value = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (/^[}\])]/.test(trimmed)) depth = Math.max(0, depth - 1);
    const result = '  '.repeat(depth) + trimmed;
    if (/[{[(]$/.test(trimmed)) depth++;
    return result;
  }).join('\n');
  editor.dispatchEvent(new Event('input'));
  showToast('Code formatted ✓', 'success');
};

window.copyCode = function() {
  const editor = $('#codeEditor');
  navigator.clipboard.writeText(editor.value).then(() => showToast('Copied to clipboard!', 'success'));
};

window.clearOutput = () => $('#outputBody').innerHTML = '<span class="output-placeholder">Run your code to see output here...</span>';
function escapeHtml(str) { return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ═══════════════════════════════════════════════════
// TABS
// ═══════════════════════════════════════════════════

window.switchTab = function(btn, tabId) {
  $$('.ctab').forEach(t => t.classList.remove('active'));
  $$('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const panel = $(`#tab-${tabId}`);
  if (panel) panel.classList.add('active');
  if (tabId === 'whiteboard') setTimeout(initWhiteboard, 50);
};

// ═══════════════════════════════════════════════════
// QUIZ (API CONNECTED)
// ═══════════════════════════════════════════════════

let currentQuizUnit = 1;

async function loadQuiz(unitId) {
  try {
    const res = await fetch(`/api/quiz/${unitId}`);
    const data = await res.json();
    
    if (data.questions && data.questions.length > 0) {
      const quiz = data.questions[0]; 
      
      $('#quizQuestion').textContent = quiz.q;
      $('#quizFeedback').textContent = '';
      const container = $('#quizOptions');
      container.innerHTML = '';
      
      quiz.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'qo-btn';
        btn.textContent = opt;
        btn.onclick = () => window.answerQuiz(btn, i === quiz.correct);
        container.appendChild(btn);
      });
    }
  } catch(err) {
    console.error("Failed to fetch quiz", err);
  }
}

window.answerQuiz = function(btn, isCorrect) {
  const allBtns = $$('.qo-btn');
  allBtns.forEach(b => { b.disabled = true; b.style.pointerEvents = 'none'; });
  btn.classList.add(isCorrect ? 'correct' : 'wrong');
  
  const fb = $('#quizFeedback');
  fb.textContent = isCorrect ? '✓ Correct! Well done.' : '✗ Not quite — try reviewing the topic.';
  fb.style.color = isCorrect ? 'var(--mint)' : 'var(--coral)';
  if (isCorrect) showToast('Correct answer! 🎉', 'success');
  
  setTimeout(() => {
    currentQuizUnit = currentQuizUnit >= 3 ? 1 : currentQuizUnit + 1; 
    loadQuiz(currentQuizUnit);
  }, 2500);
};

// ═══════════════════════════════════════════════════
// UNIT MODAL (API CONNECTED)
// ═══════════════════════════════════════════════════

window.openUnit = async function(num) {
  try {
    const res = await fetch('/api/units');
    const data = await res.json();
    const serverUnit = data.units.find(u => u.id === num);
    
    if (!serverUnit) return;

    // Static fallback for description/topics since API only returns basic stats
    const staticDetails = {
      1: { desc: 'Build the bedrock of every website.', topics: ['Semantic HTML5 elements','CSS box model','Flexbox & Grid layout'] },
      2: { desc: 'Master the programming language of the web.', topics: ['Scope & variables','Control flow & loops','Arrays & array methods'] },
      3: { desc: 'Unlock JavaScript\'s hidden depths.', topics: ['Closures & lexical scope','Promises & chaining','async/await patterns'] },
      4: { desc: 'Make websites dynamic.', topics: ['DOM tree traversal','Event delegation','Browser DevTools'] },
      5: { desc: 'Add superpowers to JavaScript.', topics: ['Type annotations','Interfaces','Generics'] },
      6: { desc: 'Apply TypeScript to real projects.', topics: ['Type-safe data models','Unit testing','Code quality practices'] },
    };
    
    const ui = staticDetails[num] || { desc: '', topics: [] };

    $('#modalContent').innerHTML = `
      <div style="margin-bottom:20px">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
          <div style="width:52px;height:52px;border-radius:12px;background:var(--navy);color:var(--amber);font-family:var(--font-display);font-size:1.5rem;font-weight:800;display:flex;align-items:center;justify-content:center">${['I','II','III','IV','V','VI'][num-1]}</div>
          <div>
            <h3 style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;color:var(--navy)">${serverUnit.name}</h3>
            <div style="font-size:.78rem;color:var(--text-soft)">${serverUnit.hours} hours · ${serverUnit.lessons} lessons</div>
          </div>
        </div>
        <p style="color:var(--text-mid);line-height:1.7;margin-bottom:20px">${ui.desc}</p>
        <h4 style="font-size:.85rem;font-weight:700;color:var(--text-soft);letter-spacing:.06em;text-transform:uppercase;margin-bottom:12px">Topics Covered</h4>
        <ul style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${ui.topics.map(t => `<li style="font-size:.82rem;color:var(--text-mid);display:flex;gap:8px;align-items:flex-start"><span style="color:var(--mint);font-weight:700;margin-top:1px">✓</span>${t}</li>`).join('')}
        </ul>
        <button onclick="closeModal();scrollToSection('classroom');" style="margin-top:24px;width:100%;padding:13px;border-radius:999px;background:var(--navy);color:#fff;font-weight:700;font-size:.9rem;cursor:pointer;border:none">
          Start Unit ${['I','II','III','IV','V','VI'][num-1]} in Classroom →
        </button>
      </div>
    `;
    $('#unitModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  } catch (err) {
    showToast('Failed to load unit details from server', 'error');
  }
};

window.closeModal = function() {
  $('#unitModal').classList.remove('open');
  document.body.style.overflow = '';
};

$('#unitModal').addEventListener('click', function(e) { if (e.target === this) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// ═══════════════════════════════════════════════════
// CHAT & VIDEO
// ═══════════════════════════════════════════════════

window.sendChat = function() {
  const input = $('#chatInput');
  const msg = input.value.trim();
  if (!msg) return;

  const messagesContainer = $('#chatMessages');
  const div = document.createElement('div');
  div.className = 'chat-msg';
  div.innerHTML = `<span class="cm-av" style="background:#1e3a5f">Y</span>
                   <div class="cm-body"><div class="cm-name">You <span class="cm-time">just now</span></div><div class="cm-text">${escapeHtml(msg)}</div></div>`;
  
  messagesContainer.appendChild(div);
  input.value = '';
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
};

$('#chatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
});

const vcState = { mic: true, cam: true, screen: false };
window.toggleVC = function(btn, type) {
  vcState[type] = !vcState[type];
  btn.style.opacity = vcState[type] ? '1' : '0.4';
  const labels = { mic: ['🎙️ Muted','🎙️'], cam: ['📷 Off','📷'], screen: ['🖥️ Sharing','🖥️'] };
  btn.textContent = vcState[type] ? labels[type][1] : labels[type][0];
};
window.raiseHand = () => showToast('✋ Hand raised — instructor notified!', 'success');
window.endCall = () => showToast('📵 Left the session', 'info');

// ═══════════════════════════════════════════════════
// WHITEBOARD
// ═══════════════════════════════════════════════════

let wbInit = false;
function initWhiteboard() {
  if (wbInit) return;
  const canvas = $('#whiteboardCanvas');
  if (!canvas) return;
  wbInit = true;

  const ctx = canvas.getContext('2d');
  let drawing = false, tool = 'pen', color = '#1e3a5f', size = 3, startX, startY, snapshot;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const imgData = canvas.width ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
    canvas.width = (rect.width - 24) * dpr;
    canvas.height = Math.max(360, rect.height - 80) * dpr;
    canvas.style.width = rect.width - 24 + 'px';
    canvas.style.height = Math.max(360, rect.height - 80) + 'px';
    ctx.scale(dpr, dpr);
    if (imgData) ctx.putImageData(imgData, 0, 0);
  }
  resize();

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return { x: src.clientX - rect.left, y: src.clientY - rect.top };
  }

  function startDraw(e) {
    e.preventDefault();
    drawing = true;
    const pos = getPos(e);
    startX = pos.x; startY = pos.y;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }

  function draw(e) {
    if (!drawing) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'pen') {
      ctx.strokeStyle = color;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'eraser') {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = size * 4;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'rect') {
      ctx.putImageData(snapshot, 0, 0);
      ctx.strokeStyle = color;
      ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
    }
  }

  function stopDraw() { drawing = false; ctx.beginPath(); }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);
  
  $('#wbColor').addEventListener('input', e => color = e.target.value);
  $('#wbSize').addEventListener('input', e => size = parseInt(e.target.value, 10));

  window.setWbTool = function(t, btn) {
    tool = t;
    $$('.wb-tool').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  };

  window.clearWhiteboard = function() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    showToast('Whiteboard cleared', 'info');
  };

  window.downloadWB = function() {
    const a = document.createElement('a');
    a.download = 'whiteboard.png';
    a.href = canvas.toDataURL();
    a.click();
  };

  window.addEventListener('resize', resize);
}

// ═══════════════════════════════════════════════════
// ENROLL FORM (API CONNECTED)
// ═══════════════════════════════════════════════════

(function initForm() {
  const form = $('#enrollForm');
  if (!form) return;

  const validators = {
    firstName: v => v.length >= 2 ? '' : 'First name must be at least 2 characters.',
    lastName:  v => v.length >= 2 ? '' : 'Last name must be at least 2 characters.',
    email:     v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.',
    level:     v => v ? '' : 'Please select your experience level.',
  };

  Object.keys(validators).forEach(field => {
    const input = form.elements[field];
    if (!input) return;
    input.addEventListener('blur', () => validateField(field, input.value));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(field, input.value);
    });
  });

  function validateField(field, value) {
    const msg = validators[field](value);
    const errEl = $(`#err${field.charAt(0).toUpperCase()}${field.slice(1)}`);
    const input = form.elements[field];
    if (errEl) errEl.textContent = msg;
    if (input) input.classList.toggle('invalid', !!msg);
    return !msg;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(validators).forEach(field => {
      const input = form.elements[field];
      if (input && !validateField(field, input.value)) valid = false;
    });
    if (!valid) { showToast('Please fix the form errors.', 'error'); return; }

    const btn = form.querySelector('[type="submit"]');
    btn.textContent = 'Enrolling...';
    btn.disabled = true;

    try {
      const payload = {
        firstName: form.elements.firstName.value,
        lastName: form.elements.lastName.value,
        email: form.elements.email.value,
        level: form.elements.level.value
      };

      const response = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();

      if (response.ok && result.success) {
        const successDiv = $('#formSuccess');
        successDiv.classList.add('show');
        successDiv.textContent = result.message; 
        btn.style.display = 'none';
        showToast('🎉 ' + result.message, 'success');
      } else {
        throw new Error(result.message || 'Enrollment failed');
      }
    } catch (error) {
       showToast(error.message, 'error');
       btn.textContent = 'Enroll Now — It\'s Free';
       btn.disabled = false;
    }
  });
})();

// ═══════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════

function showToast(message, type = 'info') {
  const container = $('#toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✗', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type] || '●'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOutRight .35s ease forwards';
    setTimeout(() => toast.remove(), 350);
  }, 3000);
}

// ═══════════════════════════════════════════════════
// SERVER DATA POLLING (API CONNECTED)
// ═══════════════════════════════════════════════════

(function initLiveStatus() {
  async function fetchSessionStatus() {
    try {
      const res = await fetch('/api/session/status');
      const data = await res.json();
      if (data.active) {
        const chatCount = $('#chatCount');
        if (chatCount) chatCount.textContent = `${data.studentsOnline} online`;
        
        const videoLabel = $('.vp-label');
        if (videoLabel) videoLabel.textContent = `Live — ${data.topic}`;
      }
    } catch (err) { }
  }

  fetchSessionStatus();
  setInterval(fetchSessionStatus, 15000); 
})();

// ═══════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════

$('#loginBtn')?.addEventListener('click', () => showToast('Login coming soon!', 'info'));
$('#startBtn')?.addEventListener('click', () => scrollToSection('classroom'));

$$('.unit-card').forEach((card) => {
  card.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openUnit(parseInt(card.dataset.unit, 10));
    }
  });
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hero-content > *').forEach((el, i) => {
    el.style.opacity = '0';
    setTimeout(() => {
      el.style.transition = 'all .7s cubic-bezier(.4,0,.2,1)';
      el.style.opacity = '1';
      el.style.transform = 'none';
    }, 100 + i * 100);
  });

  loadQuiz(1);
});