document.documentElement.classList.add("js"); /* animasi hanya aktif jika script.js termuat */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/* ===== BINTANG ===== */
const starsContainer = document.getElementById("stars");

for (let i = 0; i < 70; i++) {
  const star = document.createElement("span");
  star.className = "star";
  const size = Math.floor(Math.random() * 3) + 2;
  star.style.width = `${size}px`;
  star.style.height = `${size}px`;
  star.style.left = `${Math.random() * 100}%`;
  star.style.top = `${Math.random() * 100}%`;
  star.style.animationDelay = `${Math.random() * 4}s`;
  star.style.animationDuration = `${2 + Math.random() * 4}s`;
  starsContainer.appendChild(star);
}

/* ===== NAVBAR ===== */
const navbar = document.getElementById("navbar");
const onNavScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 24);
onNavScroll();
window.addEventListener("scroll", onNavScroll, { passive: true });

/* ===== REVEAL SAAT SCROLL ===== */
document.querySelectorAll(".reveal, .mask .line").forEach((el) => {
  const delay = el.style.getPropertyValue("--d");
  if (delay) el.style.transitionDelay = delay;
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll(".reveal, .mask").forEach((el) => io.observe(el));

/* ===== GALAKSI: TILT 3D + PARALLAX ===== */
const hero = document.getElementById("beranda");
const tilt = document.getElementById("galaxy-tilt");
const parallax = document.getElementById("galaxy-parallax");

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;

hero.addEventListener("mousemove", (e) => {
  const r = hero.getBoundingClientRect();
  targetX = (e.clientX - r.left) / r.width - 0.5;
  targetY = (e.clientY - r.top) / r.height - 0.5;
});

hero.addEventListener("mouseleave", () => {
  targetX = 0;
  targetY = 0;
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function animate() {
  if (!reduceMotion) {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    const rotateY = currentX * 9;
    const rotateX = -currentY * 7;
    tilt.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    const offset = Math.min(window.scrollY * 0.1, 90);
    parallax.style.transform = `translateY(${-offset}px)`;
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

/* ===== MODAL GALERI / VIDEO ===== */
const overlays = document.querySelectorAll(".gallery-overlay");

function openModal(overlay) {
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.documentElement.style.overflow = "hidden";
  const video = overlay.querySelector("video");
  if (video) {
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }
}

function closeModal(overlay) {
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.documentElement.style.overflow = "";
  const video = overlay.querySelector("video");
  if (video) video.pause();
}

document.querySelectorAll("[data-modal]").forEach((trigger) => {
  const open = () => openModal(document.getElementById(trigger.dataset.modal));
  trigger.addEventListener("click", open);
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });
});

overlays.forEach((overlay) => {
  overlay.querySelector(".gallery-close").addEventListener("click", () => closeModal(overlay));
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal(overlay);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    overlays.forEach((o) => {
      if (o.classList.contains("open")) closeModal(o);
    });
  }
});

/* ===== FORM LES → WhatsApp ===== */
const lesForm = document.getElementById("les-form");
if (lesForm) {
  /* Nomor WhatsApp: hanya angka */
  const waInput = lesForm.whatsapp;
  if (waInput) {
    waInput.addEventListener("input", () => {
      waInput.value = waInput.value.replace(/\D/g, "");
    });
  }

  lesForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = lesForm.nama.value.trim();
    const wa = lesForm.whatsapp.value.trim();
    const level = lesForm.level.value;
    const hari = lesForm.hari.value;
    const jam = lesForm.jam.value.trim() || "-";
    const pesan = lesForm.pesan.value.trim();
    const instrumen = [...lesForm.querySelectorAll('input[name="instrumen"]:checked')]
      .map((c) => c.value)
      .join(", ") || "-";

    const text =
      `Halo Ryanezer, saya ingin daftar les musik.%0A%0A` +
      `*Nama:* ${nama}%0A` +
      `*WhatsApp:* ${wa}%0A` +
      `*Instrumen:* ${instrumen}%0A` +
      `*Level:* ${level}%0A` +
      `*Hari:* ${hari}%0A` +
      `*Jam latihan:* ${jam}%0A` +
      (pesan ? `*Pesan:* ${pesan}` : "");

    window.open(`https://wa.me/6282113393529?text=${text}`, "_blank");
  });
}

/* ===== CRUD DATA SISWA (localStorage) ===== */
const CRUD_KEY = "ryanezer_siswa_les";

function getSiswa() {
  try {
    return JSON.parse(localStorage.getItem(CRUD_KEY)) || [];
  } catch {
    return [];
  }
}

function saveSiswa(list) {
  localStorage.setItem(CRUD_KEY, JSON.stringify(list));
}

function renderSiswa() {
  const tbody = document.getElementById("crud-tbody");
  const note = document.getElementById("crud-empty-note");
  if (!tbody) return;

  const list = getSiswa();
  tbody.innerHTML = "";

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="crud-empty">Belum ada data siswa.</td></tr>`;
    if (note) note.hidden = false;
    return;
  }

  if (note) note.hidden = true;

  list.forEach((s, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td align="center">${i + 1}</td>
      <td>${escapeHtml(s.nama)}</td>
      <td>${escapeHtml(s.whatsapp)}</td>
      <td>${escapeHtml(s.instrumen)}</td>
      <td>${escapeHtml(s.level)}</td>
      <td>${escapeHtml(s.hari)}</td>
      <td>${escapeHtml(s.jam || "—")}</td>
      <td>
        <div class="crud-actions">
          <button type="button" class="btn-edit" data-id="${s.id}">Edit</button>
          <button type="button" class="btn-delete" data-id="${s.id}">Hapus</button>
        </div>
      </td>`;
    tbody.appendChild(tr);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resetCrudForm() {
  const form = document.getElementById("crud-form");
  if (!form) return;
  form.reset();
  document.getElementById("crud-id").value = "";
  document.getElementById("crud-form-title").textContent = "Tambah Siswa Baru";
  document.getElementById("crud-form-desc").textContent = "Isi data siswa, lalu klik Simpan.";
  document.getElementById("crud-submit").textContent = "Simpan data";
  document.getElementById("crud-cancel").hidden = true;
}

function fillCrudForm(siswa) {
  document.getElementById("crud-id").value = siswa.id;
  document.getElementById("crud-nama").value = siswa.nama;
  document.getElementById("crud-whatsapp").value = siswa.whatsapp;
  document.getElementById("crud-instrumen").value = siswa.instrumen;
  document.getElementById("crud-level").value = siswa.level;
  document.getElementById("crud-hari").value = siswa.hari;
  document.getElementById("crud-jam").value = siswa.jam || "";
  document.getElementById("crud-form-title").textContent = "Edit Data Siswa";
  document.getElementById("crud-form-desc").textContent = "Ubah data, lalu klik Update.";
  document.getElementById("crud-submit").textContent = "Update data";
  document.getElementById("crud-cancel").hidden = false;
  document.getElementById("siswa").scrollIntoView({ behavior: "smooth", block: "start" });
}

const crudForm = document.getElementById("crud-form");
if (crudForm) {
  const waCrud = document.getElementById("crud-whatsapp");
  if (waCrud) {
    waCrud.addEventListener("input", () => {
      waCrud.value = waCrud.value.replace(/\D/g, "");
    });
  }

  crudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("crud-id").value;
    const data = {
      id: id || String(Date.now()),
      nama: document.getElementById("crud-nama").value.trim(),
      whatsapp: document.getElementById("crud-whatsapp").value.trim(),
      instrumen: document.getElementById("crud-instrumen").value,
      level: document.getElementById("crud-level").value,
      hari: document.getElementById("crud-hari").value,
      jam: document.getElementById("crud-jam").value.trim(),
    };

    if (!data.nama || !data.whatsapp) return;

    let list = getSiswa();
    if (id) {
      /* UPDATE */
      list = list.map((s) => (s.id === id ? data : s));
    } else {
      /* CREATE */
      list.push(data);
    }
    saveSiswa(list);
    renderSiswa();
    resetCrudForm();
  });

  document.getElementById("crud-cancel").addEventListener("click", resetCrudForm);

  document.getElementById("crud-tbody").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;
    if (!id) return;

    if (btn.classList.contains("btn-edit")) {
      /* READ satu record → isi form untuk UPDATE */
      const siswa = getSiswa().find((s) => s.id === id);
      if (siswa) fillCrudForm(siswa);
    }

    if (btn.classList.contains("btn-delete")) {
      /* DELETE */
      if (!confirm("Hapus data siswa ini?")) return;
      saveSiswa(getSiswa().filter((s) => s.id !== id));
      renderSiswa();
      if (document.getElementById("crud-id").value === id) resetCrudForm();
    }
  });

  renderSiswa(); /* READ awal */
}