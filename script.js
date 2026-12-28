document.addEventListener("DOMContentLoaded", () => {
  /* =========================================
     1. AMBIL NAMA TAMU DARI URL (?to=...)
     ========================================= */
  const urlParams = new URLSearchParams(window.location.search);
  const guestName = urlParams.get("to") || "Nama Tamu";
  const elGuest = document.getElementById("guestName");
  const rsvpNameInput = document.getElementById("rsvpName");

  if (elGuest) {
    elGuest.textContent = guestName;
  }
  if (rsvpNameInput && urlParams.get("to")) {
    rsvpNameInput.value = guestName;
  }

  /* =========================================
     2. KONTROL MUSIK LATAR
     ========================================= */
  const bgMusic = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicBtn");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  let isPlaying = false;

  function setMusicState(playing) {
    isPlaying = playing;
    if (musicBtn) {
      musicBtn.classList.toggle("playing", playing);
    }
    if (iconPlay && iconPause) {
      iconPlay.style.display = playing ? "none" : "block";
      iconPause.style.display = playing ? "block" : "none";
    }
  }

  function playMusic() {
    if (!bgMusic) return;
    bgMusic
      .play()
      .then(() => {
        setMusicState(true);
      })
      .catch(() => {
        // Jika browser memblokir autoplay, pengguna bisa klik tombol musik manual
        setMusicState(false);
      });
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    setMusicState(false);
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  /* =========================================
     3. TOMBOL BUKA UNDANGAN + FULL SCREEN + INTRO SINEMATIK
     ========================================= */
  const btnBuka = document.getElementById("btnBukaUndangan");
  const mainContent = document.getElementById("mainContent");
  const introOverlay = document.getElementById("introVideoOverlay");

  if (btnBuka) {
    btnBuka.addEventListener("click", () => {
      // Masuk mode Full Screen agar bar browser & tombol bawah hilang
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(() => {});
      } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
      }

      // Putar musik saat interaksi pertama
      playMusic();

      if (introOverlay) {
        // Tampilkan animasi pembuka (burung, kelopak, gunungan)
        introOverlay.classList.add("active");

        // Setelah 3.5 detik, fade-out overlay lalu buka undangan
        setTimeout(() => {
          introOverlay.classList.add("fade-out");
          document.body.classList.remove("locked");

          if (mainContent) {
            mainContent.scrollIntoView({ behavior: "smooth" });
          }
          setTimeout(checkReveal, 300);

          // Bersihkan class setelah transisi fade-out selesai (0.9s)
          setTimeout(() => {
            introOverlay.classList.remove("active", "fade-out");
          }, 950);
        }, 3500);
      } else {
        document.body.classList.remove("locked");
        if (mainContent) {
          mainContent.scrollIntoView({ behavior: "smooth" });
        }
        setTimeout(checkReveal, 350);
      }
    });
  }

  /* =========================================
     4. HITUNG MUNDUR (8 JANUARI 2027, 08:00 WIB)
     ========================================= */
  const targetDate = new Date("2027-01-08T08:00:00+07:00").getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    const elDays = document.getElementById("cd-days");
    const elHours = document.getElementById("cd-hours");
    const elMins = document.getElementById("cd-mins");
    const elSecs = document.getElementById("cd-secs");

    if (!elDays) return;

    if (diff <= 0) {
      elDays.textContent = "00";
      elHours.textContent = "00";
      elMins.textContent = "00";
      elSecs.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    elDays.textContent = String(days).padStart(2, "0");
    elHours.textContent = String(hours).padStart(2, "0");
    elMins.textContent = String(mins).padStart(2, "0");
    elSecs.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =========================================
     5. SALIN NOMOR REKENING
     ========================================= */
  const btnSalin = document.getElementById("btnSalinRek");
  const noRekEl = document.getElementById("noRek");

  if (btnSalin && noRekEl) {
    btnSalin.addEventListener("click", () => {
      const textToCopy = noRekEl.textContent.trim();
      navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = btnSalin.textContent;
        btnSalin.textContent = "Tersalin!";
        setTimeout(() => {
          btnSalin.textContent = originalText;
        }, 2000);
      });
    });
  }

  /* =========================================
     6. FORM RSVP & UCAPAN (SEMENTARA DI LOCAL)
     ========================================= */
  const rsvpForm = document.getElementById("rsvpForm");
  const ucapanList = document.getElementById("ucapanList");

  if (rsvpForm && ucapanList) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("rsvpName").value.trim();
      const msg = document.getElementById("rsvpMsg").value.trim();
      const statusEl = document.querySelector('input[name="status"]:checked');
      const status = statusEl ? statusEl.value : "Hadir";

      if (!name) return;

      const item = document.createElement("div");
      item.className = "ucapan-item";
      item.innerHTML = `
        <strong>${escapeHtml(name)} <span class="ucapan-badge">${escapeHtml(status)}</span></strong>
        <p>${escapeHtml(msg || "Selamat menempuh hidup baru!")}</p>
      `;

      ucapanList.prepend(item);
      document.getElementById("rsvpMsg").value = "";
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* =========================================
     7. ANIMASI REVEAL SAAT DI-SCROLL
     ========================================= */
  const revealElements = document.querySelectorAll(".reveal");

  function checkReveal() {
    const windowHeight = window.innerHeight;
    revealElements.forEach((el) => {
      const elementTop = el.getBoundingClientRect().top;
      if (elementTop < windowHeight - 60) {
        el.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", checkReveal);
  checkReveal();
});
