import {assetUrl, isLocalReview} from './model.mjs';
import {visitedPages, legacyKomposProgress} from './progress.mjs';

const base = new URL('../', import.meta.url);
const grid = document.querySelector('#catalog');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
let storage;
try { storage = localStorage; } catch { storage = {getItem: () => null}; }

const legacyBooks = [
  {id:'roket', title:'ROKET: Keajaiban Ciptaan Allah di Angkasa', category:'Sains', pages:5,
    cover:'../../books/roket-keajaiban/art/cover-hero.webp', href:'../../books/roket-keajaiban/index.html'},
  {id:'kompos', title:'KOMPOS: Misi Sisa Menjadi Baja', category:'Kelestarian', pages:5,
    author:'Syahida Suffian', publisher:'Pusat Sumber SKPK Taiping',
    cover:'../../books/kompos/assets/illustrations/kulit-cerita.webp', href:'../../books/kompos/index.html'}
];
const shelf = [...new Map([...legacyBooks, ...window.SMARTLIB_CATALOG].map(book => [book.id, book])).values()];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function readCount(book) {
  if (book.id === 'kompos') return legacyKomposProgress(storage);
  if (book.id === 'roket') {
    try {
      const saved = JSON.parse(storage.getItem('smartlibverse_roket_read_v1'));
      if (saved?.completed) return book.pages;
      const seen = Array.isArray(saved?.visited) ? saved.visited : [];
      return new Set(seen.filter(i => Number.isInteger(i) && i >= 0 && i < book.pages)).size;
    } catch { return 0; }
  }
  return visitedPages(storage, book.id, book.pages).length;
}
function renderCard(book) {
  const card = element('article', '', 'book-card');
  card.dataset.book = book.id;
  const draft = !book.href && book.status !== 'published';
  if (draft && !isLocalReview(new URL(location.href))) {
    card.append(element('h2', book.title), element('p', book.reviewReason || 'Menunggu semakan'));
    return card;
  }
  const href = book.href || ('reader.html?book=' + encodeURIComponent(book.id) + (draft ? '&review=1' : ''));
  const cover = element('a', '', 'cover-link');
  cover.href = href;
  cover.setAttribute('aria-label', 'Baca ' + book.title);
  const img = element('img', '', 'book-cover');
  img.loading = 'lazy';
  img.alt = 'Kulit buku ' + book.title;
  img.addEventListener('error', () => cover.replaceChildren(element('span', 'Kulit buku belum tersedia.')), {once:true});
  img.src = book.href ? book.cover : assetUrl(book.id, book.cover, base);
  cover.append(img);
  card.append(cover, element('h2', book.title), element('p', book.category + ' · ' + book.pages + ' halaman'));
  if (book.series && book.series !== book.category) card.append(element('small', book.series));
  if (book.author) card.append(element('small', 'Penulis: ' + book.author));
  if (book.publisher) card.append(element('small', 'Penerbit: ' + book.publisher));
  card.append(element('p', readCount(book) + '/' + book.pages + ' halaman', 'book-progress'));
  const read = element('a', draft ? 'Pratonton draf tempatan' : 'Baca Buku', 'read-link');
  read.href = href;
  card.append(read);
  return card;
}
function render() {
  const query = search.value.trim().toLocaleLowerCase('ms');
  const shown = shelf.filter(book => (!category.value || category.value === book.category)
    && [book.title, book.author, book.series].join(' ').toLocaleLowerCase('ms').includes(query));
  grid.replaceChildren(...shown.map(renderCard));
  if (!shown.length) grid.append(element('p', 'Tiada buku sepadan.', 'empty-state'));
  document.querySelector('#catalog-status').textContent = shown.length + ' buku';
}
for (const [input, key] of [[search, 'q'], [category, 'kategori']]) {
  input.value = new URL(location.href).searchParams.get(key) || '';
  input.addEventListener(input === search ? 'input' : 'change', () => {
    const url = new URL(location.href);
    if (input.value) url.searchParams.set(key, input.value);
    else url.searchParams.delete(key);
    history.replaceState(null, '', url);
    render();
  });
}
document.querySelector('form').addEventListener('submit', e => e.preventDefault());
window.addEventListener('pageshow', render);
render();
try {
  const finishedHere = sessionStorage.getItem('smartlibverse_shelf_finished') === '1';
  sessionStorage.removeItem('smartlibverse_shelf_finished');
  if (finishedHere && new URL(location.href).searchParams.get('selesai') === '1') {
    const notice = element('p', 'Bacaan selesai. Kemajuan telah disimpan pada pelayar ini.');
    notice.setAttribute('role', 'status');
    grid.before(notice);
  }
} catch { /* Browsing the bookshelf works without session storage. */ }
