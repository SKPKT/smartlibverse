export const categories = [
  ['alphabet-quest', 'Misi Pengembara Huruf'],
  ['number-quest', 'Dunia Nombor'],
  ['science-quest', 'Sains'],
  ['english-quest', 'English Quest'],
  ['earth-quest', 'Bumi Kita']
];

const game = '../../books/ali-abu-misi-mencari-merah/';
export const materials = [{
  category: 'alphabet-quest',
  title: 'Ali & Abu: Misi Mencari Merah',
  edition: 'A–E · V1.0.1',
  href: game,
  cover: game + 'assets/7477182194172c0deb3146fbc65ab17f39ec7418f36cceaece7670e98744ddbb.jpg',
  character: game + 'assets/0b9c264fab3b0e1fcc2a8edaac234fc46fef9d97ddec4f6f147b86712ac158ae.png'
}];

for (const [id, label] of categories) {
  const entries = materials.filter(entry => entry.category === id);
  if (!entries.length) continue;
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = label;
  section.append(heading);
  for (const entry of entries) {
    const link = document.createElement('a');
    link.className = 'material-card';
    link.href = entry.href;
    const art = document.createElement('span');
    art.className = 'material-art';
    const cover = document.createElement('img');
    cover.src = entry.cover;
    cover.alt = '';
    art.append(cover);
    if (entry.character) {
      const character = document.createElement('img');
      character.className = 'material-character';
      character.src = entry.character;
      character.alt = '';
      art.append(character);
    }
    const title = document.createElement('strong');
    title.textContent = entry.title;
    const edition = document.createElement('small');
    edition.textContent = entry.edition;
    link.append(art, title, edition);
    section.append(link);
  }
  document.querySelector('#materials').append(section);
}
