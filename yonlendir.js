// Afişteki kalıcı QR bu sayfayı açar. Güncel demo adresi <ad>.json dosyasındadır;
// demo sunucusu her başladığında o dosyayı kendisi günceller (kurulum.py → yonlendirme_guncelle).
// Sunucu yeniden başlıyorsa sayfa 2 dakika boyunca 5 sn'de bir kendisi yeniden dener.
(function () {
  const ad = document.currentScript.dataset.ad;
  const kutu = document.getElementById("durum"), mesaj = document.getElementById("mesaj"), ac = document.getElementById("ac");
  const yaz = (m, kapali) => { kutu.className = kapali ? "durum kapali" : "durum"; mesaj.textContent = m; };
  const getir = (url, ms) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    return fetch(url, { cache: "no-store", signal: c.signal }).finally(() => clearTimeout(t));
  };
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    for (let deneme = 0; deneme < 24; deneme++) {
      if (deneme) { yaz("Demo yeniden başlatılıyor; birazdan kendiliğinden açılacak…"); await bekle(5000); }
      let j;
      try { j = await (await getir(`${ad}.json?t=${Date.now()}`, 8000)).json(); } catch { continue; }
      if (!j.url) continue;
      const kok = j.url.replace(/\/+$/, ""), hedef = kok + "/" + location.search;
      ac.href = hedef;
      try {
        const r = await getir(kok + "/api/adres", 9000);
        if (!r.ok) throw new Error(String(r.status));
      } catch { ac.hidden = false; ac.textContent = "Yine de dene"; continue; }
      yaz("Bağlandı, açılıyor…");
      ac.hidden = false; ac.textContent = "Demoyu aç";
      location.replace(hedef);
      return;
    }
    yaz("Canlı demo şu anda kapalı. Stanttaki ekibe haber verebilirsiniz.", true);
  })();
})();
