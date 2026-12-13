/* ===== EDIT HERE ===== */
const CONFIG = {
  endpoint: '',   // Google Apps Script web app URL (see README)
  music: 'Ye Tera Mera Rang Hai - Mangal Rang _ Ramayana Movie.mp3',
  date: '2027-02-24',
  time: '',       // wedding time 'HH:MM' once fixed; empty counts to midnight IST
  events: [       // fill date and time when confirmed
    { name: 'Haldi', date: '', time: '', color: '#d99b18', background: '#fff2cd', text: 'Turmeric, laughter and marigolds.' },
    { name: 'Mehendi', date: '', time: '', color: '#4f7a3a', background: '#e7f0dc', text: 'Henna, music and stories.' },
    { name: 'Wedding', date: '24 February 2027', time: '', color: '#9b1c31', background: '#f5e1e4', text: 'The sacred vows.' },
    { name: 'Reception', date: '', time: '', color: '#6650a4', background: '#ece8f7', text: 'An evening of celebration with family and friends.' }
  ],
  story: [        // sample text: replace with your own memories
    ['The first meeting', 'Tell guests how your paths crossed.'],
    ['Getting to know each other', 'Add a favourite memory here.'],
    ['Two families, one yes', 'Share how the families came together.'],
    ['24 February 2027', 'The beginning of forever.']
  ],
  photos: ['', '', '', '', '', ''] // e.g. 'photos/1.jpg'
};
/* ===================== */

const $ = s => document.querySelector(s);
const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Render events, story and gallery
CONFIG.events.forEach(e => {
  const card = make('article', '', 'card event carousel-slide');
  card.setAttribute('role', 'group');
  card.setAttribute('aria-roledescription', 'slide');
  card.style.setProperty('--c', e.color);
  card.style.setProperty('--event-bg', e.background);
  card.append(make('h3', e.name), make('p', e.text), make('p', e.date || 'Date to be announced'), make('p', e.time || 'Time to be announced'));
  $('#eventList').append(card);
});
CONFIG.story.forEach(([title, text]) => {
  const li = make('li');
  li.append(make('h3', title), make('p', text));
  $('#storyList').append(li);
});
CONFIG.photos.forEach((src, i) => {
  const button = make('button');
  button.setAttribute('aria-label', 'Open photo ' + (i + 1));
  const art = src ? Object.assign(make('img'), { src, alt: 'Darshana and Akshay, photo ' + (i + 1), loading: 'lazy' }) : make('div', 'D & A', 'art');
  art.style.setProperty('--r', ['3/4', '1', '4/3'][i % 3]);
  button.append(art);
  button.onclick = () => { $('#lightbox div').replaceChildren(art.cloneNode(true)); $('#lightbox').showModal(); };
  const slide = make('div', '', 'carousel-slide');
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.append(button);
  $('#photos').append(slide);
});

function initCarousel(selector) {
  const root = $(selector), track = root.querySelector('.carousel-track'), dots = root.querySelector('.carousel-dots');
  const slides = [...track.children], indicators = [];
  let active = 0, interval;
  const pause = () => { clearInterval(interval); interval = undefined; };
  const show = index => {
    active = (index + slides.length) % slides.length;
    track.style.setProperty('--slide-index', active);
    slides.forEach((slide, i) => {
      slide.inert = i !== active;
      slide.setAttribute('aria-hidden', i !== active);
      slide.setAttribute('aria-label', `${root.dataset.slideLabel} ${i + 1} of ${slides.length}`);
    });
    indicators.forEach((dot, i) => dot.setAttribute('aria-pressed', i === active));
  };
  const play = () => {
    if (calm || document.hidden || slides.length < 2 || interval) return;
    interval = setInterval(() => show(active + 1), 4800);
  };
  slides.forEach((_, i) => {
    const dot = make('button', '', 'carousel-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show ${root.dataset.slideLabel.toLowerCase()} ${i + 1}`);
    dot.onclick = () => show(i);
    dots.append(dot);
    indicators.push(dot);
  });
  root.querySelector('[data-carousel-prev]').onclick = () => show(active - 1);
  root.querySelector('[data-carousel-next]').onclick = () => show(active + 1);
  root.addEventListener('mouseenter', pause);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) play(); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
  show(0);
  play();
}
initCarousel('#eventCarousel');
initCarousel('#galleryCarousel');

// Countdown (India time)
const target = new Date(`${CONFIG.date}T${CONFIG.time || '00:00'}:00+05:30`);
function tick() {
  let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const parts = [['Days', 86400], ['Hours', 3600], ['Minutes', 60], ['Seconds', 1]].map(([label, size]) => {
    const n = Math.floor(s / size); s %= size;
    const box = make('div', label, 'timer-box');
    box.prepend(make('b', String(n).padStart(2, '0')));
    return box;
  });
  $('#timer').replaceChildren(...parts);
}
tick(); setInterval(tick, 1000);

// Music: starts only after a tap
let audio, loop, playing = false;
function setMusic(on) {
  playing = on;
  $('#music').textContent = on ? '♪ Music on' : '♪ Music off';
  $('#music').setAttribute('aria-pressed', on);
  if (CONFIG.music) {
    audio ||= Object.assign(new Audio(CONFIG.music), { loop: true });
    return on ? audio.play().catch(() => setMusic(false)) : audio.pause();
  }
  clearInterval(loop);
  if (!on) return audio?.suspend();
  audio ||= new AudioContext();
  audio.resume();
  const notes = [261.6, 293.7, 329.6, 392, 440, 392, 329.6, 293.7];
  let i = 0;
  loop = setInterval(() => {
    const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
    osc.frequency.value = notes[i++ % notes.length];
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    osc.connect(gain).connect(audio.destination);
    osc.start(t); osc.stop(t + 1.6);
  }, 650);
}
$('#music').onclick = () => setMusic(!playing);

// Opening and petals
function petal() {
  if (calm || document.hidden) return;
  const p = make('i', '', 'petal');
  p.style.left = Math.random() * 100 + 'vw';
  p.style.background = ['#e58ba3', '#c96d89', '#f4c2d1', '#d97c99'][Math.floor(Math.random() * 4)];
  p.setAttribute('aria-hidden', 'true');
  document.body.append(p);
  setTimeout(() => p.remove(), 9000);
}
function squareMotif() {
  if (calm || document.hidden) return;
  const square = make('i', '', 'square-motif');
  square.style.left = Math.random() * 100 + 'vw';
  square.style.animationDuration = 7 + Math.random() * 7 + 's';
  square.style.width = square.style.height = 7 + Math.random() * 12 + 'px';
  square.setAttribute('aria-hidden', 'true');
  document.body.append(square);
  square.addEventListener('animationend', () => square.remove(), { once: true });
}
$('main').inert = true;
$('#open').onclick = () => {
  $('#intro').classList.add('open');
  document.body.classList.remove('locked');
  $('main').inert = false;
  setMusic(true);
  for (let i = 0; i < 30; i++) setTimeout(petal, i * 80);
  setInterval(petal, 900);
  squareMotif();
  setInterval(squareMotif, 1200);
};

// Scroll progress, reveals, back to top
addEventListener('scroll', () => {
  $('#progress').style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;
}, { passive: true });
const seen = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add('seen')));
document.querySelectorAll('.reveal').forEach(el => seen.observe(el));
$('#top').onclick = () => scrollTo({ top: 0 });

// Sharing
const message = () => `You're invited to the wedding of Darshana & Akshay, 24 February 2027, Aashriwad Celebration Hall, Wardha. ${location.protocol.startsWith('http') ? location.href.split('#')[0] : ''}`;
document.querySelectorAll('.wa').forEach(b => b.onclick = () => open('https://wa.me/?text=' + encodeURIComponent(message()), '_blank', 'noopener'));
$('#copy').onclick = async e => {
  try { await navigator.clipboard.writeText(location.href.split('#')[0]); e.target.textContent = 'Link copied'; }
  catch { prompt('Copy this link:', location.href); }
};

// File downloads: calendar entry and invitation image
function save(href, name) { Object.assign(document.createElement('a'), { href, download: name }).click(); }
$('#ics').onclick = () => {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DA//Wedding//EN', 'BEGIN:VEVENT', 'UID:darshana-akshay-20270224', 'DTSTAMP:20261213T000000Z', 'DTSTART;VALUE=DATE:20270224', 'DTEND;VALUE=DATE:20270225', 'SUMMARY:Darshana & Akshay Wedding', 'LOCATION:Aashriwad Celebration Hall\\, Wardha', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  save('data:text/calendar;charset=utf-8,' + encodeURIComponent(ics), 'darshana-akshay.ics');
};
$('#download').onclick = async () => {
  await document.fonts.load('90px "Great Vibes"');
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 });
  const x = c.getContext('2d');
  const paper = x.createLinearGradient(0, 0, 1080, 1350);
  paper.addColorStop(0, '#fffafd'); paper.addColorStop(.55, '#f8e6ed'); paper.addColorStop(1, '#efceda');
  x.fillStyle = paper; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = '#ad5774'; x.lineWidth = 3; x.strokeRect(38, 38, 1004, 1274);
  x.strokeStyle = '#d891a8'; x.lineWidth = 2; x.strokeRect(54, 54, 972, 1242);
  x.strokeStyle = '#edc2d0'; x.lineWidth = 1; x.strokeRect(72, 72, 936, 1206);
  x.textAlign = 'center'; x.fillStyle = '#71324d';
  [['॥ श्री गणेशाय नमः ॥', 275, '42px serif'], ['A ROYAL WEDDING INVITATION', 390, '32px "Cormorant Garamond"'],
   ['Darshana', 560, '150px "Great Vibes"'], ['&', 660, '80px "Great Vibes"'], ['Akshay', 790, '150px "Great Vibes"'],
   ['Request the honour of your presence', 885, '38px "Cormorant Garamond"'], ['at their wedding', 935, '38px "Cormorant Garamond"'],
   ['24 February 2027', 1035, '58px "Cormorant Garamond"'], ['Aashriwad Celebration Hall', 1115, '42px "Cormorant Garamond"'], ['Wardha, Maharashtra', 1170, '38px "Cormorant Garamond"']]
    .forEach(([text, y, font]) => { x.font = font; x.fillText(text, 540, y); });
  x.beginPath(); x.arc(540, 1240, 40, 0, Math.PI * 2); x.fillStyle = '#a33f63'; x.fill();
  x.strokeStyle = '#f4cad7'; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#fff0f5'; x.font = '32px serif'; x.fillText('ॐ', 540, 1251);
  save(c.toDataURL('image/png'), 'darshana-akshay-invitation.png');
};

// RSVP and wishes: saved only when an endpoint is configured
function connect(id, type) {
  const form = $(id), status = form.querySelector('[role=status]'), button = form.querySelector('button');
  if (!CONFIG.endpoint) {
    button.disabled = true;
    status.textContent = 'Online replies are not set up yet. Please tell the family directly.';
    return;
  }
  form.onsubmit = async e => {
    e.preventDefault();
    button.disabled = true; status.textContent = 'Sending…';
    try {
      const body = new URLSearchParams(new FormData(form)); body.set('type', type);
      const result = await (await fetch(CONFIG.endpoint, { method: 'POST', body })).json();
      if (!result.ok) throw 0;
      form.reset(); status.textContent = type === 'rsvp' ? 'Thank you, your RSVP is saved.' : 'Thank you. Your wish will appear once approved.';
    } catch { status.textContent = 'Could not send. Check your connection and try again.'; }
    button.disabled = false;
  };
}
connect('#wishForm', 'wish');
if (CONFIG.endpoint) fetch(CONFIG.endpoint).then(r => r.json()).then(list => list.forEach(w => {
  const card = make('blockquote', '', 'card');
  card.append(make('p', w.message), make('b', w.name));
  $('#wishList').append(card);
})).catch(() => {});
