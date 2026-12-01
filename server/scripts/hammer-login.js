const base = process.env.API_URL || 'http://localhost:5000/api';
const host = new URL(base).hostname;

// Ethics guard: this script must only ever attack your own machine
if (!['localhost', '127.0.0.1'].includes(host)) {
  console.error('Refusing to run: this script only works against localhost.');
  process.exit(1);
}

for (let i = 1; i <= 12; i += 1) {
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'victim@example.com', password: `Guess${i}pass` }),
  });
  console.log(`Attempt ${String(i).padStart(2, '0')}: HTTP ${res.status}`);
}
