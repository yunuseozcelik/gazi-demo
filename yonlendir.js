// Afişteki kalıcı QR bu sayfayı açar. Güncel demo adresi <ad>.json dosyasındadır;
// demo sunucusu her başladığında o dosyayı kendisi günceller (kurulum.py → yonlendirme_guncelle).
(function () {
  const ad = document.currentScript.dataset.ad;
  const kutu = document.getElementById("durum"), mesaj = document.getElementById("mesaj"), ac = document.getElementById("ac");
  const kapali = (m) => { kutu.className = "durum kapali"; mesaj.textContent = m; };
  const getir = (url, ms) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    return fetch(url, { cache: "no-store", signal: c.signal }).finally(() => clearTimeout(t));
  };
  (async () => {
    let j;
    try { j = await (await getir(`${ad}.json?t=${Date.now()}`, 8000)).json(); }
    catch { return kapali("Adres bilgisi alınamadı. İnternet bağlantınızı kontrol edip sayfayı yenileyin."); }
    if (!j.url) return kapali("Canlı demo şu anda kapalı. Stanttaki ekibe haber verebilirsiniz.");
    const kok = j.url.replace(/\/+$/, ""), hedef = kok + "/" + location.search;
    ac.href = hedef;
    try {
      const r = await getir(kok + "/api/adres", 9000);
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      ac.hidden = false; ac.textContent = "Yine de dene";
      return kapali("Canlı demo şu anda kapalı ya da yeniden başlatılıyor. Bir dakika sonra tekrar deneyin.");
    }
    mesaj.textContent = "Bağlandı, açılıyor…";
    ac.hidden = false;
    location.replace(hedef);
  })();
})();
