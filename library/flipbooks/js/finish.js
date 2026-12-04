// Each reader owns its progress format. This action only coordinates the finish and return.
window.bindBookFinish = function (button, remaining, persist, catalog) {
  const destination = new URL(catalog, location.href);
  if (document.referrer) {
    const from = new URL(document.referrer);
    if (from.origin === destination.origin && from.pathname.replace(/index\.html$/, '') === destination.pathname.replace(/index\.html$/, '')) {
      for (const key of ['q', 'kategori']) {
        if (from.searchParams.has(key)) destination.searchParams.set(key, from.searchParams.get(key));
      }
    }
  }
  // Keep a filtered shelf when using the ordinary back link as well.
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.href === new URL(catalog, location.href).href) link.href = destination.href;
  }
  button.addEventListener('click', async () => {
    const status = document.getElementById('finish-status');
    const left = remaining();
    if (left) {
      status.textContent = 'Baki ' + left + ' halaman untuk menamatkan bacaan.';
      return;
    }
    try {
      persist();
    } catch {
      status.textContent = 'Bacaan selesai dalam sesi ini. Kemajuan tidak dapat disimpan. ';
      const link = document.createElement('a');
      link.href = destination.href;
      link.textContent = 'Kembali ke rak buku';
      status.append(link);
      return;
    }
    if (document.fullscreenElement) {
      try { await document.exitFullscreen(); } catch { /* Navigation also leaves fullscreen. */ }
    }
    destination.searchParams.set('selesai', '1');
    try { sessionStorage.setItem('smartlibverse_shelf_finished', '1'); } catch {}
    location.assign(destination.href);
  });
};
