const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxDCHFEBY1oU091i0utFisPilfTt3BCXyuVPjpcM91k7BngND6zB9wyNIio8AMbyuF_9A/exec"; 
const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/de6rrkf75/image/upload"; 
const CLOUDINARY_PRESET = "umkm_preset";

// Variabel Kredensial (Sesuai Konsepmu)
const API_KEY = "Renz_Faza";

// Element HTML
const productContainer = document.getElementById('product-container');
const registrationForm = document.getElementById('registration-form');
const modal = document.getElementById('registrationModal');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('edit-form');
const searchInput = document.getElementById('searchInput');
const sortPrice = document.getElementById('sortPrice');

// --- TAMBAHAN UNTUK MODAL REGISTRASI ---
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

if (openModalBtn && modal) {
    openModalBtn.addEventListener('click', () => {
        modal.showModal();
    });
}

if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
        modal.close();
    });
}

let allProducts = []; 
let currentCategory = "Semua";

// --- DYNAMIC SEO & ROUTING (BARU) ---
function updateSEO(title, desc, image) {
    document.title = title; // Langsung pakai title saja tanpa embel-embel
    document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
    if(image) document.querySelector('meta[property="og:image"]')?.setAttribute("content", image);
}

function handleRouting() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('p'); // Menggunakan parameter '?p=Nama_Produk'

    if (productId) {
        document.getElementById('katalog').style.display = 'none';
        document.getElementById('detailView').style.display = 'block';
        renderProductDetail(productId);
    } else {
        document.getElementById('katalog').style.display = 'block';
        document.getElementById('detailView').style.display = 'none';
        updateSEO("Pasar UMKM", "Temukan produk UMKM lokal terbaik.", "icon.png");
        if(allProducts.length > 0) filterAndRender();
    }
}

window.addEventListener('popstate', handleRouting);

document.getElementById('backBtn')?.addEventListener('click', () => {
    window.history.pushState({}, '', window.location.pathname);
    handleRouting();
});

// --- RENDER DETAIL PRODUK ---
function renderProductDetail(productName) {
    const product = allProducts.find(p => p.Nama_Produk === productName);
    const container = document.getElementById('detailContainer');
    
    if(!product) {
        container.innerHTML = `<h2>Produk tidak ditemukan!</h2>`;
        return;
    }

    updateSEO(product.Nama_Produk, `Beli ${product.Nama_Produk} dari ${product.Nama_Toko}.`, product.Link_Foto);

    const price = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.Harga);
    const waMessage = encodeURIComponent(`Halo, saya tertarik dengan produk ${product.Nama_Produk} dari toko ${product.Nama_Toko}.`);
    const waLink = `https://wa.me/${product.Nomor_WA}?text=${waMessage}`;

    container.innerHTML = `
        <div class="detail-card">
            <img src="${product.Link_Foto}" alt="${product.Nama_Produk}">
            <div class="detail-info">
                <span class="shop-name">🏪 ${product.Nama_Toko}</span>
                <h2>${product.Nama_Produk}</h2>
                <p class="category-badge">${product.Kategori}</p>
                <h3 class="price">${price}</h3>
                <a href="${waLink}" target="_blank" class="wa-link detail-wa">Beli via WhatsApp</a>
            </div>
        </div>
    `;
}

// --- LOGIKA UNTUK PREVIEW GAMBAR ---
const fotoInput = document.getElementById('fileFoto'); // Perbaikan ID agar sesuai dengan HTML
const imgPreview = document.getElementById('imgPreview');
const previewText = document.querySelector('#imagePreviewContainer span'); // Menangkap elemen teks

if (fotoInput && imgPreview) {
    fotoInput.addEventListener('change', function() {
        const file = this.files[0];
        
        if (file) {
            // Validasi Ukuran (Maksimal 2MB)
            const maxSize = 2 * 1024 * 1024; // 2MB dalam bytes
            if (file.size > maxSize) {
                showToast("Ukuran gambar terlalu besar! Maksimal 2MB.", true);
                this.value = ''; // Reset input file
                imgPreview.style.display = 'none';
                if (previewText) previewText.style.display = 'block';
                return; // Hentikan proses
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                imgPreview.src = e.target.result;
                imgPreview.style.display = 'block';
                if (previewText) previewText.style.display = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            imgPreview.src = '';
            imgPreview.style.display = 'none';
            if (previewText) previewText.style.display = 'block';
        }
    });
}

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW Reg failed', err));
    });
}

// Dark Mode Logic
const darkModeToggle = document.getElementById('darkModeToggle');
if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    darkModeToggle.innerText = '☀️';
}
darkModeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        darkModeToggle.innerText = '🌙';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        darkModeToggle.innerText = '☀️';
    }
});

// Toast Notification Function
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.style.backgroundColor = isError ? '#e74c3c' : 'var(--primary-dark)';
    
    // --- TAMBAHAN KODE UNTUK FIX BUG KETUTUPAN ---
    // Cek apakah ada modal yang sedang terbuka
    const openModal = document.querySelector('dialog[open]');
    if (openModal) {
        // Jika ada, pindahkan toast ke dalam modal tersebut
        openModal.appendChild(toast);
    } else {
        // Jika tidak ada modal terbuka, kembalikan toast ke body
        document.body.appendChild(toast);
    }
    // ---------------------------------------------

    toast.className = "toast show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
}

function showSkeletons() {
    productContainer.innerHTML = '';
    for(let i=0; i<6; i++){
        productContainer.innerHTML += `<div class="product-card skeleton skeleton-card"></div>`;
    }
}

// Fetch Products dengan fallback Offline
async function fetchProducts() {
    showSkeletons();
    try {
        const response = await fetch(SCRIPT_URL);
        allProducts = await response.json();
        if(allProducts.error) throw new Error(allProducts.error);
        localStorage.setItem('umkm_offline_data', JSON.stringify(allProducts));
        
        handleRouting(); // Eksekusi routing setelah data didapat
        filterAndRender();
    } catch (error) {
        // Fallback jika offline
        const offlineData = localStorage.getItem('umkm_offline_data');
        if (offlineData) {
            allProducts = JSON.parse(offlineData);
            showToast("Mode Offline: Menampilkan data terakhir.", true);
            filterAndRender();
        } else {
            productContainer.innerHTML = `<div class="empty-state"><h2>Koneksi Terputus</h2></div>`;
        }
        handleRouting();
    }
}

// Logic Filtering & Sorting
function filterAndRender() {
    const keyword = searchInput.value.toLowerCase();
    let filtered = allProducts.filter(p => {
        const matchSearch = p.Nama_Produk.toLowerCase().includes(keyword) || p.Nama_Toko.toLowerCase().includes(keyword);
        const matchCategory = currentCategory === "Semua" ? true : p.Kategori === currentCategory;
        return matchSearch && matchCategory;
    });

    // Fitur Pengurutan Harga
    const sortVal = sortPrice.value;
    if (sortVal === 'asc') {
        filtered.sort((a, b) => Number(a.Harga) - Number(b.Harga));
    } else if (sortVal === 'desc') {
        filtered.sort((a, b) => Number(b.Harga) - Number(a.Harga));
    } else {
        // Default behavior (reverse chronological)
        filtered = filtered.slice().reverse(); 
    }

    renderProducts(filtered);
}

document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.dataset.kat;
        filterAndRender();
    });
});

searchInput.addEventListener('input', filterAndRender);
sortPrice.addEventListener('change', filterAndRender);

function renderProducts(products) {
    productContainer.innerHTML = "";
    
    if (products.length === 0) {
    productContainer.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 40px; width: 100%; grid-column: 1 / -1;">
            <div style="font-size: 4rem; margin-bottom: 15px;">🔍</div>
            <h3 style="color: var(--dark); margin-bottom: 10px;">Oops, produk tidak ditemukan!</h3>
            <p style="color: #7f8c8d;">Coba gunakan kata kunci lain atau pilih kategori yang berbeda.</p>
        </div>`;
    return;
}

    products.forEach((product) => {
    const card = document.createElement('div');
    card.className = 'product-card';
    const price = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.Harga);
    
    // Siapkan pesan dan Link WA otomatis
    const waMessage = encodeURIComponent(`Halo, saya tertarik dengan produk ${product.Nama_Produk} dari toko ${product.Nama_Toko}.`);
    const waLink = `https://wa.me/${product.Nomor_WA}?text=${waMessage}`;

    card.innerHTML = `
            <div style="position:relative;">
                <div class="admin-actions">
                    <button class="btn-admin edit" data-nama="${product.Nama_Produk}" data-toko="${product.Nama_Toko}" data-harga="${product.Harga}">✏️ Edit</button>
                    <button class="btn-admin delete" data-nama="${product.Nama_Produk}">🗑️ Hapus</button>
                </div>
                <span style="position:absolute; top:10px; right:10px; background:var(--primary); color:white; padding:2px 10px; border-radius:10px; font-size:0.8rem; z-index:10;">${product.Kategori || 'Lainnya'}</span>
                <img src="${product.Link_Foto}" alt="Produk" class="card-image" loading="lazy">
            </div>
            <div class="card-body" style="cursor: pointer;" class="open-detail">
                <span class="shop-name">🏪 ${product.Nama_Toko}</span>
                <h3 class="prod-title">${product.Nama_Produk}</h3>
                <p class="price">${price}</p>
            </div>

            <div class="card-actions">
                <a href="${waLink}" target="_blank" class="wa-link">Beli</a>
                <button class="share-btn" data-title="${product.Nama_Produk}" data-text="Cek produk ini: ${product.Nama_Produk} di Pasar UMKM!">Share</button>
            </div>
        </div>
    `;

    // Event Listener WA Link & Track Click
    const waBtn = card.querySelector('.wa-link');
    waBtn.addEventListener('click', () => {
        fetch(SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({ 
                apiKey: API_KEY, 
                action: 'track_click', 
                productName: product.Nama_Produk 
            })
        }).catch(() => {}); 
    });

    // --- TAMBAHAN EVENT LISTENER UNTUK SHARE ---
    // --- TAMBAHAN EVENT LISTENER UNTUK SHARE (WEB SHARE API PRO) ---
    const shareBtn = card.querySelector('.share-btn');
    shareBtn.addEventListener('click', async () => {
        const title = shareBtn.getAttribute('data-title');
        const text = shareBtn.getAttribute('data-text');
        const url = window.location.href; // Atau gunakan '?p=Nama_Produk' agar spesifik

        const btnOriginalText = shareBtn.innerText;
        shareBtn.innerText = "Loading...";

        try {
            // Coba ambil gambar dari Cloudinary untuk dijadikan File
            const response = await fetch(product.Link_Foto);
            const blob = await response.blob();
            // Buat objek File
            const file = new File([blob], `${product.Nama_Produk}.jpg`, { type: blob.type });

            // Cek apakah browser mendukung share file
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: title,
                    text: text,
                    url: url
                });
            } else if (navigator.share) {
                // Fallback: Jika tidak bisa share file, share teks & link saja
                await navigator.share({ title, text, url });
            } else {
                showToast("Fitur Share tidak didukung di browser ini.", true);
            }
        } catch (err) {
            console.log('Gagal membagikan:', err);
            showToast("Berhasil disalin atau dibatalkan.", false);
        } finally {
            shareBtn.innerText = btnOriginalText;
        }
    });

    // Routing ke Halaman Detail jika card ditekan (selain tombol admin)
        card.querySelector('.card-body').addEventListener('click', () => {
            window.history.pushState({}, '', `?p=${encodeURIComponent(product.Nama_Produk)}`);
            handleRouting();
        });

        // Event Listener Hapus (Soft Delete) - UPDATE KEAMANAN
     // Hapus (Menggunakan PIN/Password Admin)
        card.querySelector('.btn-admin.delete').addEventListener('click', async (e) => {
            const namaProd = e.target.dataset.nama;
            const pass = prompt("Masukkan PIN Produk atau Password Admin untuk menghapus:");
            if (pass) {
                if(confirm(`Yakin ingin menyembunyikan ${namaProd}?`)) {
                    e.target.innerText = "Menghapus...";
                 try {
                     const res = await fetch(SCRIPT_URL, {
                        method: 'POST',
                        body: JSON.stringify({ apiKey: API_KEY, action: 'soft_delete', productName: namaProd, passwordInput: pass })
                    });
                     const data = await res.json();

                     if(data.error) {
                         showToast(data.error, true); // Tampilkan error jika password salah
                         e.target.innerText = "🗑️ Hapus";
                     } else {
                         showToast("Terhapus.");
                         fetchProducts(); } 
                 } catch(err) {
                     showToast("Terjadi kesalahan sistem.", true);
                     e.target.innerText = "🗑️ Hapus";
                 }
             }
         }
     });

        // Event Listener Edit - UPDATE KEAMANAN
     card.querySelector('.btn-admin.edit').addEventListener('click', (e) => {
            document.getElementById('editOldNamaProduk').value = e.target.dataset.nama;
            document.getElementById('editNamaToko').value = e.target.dataset.toko;
            document.getElementById('editNamaProduk').value = e.target.dataset.nama;
            document.getElementById('editHarga').value = e.target.dataset.harga;
            document.getElementById('editPassword').value = ''; 
            editModal.showModal();
        });

        productContainer.appendChild(card);
    });
}

// Logika Submit Edit Form
editForm.onsubmit = async (e) => {
e.preventDefault();
const btn = document.getElementById('submitEditBtn');
btn.innerText = "Menyimpan...";
btn.disabled = true;

try {
    const payload = {
        apiKey: API_KEY, action: 'edit',
        oldNamaProduk: document.getElementById('editOldNamaProduk').value,
        Nama_Toko: document.getElementById('editNamaToko').value,
        Nama_Produk: document.getElementById('editNamaProduk').value,
        Harga: document.getElementById('editHarga').value,
        passwordInput: document.getElementById('editPassword').value // Kirim PIN / Password Admin
    };

    const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json();

    if (data.error) {
        showToast(data.error, true); // Jika password salah dari GAS
    } else {
        showToast("Data berhasil diupdate!");
        editModal.close();
        fetchProducts(); 
    }
} catch(err) {
    showToast("Gagal update data.", true);
} finally {
    btn.innerText = "Simpan Perubahan";
    btn.disabled = false;
}
};

document.getElementById('closeEditModalBtn').onclick = () => editModal.close();

// Logika Pendaftaran Produk Baru (Update: Tambahkan API KEY)
registrationForm.onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    
    // Auto-Fix dan Validasi Nomor WA
    let waRaw = document.getElementById('nomorWA').value;
    if (waRaw.startsWith('0')) {
        waRaw = '62' + waRaw.substring(1);
    } else if (waRaw.startsWith('+62')) {
        waRaw = waRaw.substring(1);
    }

    if (waRaw.length < 10 || waRaw.length > 15) {
        showToast("Nomor WhatsApp tidak valid (terlalu pendek/panjang)!", true);
        return;
    }

    btn.innerText = "Mengupload Gambar...";
    btn.disabled = true;

    try {
        const fileInput = document.getElementById('fileFoto');
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('upload_preset', CLOUDINARY_PRESET);

        const cloudRes = await fetch(CLOUDINARY_URL, {
            method: 'POST',
            body: formData
        });
        const cloudData = await cloudRes.json();
        
        if(!cloudData.secure_url) throw new Error("Gagal upload gambar ke server");
        const imageUrl = cloudData.secure_url; // Ini akan mengambil link asli dari gambar yang diupload ke Cloudinary

        btn.innerText = "Menyimpan Data...";

        const payload = {
        apiKey: API_KEY, action: 'insert',
        Nama_Toko: document.getElementById('namaToko').value,
        Nama_Produk: document.getElementById('namaProduk').value,
        Kategori: document.getElementById('kategoriInput').value,
        Harga: document.getElementById('harga').value,
        Nomor_WA: waRaw, Link_Foto: imageUrl,
        pinProduk: document.getElementById('pinInput').value // Ambil PIN dari user
    };

        const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
        const resData = await res.json();
        
        if(resData.error) throw new Error(resData.error); // Cek jika backend menolak

        showToast("Produk Berhasil Didaftarkan!");
        registrationForm.reset();
        modal.close();
        fetchProducts();

    } catch (err) {
        showToast("Terjadi kesalahan: " + err.message, true);
    } finally {
        btn.innerText = "Daftarkan Produk Sekarang";
        btn.disabled = false;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    if (productContainer) fetchProducts();
});

// --- FITUR CETAK KATALOG PDF ---
document.getElementById('btnExportPDF')?.addEventListener('click', () => {
    if (allProducts.length === 0) {
        showToast("Data belum dimuat atau kosong!", true);
        return;
    }

    showToast("Sedang menyiapkan PDF...");

    // Inisialisasi jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Tambahkan Judul
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Pasar UMKM", 14, 20);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("Daftar produk pengusaha lokal.", 14, 28);

    // Siapkan Data untuk Tabel
    // Kita filter data sesuai kategori/pencarian yang sedang aktif jika mau, 
    // tapi di sini kita cetak semua (allProducts)
    const tableData = allProducts.map((p, index) => [
        index + 1,
        p.Nama_Toko,
        p.Nama_Produk,
        p.Kategori,
        `Rp ${Number(p.Harga).toLocaleString('id-ID')}`,
        p.Nomor_WA
    ]);

    // Bikin Tabel
    doc.autoTable({
        startY: 35,
        head: [['No', 'Toko', 'Produk', 'Kategori', 'Harga', 'Nomor WA']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [46, 204, 113] }, // Warna hijau sesuai var(--primary) CSS-mu
        styles: { fontSize: 9 }
    });

    // Simpan file
    doc.save('Katalog_Pasar_UMKM.pdf');
    showToast("PDF berhasil diunduh!");
});