// Mendefinisikan URL API tempat data resep disimpan dalam format JSON.
const API_URL = 'https://gist.githubusercontent.com/taufikr23/b9a88446e4b661d480bcc83f2c2d60cd/raw/62d5d98df65f535c00427760d643cf41ea4d23ea/resep-berbagainegara-taufik';

// Mendeklarasikan variabel 'recipes' sebagai array kosong untuk menyimpan semua data resep setelah diambil dari API.
let recipes = [];

// Menambahkan event listener yang akan dijalankan setelah seluruh konten HTML (DOM) selesai dimuat.
document.addEventListener('DOMContentLoaded', () => {
    // Memeriksa apakah elemen dengan ID 'recipe-list' ada di halaman. Ini menandakan kita berada di halaman utama.
 if (document.getElementById('recipe-list')) {
        // Jika ada, panggil fungsi untuk mengambil data dari API.
  fetchData().then(data => {
            // Setelah data berhasil diambil, simpan ke variabel global 'recipes'.
   recipes = data;
            // Panggil fungsi untuk menampilkan 4 resep pertama di daftar.
   renderList(data.slice(0, 4));
            // Panggil fungsi untuk mengaktifkan fungsionalitas pencarian.
   setupSearch();
            // Panggil fungsi untuk membuat tombol-tombol filter berdasarkan negara.
   renderCountryButtons(recipes);
  });
 }

    // Memeriksa apakah elemen dengan ID 'recipe-detail' ada di halaman. Ini menandakan kita berada di halaman detail.
 if (document.getElementById('recipe-detail')) {
        // Jika ada, panggil fungsi untuk menampilkan detail resep yang telah dipilih.
  renderDetail();
 }
});

// Fungsi asynchronous untuk mengambil data dari API.
async function fetchData() {
    // Menggunakan blok try...catch untuk menangani potensi error saat pengambilan data.
 try {
        // Mengirim permintaan (request) ke API_URL dan menunggu responsnya.
  const res = await fetch(API_URL);
        // Jika respons tidak berhasil (misalnya status 404 atau 500), lemparkan sebuah error.
  if (!res.ok) throw new Error('Gagal memuat data dari API');
        // Mengubah respons menjadi format JSON dan mengembalikannya.
  return await res.json();
 } catch (error) {
        // Jika terjadi error, tampilkan pesan error di console.
  console.error('Error saat mengambil data:', error);
        // Kembalikan array kosong sebagai nilai default jika terjadi kegagalan.
  return [];
 }
}

// Fungsi untuk menampilkan daftar resep ke dalam DOM.
function renderList(data) {
    // Memilih elemen kontainer tempat daftar resep akan ditampilkan.
 const listContainer = document.getElementById('recipe-list');

    // Menghapus semua konten yang ada di dalam kontainer sebelum menambahkan yang baru.
 while (listContainer.firstChild) {
  listContainer.removeChild(listContainer.firstChild);
 }

    // Memeriksa apakah data yang akan ditampilkan kosong (misalnya, hasil pencarian tidak ada).
 if (data.length === 0) {
        // Jika kosong, buat elemen paragraf untuk pesan 'tidak ditemukan'.
  const notFound = document.createElement('p');
  notFound.className = 'not-found';
  notFound.textContent = 'Resep tidak ditemukan.';
        // Tambahkan pesan tersebut ke dalam kontainer.
  listContainer.appendChild(notFound);
        // Hentikan eksekusi fungsi.
  return;
 }

    // Melakukan iterasi (loop) untuk setiap resep dalam data yang diberikan.
 data.forEach(recipe => {
        // Membuat elemen div untuk kartu resep.
  const card = document.createElement('div');
  card.className = 'card';

        // Membuat elemen gambar.
  const img = document.createElement('img');
  img.src = recipe.gambar;
  img.alt = recipe.nama;

        // Membuat elemen div untuk informasi teks (judul dan negara).
  const info = document.createElement('div');
  info.className = 'info';

        // Membuat elemen h3 untuk judul resep.
  const title = document.createElement('h3');
  title.textContent = recipe.nama;

        // Membuat elemen paragraf untuk negara asal.
  const country = document.createElement('p');
  country.textContent = recipe.negara_asal || 'Negara tidak diketahui';

        // Memasukkan judul dan negara ke dalam div info.
  info.append(title, country);
        // Memasukkan gambar dan div info ke dalam kartu resep.
  card.append(img, info);

        // Menambahkan event listener 'click' pada setiap kartu resep.
  card.addEventListener('click', () => {
            // Saat diklik, simpan data resep yang dipilih ke localStorage sebagai string JSON.
   localStorage.setItem('selectedRecipe', JSON.stringify(recipe));
            // Arahkan pengguna ke halaman detail resep.
   window.location.href = 'detail-country.html';
  });

        // Menambahkan kartu resep yang sudah jadi ke dalam kontainer utama.
  listContainer.appendChild(card);
 });
}

// Fungsi untuk mengatur fungsionalitas kotak pencarian.
function setupSearch() {
    // Memilih elemen input pencarian.
 const input = document.getElementById('search-input');
    // Jika elemen input tidak ditemukan, hentikan fungsi.
 if (!input) return;

    // Menambahkan event listener 'input' yang akan berjalan setiap kali pengguna mengetik.
 input.addEventListener('input', () => {
        // Mengambil nilai input, mengubahnya ke huruf kecil, dan menghapus spasi di awal/akhir.
  const keyword = input.value.toLowerCase().trim();
  
        // Menghapus kelas 'active' dari semua tombol filter negara untuk menandakan filter negara tidak aktif.
  document.querySelectorAll('#country-buttons-container button').forEach(btn => btn.classList.remove('active'));

        // Jika ada kata kunci yang dicari.
  if (keyword) {
            // Filter array resep global berdasarkan kata kunci.
   const filtered = recipes.filter(r =>
                // Kondisi filter: nama resep ATAU negara asal mengandung kata kunci.
    r.nama.toLowerCase().includes(keyword) ||
    (r.negara_asal && r.negara_asal.toLowerCase().includes(keyword))
   );
            // Tampilkan hasil resep yang sudah difilter.
   renderList(filtered);
  } else {
            // Jika kotak pencarian kosong, tampilkan kembali 4 resep awal.
   renderList(recipes.slice(0, 4));
            // Aktifkan kembali tombol reset/tampilan awal.
   const resetButton = document.querySelector('#country-buttons-container button');
   if(resetButton) resetButton.classList.add('active');
  }
 });
}

// Fungsi untuk membuat tombol-tombol filter negara secara dinamis.
// Fungsi untuk membuat tombol-tombol filter negara secara dinamis.
function renderCountryButtons(allRecipes) {
    // Memilih kontainer untuk tombol-tombol filter.
    const container = document.getElementById('country-buttons-container');
    // Jika kontainer tidak ditemukan, hentikan fungsi.
    if (!container) return;

    // Membuat array berisi nama-nama negara yang unik dari semua resep, lalu diurutkan.
    const countries = [...new Set(allRecipes.map(r => r.negara_asal).filter(Boolean))].sort();

    // Mengosongkan kontainer dari tombol-tombol yang mungkin ada sebelumnya.
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    // Membuat tombol "Tampilkan Awal" atau reset filter.
    const resetButton = document.createElement('button');
    resetButton.textContent = 'Tampilkan Awal';
    resetButton.className = 'country-btn active'; // Diberi kelas 'active' secara default.
    resetButton.addEventListener('click', (event) => {
        // Saat diklik, tampilkan kembali 4 resep pertama.
        renderList(allRecipes.slice(0, 4));
        // Kosongkan kotak pencarian.
        document.getElementById('search-input').value = '';
        // Hapus kelas 'active' dari semua tombol.
        document.querySelectorAll('.country-btn.active').forEach(b => b.classList.remove('active'));
        // Tambahkan kelas 'active' ke tombol yang baru saja diklik.
        event.target.classList.add('active');
    });
    // Tambahkan tombol reset ke kontainer.
    container.appendChild(resetButton);

    // Membuat tombol untuk 25 negara pertama.
    countries.slice(0, 25).forEach(country => {
        const button = document.createElement('button');
        button.textContent = country;
        button.className = 'country-btn';
        button.addEventListener('click', (event) => {
            // Filter resep berdasarkan negara yang tombolnya diklik.
            const filteredRecipes = allRecipes.filter(recipe => recipe.negara_asal === country);
            // Tampilkan hasil filter.
            renderList(filteredRecipes);
            // Kosongkan kotak pencarian.
            document.getElementById('search-input').value = '';
            // Atur ulang status 'active' pada tombol.
            document.querySelectorAll('.country-btn.active').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');
        });
        // Tambahkan tombol negara ke kontainer.
        container.appendChild(button);
    });

    // Jika jumlah negara lebih dari 25, buat dropdown untuk sisanya.
    if (countries.length > 25) {
        // Buat div pembungkus untuk dropdown.
        const dropdownWrapper = document.createElement('div');
        dropdownWrapper.className = 'custom-dropdown-wrapper';

        // Buat tombol utama untuk membuka/menutup dropdown.
        const dropdownButton = document.createElement('button');
        dropdownButton.className = 'country-btn dropdown-toggle';
        
        // --- PERBAIKAN DIMULAI DI SINI ---
        // Buat elemen span untuk panah dropdown.
        const arrowSpan = document.createElement('span');
        arrowSpan.className = 'arrow';
        arrowSpan.textContent = '▼';

        // Atur teks untuk tombol dropdown.
        dropdownButton.textContent = `Pilih dari ${countries.length - 25} negara lain... `;

        // Tambahkan panah ke dalam tombol.
        dropdownButton.appendChild(arrowSpan);
        // --- PERBAIKAN SELESAI ---

        // Buat panel yang akan berisi opsi-opsi dropdown (awalnya tersembunyi).
        const dropdownPanel = document.createElement('div');
        dropdownPanel.className = 'custom-dropdown-panel';

        // Membuat tombol untuk setiap negara sisanya (setelah 25 pertama).
        countries.slice(25).forEach(country => {
            const optionButton = document.createElement('button');
            optionButton.className = 'dropdown-option';
            optionButton.textContent = country;
            optionButton.addEventListener('click', () => {
                // Saat opsi diklik, filter resep berdasarkan negara tersebut.
                const filteredRecipes = allRecipes.filter(r => r.negara_asal === country);
                renderList(filteredRecipes);
                // Reset status 'active' tombol lainnya.
                document.querySelectorAll('.country-btn.active').forEach(b => b.classList.remove('active'));
                // Kosongkan pencarian.
                document.getElementById('search-input').value = '';
                // Tutup panel dropdown.
                dropdownPanel.classList.remove('show');
            });
            // Masukkan tombol opsi ke dalam panel dropdown.
            dropdownPanel.appendChild(optionButton);
        });

        // Menambahkan event listener ke tombol utama dropdown.
        dropdownButton.addEventListener('click', (event) => {
            // Mencegah event 'click' ini menyebar ke window, yang akan langsung menutup dropdown.
            event.stopPropagation();
            // Menampilkan atau menyembunyikan panel dropdown dengan mengubah kelas 'show'.
            dropdownPanel.classList.toggle('show');
        });

        // Merakit elemen dropdown: masukkan tombol dan panel ke dalam wrapper.
        dropdownWrapper.appendChild(dropdownButton);
        dropdownWrapper.appendChild(dropdownPanel);
        // Masukkan wrapper dropdown ke kontainer utama.
        container.appendChild(dropdownWrapper);
    }
}
// Menambahkan event listener 'click' pada seluruh jendela (window).
window.addEventListener('click', function(event) {
    // Cari semua panel dropdown yang sedang terbuka (memiliki kelas 'show').
 const openDropdowns = document.querySelectorAll('.custom-dropdown-panel.show');
    // Iterasi setiap dropdown yang terbuka.
 openDropdowns.forEach(openDropdown => {
        // Periksa apakah klik terjadi di luar elemen pembungkus dropdown tersebut.
  if (!openDropdown.parentElement.contains(event.target)) {
            // Jika ya, tutup dropdown dengan menghapus kelas 'show'.
   openDropdown.classList.remove('show');
  }
 });
});

// Fungsi untuk menampilkan halaman detail resep.
function renderDetail() {
    // Memilih kontainer untuk detail resep.
 const detailContainer = document.getElementById('recipe-detail');
    // Mengambil data resep yang disimpan di localStorage pada halaman sebelumnya.
 const selected = localStorage.getItem('selectedRecipe');

    // Mengosongkan kontainer detail dari konten sebelumnya.
 while (detailContainer.firstChild) {
  detailContainer.removeChild(detailContainer.firstChild);
 }

    // Jika tidak ada resep yang dipilih (data di localStorage kosong).
 if (!selected) {
        // Buat pesan error.
  const notFoundMessage = document.createElement('p');
  notFoundMessage.textContent = 'Resep tidak ditemukan atau belum dipilih.';
        // Tampilkan pesan error.
  detailContainer.appendChild(notFoundMessage);
        // Hentikan fungsi.
  return;
 }

    // Mengubah string JSON dari localStorage kembali menjadi objek JavaScript.
 const recipe = JSON.parse(selected);

    // Membuat elemen h1 untuk judul utama resep.
 const title = document.createElement('h1');
 title.className = 'recipe-title-main';
 title.textContent = recipe.nama;

    // Membuat kontainer untuk layout 2 kolom (gambar di kiri, teks di kanan).
 const layoutContainer = document.createElement('div');
 layoutContainer.className = 'pro-layout-2col';

    // Membuat kolom kiri untuk gambar.
 const leftColumn = document.createElement('div');
 leftColumn.className = 'pro-column-left';
 const image = document.createElement('img');
 image.src = recipe.gambar;
 image.alt = recipe.nama;
 leftColumn.append(image);

    // Membuat kolom kanan untuk semua informasi teks.
 const rightColumn = document.createElement('div');
 rightColumn.className = 'pro-column-right';
 
    // Membuat paragraf untuk informasi negara asal.
 const originInfo = document.createElement('p');
 originInfo.style.marginBottom = '30px';
 originInfo.style.color = '#555';
 const strongTag = document.createElement('strong');
 strongTag.textContent = 'Asal Negara: ';
 originInfo.appendChild(strongTag);
 originInfo.append(recipe.negara_asal); 

    // Membuat judul "Bahan-Bahan" dengan ikon.
 const ingredientsTitle = document.createElement('h3');
 const ingredientsIcon = document.createElement('span');
 ingredientsIcon.className = 'material-symbols-outlined';
 ingredientsIcon.textContent = 'science';
 ingredientsTitle.appendChild(ingredientsIcon);
 ingredientsTitle.append(' Bahan-Bahan');

    // Membuat daftar (ul) untuk bahan-bahan.
 const ingredientsList = document.createElement('ul');
 recipe.bahan.forEach(ingredientText => {
  const li = document.createElement('li');
  li.textContent = ingredientText;
  ingredientsList.appendChild(li);
 });

    // Membuat judul "Cara Memasak" dengan ikon.
 const instructionsTitle = document.createElement('h3');
 const instructionsIcon = document.createElement('span');
 instructionsIcon.className = 'material-symbols-outlined';
 instructionsIcon.textContent = 'soup_kitchen';
 instructionsTitle.appendChild(instructionsIcon);
 instructionsTitle.append(' Cara Memasak'); 
 
    // Membuat daftar bernomor (ol) untuk cara memasak.
 const instructionsList = document.createElement('ol');
    // Membuat satu item list karena cara memasak dalam data adalah satu paragraf panjang.
 const instructionItem = document.createElement('li');
    // Menghilangkan styling default dari item list agar terlihat seperti paragraf biasa.
 instructionItem.style.borderLeftColor = 'transparent';
 instructionItem.style.paddingLeft = '0';
    // Membuat paragraf untuk teks instruksi.
 const instructionPara = document.createElement('p');
 instructionPara.textContent = recipe.cara_membuat;
 instructionPara.style.lineHeight = '1.9'; // Mengatur jarak antar baris.
    // Memasukkan paragraf ke dalam item list.
 instructionItem.appendChild(instructionPara);
    // Memasukkan item list ke dalam daftar instruksi.
 instructionsList.appendChild(instructionItem);
 
    // Memasukkan semua elemen teks (info asal, bahan, cara memasak) ke dalam kolom kanan.
 rightColumn.append(originInfo, ingredientsTitle, ingredientsList, instructionsTitle, instructionsList);

    // Memasukkan kolom kiri (gambar) dan kolom kanan (teks) ke dalam kontainer layout.
 layoutContainer.append(leftColumn, rightColumn);

    // Memasukkan judul utama dan kontainer layout ke dalam kontainer detail utama di halaman.
 detailContainer.append(title, layoutContainer);
}