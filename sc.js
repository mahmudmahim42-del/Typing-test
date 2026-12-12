const sampleParagraphs = [
  'practice makes a man perfect so keep typing every single day to improve your speed',
  'javascript is a versatile programming language used for building interactive web apps',
  'focus on accuracy first because speed naturally follows when your fingers know the keys',
  'quick brown foxes jump over lazy dogs while smart typists master every difficult key',
];

// কাস্টম প্র্যাকটিসের জন্য অক্ষরভিত্তিক শব্দভাণ্ডার
const wordBank = {
  a: ['amazing', 'apple', 'area', 'alarm', 'always'],
  b: ['bubble', 'bring', 'black', 'bright', 'habit'],
  c: ['circle', 'create', 'clock', 'catch', 'music'],
  d: ['diamond', 'middle', 'dream', 'order', 'cloud'],
  e: ['energy', 'every', 'enter', 'speed', 'breeze'],
  f: ['future', 'effort', 'forest', 'swift', 'coffee'],
  g: ['garden', 'giggle', 'global', 'green', 'target'],
  h: ['harmony', 'health', 'higher', 'rhythm', 'shadow'],
  i: ['island', 'inside', 'spirit', 'vision', 'limit'],
  j: ['journey', 'jungle', 'joyful', 'object', 'adjust'],
  k: ['keyboard', 'kindness', 'knowledge', 'spark', 'quick'],
  l: ['little', 'level', 'logical', 'skill', 'yellow'],
  m: ['moment', 'memory', 'medium', 'summer', 'hammer'],
  n: ['nature', 'number', 'nation', 'runner', 'online'],
  o: ['orange', 'option', 'outdoor', 'smooth', 'follow'],
  p: ['purpose', 'people', 'purple', 'paper', 'apple'],
  q: ['quality', 'quarter', 'question', 'unique', 'equal'],
  r: ['river', 'record', 'return', 'mirror', 'correct'],
  s: ['system', 'success', 'simple', 'stress', 'session'],
  t: ['target', 'talent', 'little', 'better', 'street'],
  u: ['unique', 'usually', 'future', 'output', 'focus'],
  v: ['victory', 'visual', 'value', 'silver', 'active'],
  w: ['window', 'winner', 'wonder', 'answer', 'follow'],
  x: ['example', 'extra', 'pixel', 'complex', 'exact'],
  y: ['yellow', 'young', 'system', 'rhythm', 'energy'],
  z: ['zero', 'zigzag', 'puzzle', 'breeze', 'amazing'],
};

let currentText = '';
let charIndex = 0;
let mistakes = 0;
let totalTyped = 0;
let startTime = null;
let lastKeyTime = null;
let timerInterval = null;
let isTestActive = false;

// প্রতিটি অক্ষরের ডেটা সংরক্ষণ: { key: { totalTime: 0, count: 0, errors: 0 } }
let keyAnalytics = {};

const textDisplay = document.getElementById('text-display');
const hiddenInput = document.getElementById('hidden-input');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const errorsEl = document.getElementById('errors');
const timerEl = document.getElementById('timer');
const chartContainer = document.getElementById('chart-container');
const weakKeysDisplay = document.getElementById('weak-keys-display');
const smartBtn = document.getElementById('smart-practice-btn');
const modeIndicator = document.getElementById('mode-indicator');

function focusInput() {
  hiddenInput.focus();
}

function loadText(text) {
  currentText = text;
  textDisplay.innerHTML = '';
  currentText.split('').forEach((char, index) => {
    const span = document.createElement('span');
    span.innerText = char;
    span.classList.add('char');
    if (index === 0) span.classList.add('active');
    textDisplay.appendChild(span);
  });

  charIndex = 0;
  mistakes = 0;
  totalTyped = 0;
  startTime = null;
  lastKeyTime = null;
  isTestActive = false;
  clearInterval(timerInterval);

  wpmEl.innerText = '0';
  accuracyEl.innerText = '100%';
  errorsEl.innerText = '0';
  timerEl.innerText = '0s';
  hiddenInput.value = '';
  focusInput();
}

function startNormalTest() {
  modeIndicator.innerText = 'মোড: সাধারণ প্র্যাকটিস';
  const randomText =
    sampleParagraphs[Math.floor(Math.random() * sampleParagraphs.length)];
  loadText(randomText);
}

// দুর্বল অক্ষর শনাক্ত করে কাস্টম প্র্যাকটিস প্যারাগ্রাফ তৈরি
function startSmartPractice() {
  const weakKeys = getWeakKeys();
  if (weakKeys.length === 0) return;

  modeIndicator.innerText = `মোড: কাস্টম প্র্যাকটিস (${weakKeys.join(', ').toUpperCase()})`;
  let customWords = [];

  weakKeys.forEach(key => {
    const words = wordBank[key] || [key.repeat(4)];
    for (let i = 0; i < 3; i++) {
      const randomWord = words[Math.floor(Math.random() * words.length)];
      customWords.push(randomWord);
    }
  });

  customWords.sort(() => Math.random() - 0.5);
  loadText(customWords.join(' '));
}

function updateTimer() {
  if (!startTime) return;
  const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
  timerEl.innerText = `${elapsedSeconds}s`;

  if (elapsedSeconds > 0) {
    const wordsTyped = (charIndex - mistakes) / 5;
    const wpm = Math.max(0, Math.round((wordsTyped / elapsedSeconds) * 60));
    wpmEl.innerText = wpm;
  }
}

hiddenInput.addEventListener('input', () => {
  const characters = textDisplay.querySelectorAll('.char');
  const typedChar = hiddenInput.value.slice(-1);
  hiddenInput.value = '';

  if (charIndex >= characters.length) return;

  const now = Date.now();
  if (!isTestActive) {
    isTestActive = true;
    startTime = now;
    lastKeyTime = now;
    timerInterval = setInterval(updateTimer, 1000);
  }

  const expectedChar = characters[charIndex].innerText;
  const timeTaken = now - lastKeyTime;
  lastKeyTime = now;

  // অ্যানালিটিক্স রেকর্ড (স্পেস বাদে শুধু অক্ষর)
  const cleanKey = expectedChar.toLowerCase();
  if (/[a-z]/.test(cleanKey)) {
    if (!keyAnalytics[cleanKey]) {
      keyAnalytics[cleanKey] = { totalTime: 0, count: 0, errors: 0 };
    }
    if (timeTaken < 2000) {
      keyAnalytics[cleanKey].totalTime += timeTaken;
      keyAnalytics[cleanKey].count += 1;
    }
  }

  totalTyped++;
  if (typedChar === expectedChar) {
    characters[charIndex].classList.add('correct');
  } else {
    mistakes++;
    characters[charIndex].classList.add('incorrect');
    if (/[a-z]/.test(cleanKey)) {
      keyAnalytics[cleanKey].errors += 1;
    }
  }

  characters[charIndex].classList.remove('active');
  charIndex++;

  if (charIndex < characters.length) {
    characters[charIndex].classList.add('active');
  } else {
    clearInterval(timerInterval);
    isTestActive = false;
  }

  // রিয়েল-টাইম স্ট্যাটস আপডেট
  errorsEl.innerText = mistakes;
  const accuracy = Math.round(((totalTyped - mistakes) / totalTyped) * 100);
  accuracyEl.innerText = `${Math.max(0, accuracy)}%`;

  renderAnalytics();
});

// দুর্বল অক্ষর বের করার লজিক
function getWeakKeys() {
  const entries = Object.entries(keyAnalytics)
    .filter(([_, data]) => data.count > 0)
    .map(([key, data]) => {
      const avgTime = data.totalTime / data.count;
      const weaknessScore = avgTime + data.errors * 150;
      return {
        key,
        avgTime: Math.round(avgTime),
        errors: data.errors,
        weaknessScore,
      };
    });

  entries.sort((a, b) => b.weaknessScore - a.weaknessScore);
  return entries.slice(0, 4).map(item => item.key);
}

function renderAnalytics() {
  const entries = Object.entries(keyAnalytics)
    .filter(([_, data]) => data.count > 0)
    .map(([key, data]) => ({
      key,
      avgTime: Math.round(data.totalTime / data.count),
      errors: data.errors,
    }))
    .sort((a, b) => b.avgTime - a.avgTime);

  if (entries.length === 0) return;

  const weakKeys = getWeakKeys();
  if (weakKeys.length > 0) {
    weakKeysDisplay.innerText = `দুর্বল অক্ষর: ${weakKeys.join(', ').toUpperCase()}`;
    smartBtn.disabled = false;
  }

  const maxTime = Math.max(...entries.map(e => e.avgTime), 300);
  chartContainer.innerHTML = '';

  entries.slice(0, 15).forEach(item => {
    const heightPercent = Math.min(
      100,
      Math.round((item.avgTime / maxTime) * 100),
    );
    const isWeak = weakKeys.includes(item.key);

    const wrapper = document.createElement('div');
    wrapper.className = 'bar-wrapper';

    wrapper.innerHTML = `
            <div class="bar-time">${item.avgTime}ms</div>
            <div class="bar ${isWeak ? 'slow' : ''}" style="height: ${heightPercent}%"></div>
            <div class="bar-label">${item.key}</div>
        `;
    chartContainer.appendChild(wrapper);
  });
}

// পেজ লোড হলে প্রথম টেস্ট শুরু
startNormalTest();
