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
      // Adres önce doğrudan depodan okunur (GitHub Pages yeni sürümü yayınlamakta gecikebilir), sonra API, en son Pages.
      const sahip = location.hostname.split(".")[0], depo = location.pathname.split("/").filter(Boolean)[0] || "gazi-demo";
      const kaynaklar = [
        () => getir(`https://raw.githubusercontent.com/${sahip}/${depo}/main/${ad}.json?t=${Date.now()}`, 7000).then((r) => (r.ok ? r.json() : Promise.reject())),
        () => getir(`https://api.github.com/repos/${sahip}/${depo}/contents/${ad}.json?ref=main`, 7000).then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((d) => JSON.parse(decodeURIComponent(escape(atob(d.content.replace(/\s/g, "")))))),
        () => getir(`${ad}.json?t=${Date.now()}`, 7000).then((r) => r.json()),
      ];
      const sonuclar = (await Promise.allSettled(kaynaklar.map((f) => f()))).filter((x) => x.status === "fulfilled" && x.value && x.value.url).map((x) => x.value);
      if (!sonuclar.length) continue;
      const j = sonuclar.sort((x, y) => String(y.guncelleme).localeCompare(String(x.guncelleme)))[0]; // en yeni adres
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
