const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, EN = document.documentElement.lang === 'en';
// Kopfzeile
if (body.classList.contains('auf-bild')) { const f = () => body.classList.toggle('gescrollt', scrollY > ($('.hero').offsetHeight - 70)); addEventListener('scroll', f, { passive: true }); f(); }
const burger = $('.burger');
const menue = auf => { body.classList.toggle('offen', auf); burger.setAttribute('aria-expanded', auf); burger.textContent = auf ? (EN ? 'Close' : 'Zu') : (EN ? 'Menu' : 'Menü'); };
burger.onclick = () => menue(!body.classList.contains('offen'));
addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('offen')) { menue(false); burger.focus(); } });
matchMedia('(min-width:861px)').addEventListener('change', () => menue(false));

// Archiv: Filter, Suche, Mehr laden
const archiv = $('.archiv');
if (archiv) {
  const karten = $$('.karte', archiv), schritt = +archiv.dataset.limit || Infinity, mehr = $('.mehr'), suche = $('.suche input');
  let limit = schritt, thema = '';
  const zeig = () => {
    const w = suche.value.trim().toLowerCase().split(/\s+/);
    const treffer = karten.filter(k => (!thema || k.dataset.thema === thema) && !(schritt < Infinity && !thema && !w[0] && k === karten[0]) && w.every(x => k.dataset.such.includes(x)));
    karten.forEach(k => k.hidden = true); treffer.slice(0, limit).forEach(k => k.hidden = false);
    mehr.hidden = treffer.length <= limit; $('.leer').hidden = treffer.length > 0;
  };
  $$('.filter button').forEach(b => b.onclick = () => { thema = b.dataset.f; limit = schritt; $$('.filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); zeig(); });
  suche.oninput = () => { limit = schritt; zeig(); };
  mehr.onclick = () => { const vorher = karten.filter(k => !k.hidden).length; limit += schritt; zeig(); karten.filter(k => !k.hidden)[vorher]?.querySelector('h3 a').focus({ preventScroll: true }); };
  zeig();
}

// Gästeverzeichnis: Porträt folgt dem Zeiger
const schwebe = $('.schwebe');
if (schwebe && matchMedia('(hover:hover)').matches) {
  const ul = $('.gaeste ul');
  ul.addEventListener('pointermove', e => {
    const a = e.target.closest('a'); schwebe.hidden = !a; if (!a) return;
    if (!schwebe.src.endsWith(a.dataset.bild)) schwebe.src = a.dataset.bild;
    const x = e.clientX + 330 > innerWidth ? e.clientX - 325 : e.clientX + 25, y = Math.max(80, Math.min(innerHeight - 260, e.clientY - 270));
    schwebe.style.transform = `translate(${x}px,${y}px)`;
  });
  ul.addEventListener('pointerleave', () => schwebe.hidden = true); addEventListener('scroll', () => schwebe.hidden = true, { passive: true });
}

// Player: Audio wird erst nach Zustimmung vom Podcast-Host geladen
const player = $('.player'), audio = $('audio', player), ok = $('.p-ok', player);
let wahl, erlaubt = false;
const start = () => {
  ok.hidden = true; audio.hidden = false;
  const los = () => { audio.currentTime = wahl.t; audio.play().catch(() => {}); };
  if (audio.src !== wahl.audio) { audio.src = wahl.audio; audio.addEventListener('loadedmetadata', los, { once: true }); audio.load(); } else los();
};
$$('[data-audio]').forEach(b => b.onclick = () => {
  wahl = { audio: b.dataset.audio, t: +b.dataset.t };
  $('.p-text strong').textContent = b.dataset.name;
  $('.p-text span').textContent = `${EN ? 'Episode' : 'Folge'} ${b.dataset.n}` + (wahl.t ? `, ${EN ? 'from' : 'ab'} ${Math.floor(wahl.t / 60)}:${String(wahl.t % 60).padStart(2, '0')}` : '');
  player.hidden = false; if (erlaubt) start(); else $('button', ok).focus();
});
$('button', ok).onclick = () => { erlaubt = true; start(); };
audio.addEventListener('error', () => { if (audio.getAttribute('src')) $('.p-text span').textContent = EN ? 'The episode can’t be loaded right now. Listen on Spotify or Apple Podcasts.' : 'Die Folge lässt sich gerade nicht laden. Hör sie auf Spotify oder Apple Podcasts.'; });
$('.p-zu').onclick = () => { audio.pause(); audio.removeAttribute('src'); audio.load(); audio.hidden = true; ok.hidden = false; erlaubt = false; player.hidden = true; };

// Kontakt
const form = $('.formular');
if (form) {
  const a = new URLSearchParams(location.search).get('anliegen'); if (a && $(`option[value="${CSS.escape(a)}"]`, form)) form.anliegen.value = a;
  form.onsubmit = e => { e.preventDefault(); location.href = `mailto:kontakt@aufeinenespresso.de?subject=${encodeURIComponent(form.anliegen.selectedOptions[0].text)}&body=${encodeURIComponent(form.text.value + '\n\n' + form.name.value)}`; };
}
