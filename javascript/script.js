// Mendeklarasikan variabel global 'carouselAutoScrollInterval' dengan nilai null.
// Variabel ini akan digunakan untuk menyimpan ID dari setInterval agar bisa dihentikan nanti.
let carouselAutoScrollInterval = null;

// Menambahkan event listener yang akan dijalankan setelah seluruh konten HTML selesai dimuat dan di-parse.
document.addEventListener('DOMContentLoaded', () => {
    // Memeriksa apakah elemen dengan ID 'recipe-carousel' ada di halaman.
    if (document.getElementById('recipe-carousel')) {
        // Jika ada, panggil fungsi untuk menginisialisasi carousel dan fungsionalitas pencarian.
        initializeTopCarouselAndSearch();
    }
    // Memeriksa apakah elemen dengan ID 'random-recipe-grid' ada di halaman.
    if (document.getElementById('random-recipe-grid')) {
        // Jika ada, panggil fungsi untuk menginisialisasi grid resep yang bisa difilter.
        initializeFilterableGrid();
    }
    // Memeriksa apakah elemen dengan ID 'recipe-detail' ada di halaman.
    if (document.getElementById('recipe-detail')) {
        // Jika ada, panggil fungsi untuk menampilkan detail resep dari carousel.
        displayRecipeDetail();
    }
    // Memeriksa apakah elemen dengan ID 'grid-recipe-detail' ada di halaman.
    if (document.getElementById('grid-recipe-detail')) {
        // Jika ada, panggil fungsi untuk menampilkan detail resep dari grid.
        displayGridRecipeDetail();
    }
    // Memeriksa apakah elemen dengan ID 'feedback-form' ada di halaman.
    if (document.getElementById('feedback-form')) {
        // Jika ada, panggil fungsi untuk mengatur logika form feedback.
        setupFeedbackForm();
    }
    // Memeriksa apakah elemen dengan kelas '.contact-form' ada di halaman.
    if (document.querySelector('.contact-form')) {
        // Jika ada, panggil fungsi untuk mengatur logika form kontak.
        setupContactForm();
    }
});

// Menambahkan event listener lagi untuk menangani logika navigasi (menu hamburger).
document.addEventListener('DOMContentLoaded', () => {
    // Memilih elemen navigasi utama.
    const navbarNav = document.querySelector('.navbar');
    // Memilih ikon menu hamburger.
    const menuIcon = document.querySelector('#menu');

    // Memeriksa apakah ikon menu ada.
    if (menuIcon) {
        // Menambahkan event listener 'onclick' pada ikon menu.
        menuIcon.onclick = (e) => {
            // Menambah atau menghapus kelas 'active' pada navbar untuk menampilkan/menyembunyikan menu.
            navbarNav.classList.toggle('active');
            // Mencegah perilaku default dari link (misalnya, menggulir ke atas).
            e.preventDefault();
        };
    }

    // Menambahkan event listener 'click' pada seluruh dokumen.
    document.addEventListener('click', function (e) {
        // Memeriksa apakah klik terjadi di luar ikon menu DAN di luar navbar.
        if (menuIcon && !menuIcon.contains(e.target) && !navbarNav.contains(e.target)) {
            // Jika ya, hapus kelas 'active' dari navbar untuk menutup menu.
            navbarNav.classList.remove('active');
        }
    });
});

// =================================================================================
// BAGIAN 1: LOGIKA UNTUK CAROUSEL "RESEP TERBARU" & PENCARIAN
// =================================================================================

// Mendefinisikan URL API untuk mengambil data resep carousel.
const API_URL_CAROUSEL = 'https://dummyjson.com/recipes';

// Fungsi utama untuk menginisialisasi carousel dan pencarian.
function initializeTopCarouselAndSearch() {
    // Memuat resep untuk ditampilkan di carousel.
    loadRecipesForCarousel();
    // Mengatur tombol navigasi (sebelumnya & berikutnya) dan auto-scroll untuk carousel.
    setupCarouselNavigation();
    // Mengatur fungsionalitas kotak pencarian.
    setupSearchFunctionality();
}

// Fungsi async untuk mengambil data resep dari API.
async function fetchRecipesForCarousel() {
    // Menggunakan blok try...catch untuk menangani potensi error.
    try {
        // Mengirim permintaan (request) ke API_URL_CAROUSEL dan menunggu respons.
        const response = await fetch(API_URL_CAROUSEL);
        // Jika respons tidak berhasil (misal: status 404 atau 500), lemparkan error.
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        // Mengubah respons menjadi format JSON dan menunggu hasilnya.
        const data = await response.json();
        // Mengembalikan array 'recipes' dari data JSON, atau array kosong jika tidak ada.
        return data.recipes || [];
    } catch (error) {
        // Jika terjadi error selama proses fetch, tampilkan pesan error di console.
        console.error("Gagal mengambil data resep untuk carousel:", error);
        // Mengembalikan array kosong sebagai nilai default jika terjadi error.
        return [];
    }
}

// Fungsi untuk membuat elemen kartu resep untuk carousel.
function createRecipeCardForCarousel(recipe) {
    // Membuat elemen div baru.
    const card = document.createElement('div');
    // Menambahkan kelas 'recipe-card' ke div tersebut.
    card.classList.add('recipe-card');
    // Menyimpan ID resep di dalam dataset elemen untuk referensi.
    card.dataset.id = recipe.id;

    // Membuat div untuk wadah gambar.
    const imageContainer = document.createElement('div');
    // Menambahkan kelas 'image-container'.
    imageContainer.classList.add('image-container');

    // Membuat elemen gambar (img).
    const img = document.createElement('img');
    // Mengatur sumber gambar dari data resep.
    img.src = recipe.image;
    // Mengatur teks alternatif untuk gambar.
    img.alt = recipe.name;
    // Memasukkan elemen gambar ke dalam wadah gambar.
    imageContainer.appendChild(img);

    // Membuat elemen judul h3.
    const title = document.createElement('h3');
    // Mengatur teks judul dari nama resep.
    title.textContent = recipe.name;

    // Memasukkan wadah gambar dan judul ke dalam kartu resep.
    card.append(imageContainer, title);

    // Menambahkan event listener 'click' pada kartu resep.
    card.addEventListener('click', () => {
        // Saat diklik, arahkan pengguna ke halaman detail dengan ID resep di URL.
        window.location.href = `html/detail.html?id=${recipe.id}`;
    });
    // Mengembalikan elemen kartu yang sudah jadi.
    return card;
}

// Fungsi async untuk memuat dan menampilkan semua resep di carousel.
async function loadRecipesForCarousel() {
    // Mengambil data resep menggunakan fungsi yang sudah dibuat.
    const recipes = await fetchRecipesForCarousel();
    // Memilih elemen carousel dari DOM.
    const carousel = document.getElementById('recipe-carousel');
    // Jika elemen carousel tidak ditemukan, hentikan eksekusi fungsi.
    if (!carousel) return;
    // Menghapus semua konten yang ada di dalam carousel sebelumnya.
    carousel.replaceChildren();
    // Memeriksa apakah ada resep yang berhasil diambil.
    if (recipes.length > 0) {
        // Jika ada, ulangi (loop) setiap resep.
        recipes.forEach(recipe => {
            // Buat kartu untuk setiap resep dan masukkan ke dalam carousel.
            carousel.appendChild(createRecipeCardForCarousel(recipe));
        });
    } else {
        // Jika tidak ada resep, buat elemen paragraf.
        const p = document.createElement('p');
        // Isi dengan pesan bahwa tidak ada resep.
        p.textContent = "Gagal memuat resep terbaru. Periksa koneksi internet Anda.";
        p.style.color = "darkred";
        // Masukkan paragraf tersebut ke dalam carousel.
        carousel.appendChild(p);
    }
}

// Fungsi untuk mengatur navigasi carousel.
function setupCarouselNavigation() {
    // Memilih elemen carousel, tombol 'sebelumnya', dan tombol 'berikutnya'.
    const carousel = document.getElementById('recipe-carousel');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    // Jika salah satu elemen tidak ditemukan, hentikan fungsi.
    if (!carousel || !prevBtn || !nextBtn) return;

    // Mengatur event 'onclick' untuk tombol 'sebelumnya' agar carousel bergulir ke kiri.
    prevBtn.onclick = () => carousel.scrollBy({ left: -300, behavior: 'smooth' });
    // Mengatur event 'onclick' untuk tombol 'berikutnya' agar carousel bergulir ke kanan.
    nextBtn.onclick = () => carousel.scrollBy({ left: 300, behavior: 'smooth' });

    // Memeriksa apakah sudah ada interval auto-scroll yang berjalan.
    if (carouselAutoScrollInterval) {
        // Jika ada, hentikan interval tersebut untuk mencegah duplikasi.
        clearInterval(carouselAutoScrollInterval);
    }

    // Mengatur interval baru untuk auto-scroll setiap 4 detik (4000 ms).
    carouselAutoScrollInterval = setInterval(() => {
        // Memeriksa apakah carousel sudah berada di paling akhir.
        if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 10) {
            // Jika ya, gulir kembali ke awal.
            carousel.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            // Jika tidak, gulir ke kanan.
            carousel.scrollBy({ left: 300, behavior: 'smooth' });
        }
    }, 4000);
}

// Fungsi untuk mengatur logika pencarian.
function setupSearchFunctionality() {
    // Memilih semua elemen yang dibutuhkan untuk fungsionalitas pencarian.
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const searchResultsContainer = document.querySelector('.search-results-container');
    const searchResultsDiv = document.getElementById('search-results');
    const carouselTitle = document.querySelector('.recipe-carousel-container .tentang');
    const recipeCarousel = document.getElementById('recipe-carousel');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // Mendefinisikan fungsi async untuk melakukan pencarian.
    const performSearch = async () => {
        // Mengambil nilai dari input pencarian, ubah ke huruf kecil, dan hapus spasi di awal/akhir.
        const query = searchInput.value.toLowerCase().trim();

        // Jika input pencarian kosong.
        if (query === '') {
            // Sembunyikan kontainer hasil pencarian.
            searchResultsContainer.classList.add('hidden');
            // Tampilkan kembali judul dan carousel resep terbaru.
            carouselTitle.classList.remove('hidden');
            recipeCarousel.classList.remove('hidden');
            // Atur kembali navigasi dan auto-scroll carousel.
            setupCarouselNavigation();
            // Hentikan eksekusi fungsi.
            return;
        }

        // Jika pencarian dilakukan, hentikan auto-scroll carousel.
        if (carouselAutoScrollInterval) {
            clearInterval(carouselAutoScrollInterval);
        }

        // Sembunyikan judul dan carousel resep terbaru.
        carouselTitle.classList.add('hidden');
        recipeCarousel.classList.add('hidden');

        // Ambil semua data resep dari API.
        const recipes = await fetchRecipesForCarousel();
        // Kosongkan kontainer hasil pencarian sebelumnya.
        searchResultsDiv.replaceChildren();

        // Filter resep berdasarkan nama yang mengandung query pencarian.
        const filteredRecipes = recipes.filter(recipe => recipe.name.toLowerCase().includes(query));

        // Jika ada resep yang cocok.
        if (filteredRecipes.length > 0) {
            // Ulangi setiap resep yang cocok dan tampilkan kartunya di kontainer hasil pencarian.
            filteredRecipes.forEach(recipe => searchResultsDiv.appendChild(createRecipeCardForCarousel(recipe)));
        } else {
            // Jika tidak ada resep yang cocok, buat pesan.
            const noResultsMessage = document.createElement('p');
            noResultsMessage.textContent = 'Tidak ada resep yang cocok dengan pencarian Anda.';
            // Tampilkan pesan tersebut.
            searchResultsDiv.appendChild(noResultsMessage);
        }

        // Atur agar tombol navigasi sekarang mengontrol scroll pada hasil pencarian.
        prevBtn.onclick = () => searchResultsDiv.scrollBy({ left: -300, behavior: 'smooth' });
        nextBtn.onclick = () => searchResultsDiv.scrollBy({ left: 300, behavior: 'smooth' });
        // Tampilkan kontainer hasil pencarian.
        searchResultsContainer.classList.remove('hidden');
    };

    // Tambahkan event listener 'click' pada tombol pencarian untuk menjalankan fungsi performSearch.
    searchButton.addEventListener('click', performSearch);
    // Tambahkan event listener 'keypress' pada input pencarian.
    searchInput.addEventListener('keypress', (event) => {
        // Jika tombol yang ditekan adalah 'Enter'.
        if (event.key === 'Enter') {
            // Jalankan fungsi performSearch.
            performSearch();
        }
    });
}


// Mendefinisikan URL API (berupa Gist di GitHub) untuk mengambil data resep grid.
const API_URL_GRID = 'https://gist.githubusercontent.com/taufikr23/6a1b4bbe2171af03aa4fd7f225458d16/raw/c2ac90c6b2cc0b311f9ee471c1d95d874071fbab/resep-taufik';
// Variabel untuk menyimpan semua data resep dari grid setelah diambil dari API.
let allGridRecipeData = null;
// Variabel untuk menyimpan daftar resep yang sedang ditampilkan (berdasarkan filter kategori).
let currentRecipeList = [];

// Fungsi async untuk menginisialisasi grid resep yang bisa difilter.
async function initializeFilterableGrid() {
    // Memilih elemen grid dan tombol 'muat lebih banyak'.
    const gridContainer = document.getElementById('random-recipe-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');
    // Jika salah satu elemen tidak ada, hentikan fungsi.
    if (!gridContainer || !loadMoreBtn) return;
    // Menambahkan event listener 'click' pada tombol 'muat lebih banyak'.
    loadMoreBtn.addEventListener('click', () => {
        // Saat diklik, panggil fungsi untuk menampilkan semua resep yang ada.
        displayRecipesInGrid(true);
    });
    // Membuat pesan 'memuat' sementara.
    const p = document.createElement('p');
    p.textContent = 'Memuat resep pilihan...';
    // Menampilkan pesan 'memuat' di dalam grid.
    gridContainer.replaceChildren(p);
    // Menggunakan blok try...catch untuk menangani error saat fetch data.
    try {
        // Mengambil data dari API_URL_GRID.
        const response = await fetch(API_URL_GRID);
        // Jika respons tidak berhasil, lemparkan error.
        if (!response.ok) throw new Error('Gagal mengambil data resep untuk grid.');
        // Mengubah respons ke format JSON dan menyimpannya di variabel global.
        allGridRecipeData = await response.json();
        // Membuat tombol-tombol filter kategori berdasarkan data yang didapat.
        createCategoryFilters();
        // Menampilkan resep dari kategori 'Semua' secara default.
        displayRecipesByCategory('Semua');
    } catch (error) {
        // Jika terjadi error, catat di console.
        console.error('Terjadi kesalahan:', error);
        // ⭐ PERBAIKAN: Tampilkan pesan error ke pengguna di halaman
        const pError = document.createElement('p');
        pError.textContent = 'Gagal memuat resep pilihan. Silakan coba lagi nanti.';
        pError.style.color = 'red';
        gridContainer.replaceChildren(pError);
    }
}

// Fungsi untuk membuat tombol-tombol filter kategori secara dinamis.
function createCategoryFilters() {
    // Memilih kontainer untuk tombol-tombol filter.
    const categoryContainer = document.getElementById('category-filters');
    // Jika kontainer tidak ada, hentikan fungsi.
    if (!categoryContainer) return;
    // Kosongkan kontainer filter.
    categoryContainer.replaceChildren();
    // Membuat array kategori, dimulai dengan 'Semua', lalu mengambil semua kunci (nama kategori) dari data resep.
    const categories = ['Semua', ...Object.keys(allGridRecipeData)];
    // Ulangi setiap nama kategori.
    categories.forEach(category => {
        // Buat elemen tombol.
        const button = document.createElement('button');
        // Beri kelas 'category-btn'.
        button.className = 'category-btn';
        // Atur teks tombol, ganti underscore (_) dengan spasi.
        button.textContent = category.replace(/_/g, ' ');
        // Simpan nama kategori asli di dataset tombol.
        button.dataset.category = category;
        // Jika kategori adalah 'Semua', tambahkan kelas 'active' secara default.
        if (category === 'Semua') {
            button.classList.add('active');
        }
        // Tambahkan event listener 'click' pada tombol.
        button.addEventListener('click', (e) => {
            // Ambil nama kategori dari tombol yang diklik.
            const selectedCategory = e.target.dataset.category;
            // Hapus kelas 'active' dari semua tombol kategori.
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
            // Tambahkan kelas 'active' ke tombol yang baru saja diklik.
            e.target.classList.add('active');
            // Tampilkan resep berdasarkan kategori yang dipilih.
            displayRecipesByCategory(selectedCategory);
        });
        // Masukkan tombol ke dalam kontainer filter.
        categoryContainer.appendChild(button);
    });
}

// Fungsi untuk memfilter dan menyiapkan daftar resep berdasarkan kategori yang dipilih.
function displayRecipesByCategory(category) {
    // Jika kategori yang dipilih adalah 'Semua'.
    if (category === 'Semua') {
        // Gabungkan semua resep dari semua kategori menjadi satu array, lalu acak urutannya.
        currentRecipeList = Object.values(allGridRecipeData).flat().sort(() => 0.5 - Math.random());
    } else {
        // Jika kategori tertentu dipilih, ambil daftar resep untuk kategori itu.
        currentRecipeList = allGridRecipeData[category] || [];
    }
    // Panggil fungsi untuk menampilkan resep yang sudah difilter di grid.
    displayRecipesInGrid();
}

// Fungsi untuk menampilkan resep di dalam grid.
function displayRecipesInGrid(showAll = false) {
    // Memilih elemen grid dan tombol 'muat lebih banyak'.
    const gridContainer = document.getElementById('random-recipe-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');
    // Kosongkan grid dari konten sebelumnya.
    gridContainer.replaceChildren();
    // Tentukan resep mana yang akan ditampilkan: semua atau hanya 9 pertama (default).
    const recipesToShow = showAll ? currentRecipeList : currentRecipeList.slice(0, 9);

    // Jika tidak ada resep untuk ditampilkan dalam kategori ini.
    if (recipesToShow.length === 0) {
        // Buat pesan.
        const p = document.createElement('p');
        p.textContent = 'Tidak ada resep dalam kategori ini.';
        // Tampilkan pesan di grid.
        gridContainer.appendChild(p);
    } else {
        // Jika ada resep, ulangi setiap resep yang akan ditampilkan.
        recipesToShow.forEach(recipe => {
            // Buat elemen div untuk kartu.
            const card = document.createElement('div');
            card.className = 'recipe-card';

            // Buat div untuk wadah gambar.
            const imageContainer = document.createElement('div');
            imageContainer.classList.add('image-container');

            // Buat elemen gambar.
            const img = document.createElement('img');
            img.src = recipe.gambar; // Sumber gambar dari properti 'gambar'.
            img.alt = recipe.nama; // Teks alt dari properti 'nama'.
            imageContainer.appendChild(img);

            // Buat elemen judul h3.
            const h3 = document.createElement('h3');
            h3.textContent = recipe.nama;

            // Masukkan wadah gambar dan judul ke dalam kartu.
            card.append(imageContainer, h3);

            // Tambahkan event listener 'click' pada kartu.
            card.addEventListener('click', () => {
                // Arahkan ke halaman detail resep grid, dengan nama resep di URL (di-encode).
                window.location.href = `html/detail-resep.html?nama=${encodeURIComponent(recipe.nama)}`;
            });
            // Masukkan kartu ke dalam grid.
            gridContainer.appendChild(card);
        });
    }

    // Periksa apakah perlu menampilkan tombol 'muat lebih banyak'.
    // Yaitu jika total resep lebih dari 9 DAN kita belum menampilkan semuanya.
    if (currentRecipeList.length > 9 && !showAll) {
        // Tampilkan tombol.
        loadMoreBtn.classList.remove('hidden');
    } else {
        // Sembunyikan tombol.
        loadMoreBtn.classList.add('hidden');
    }
}

// Fungsi async untuk menampilkan detail resep yang berasal dari carousel.
async function displayRecipeDetail() {
    // Memilih kontainer untuk detail resep.
    const recipeDetailDiv = document.getElementById('recipe-detail');
    // Membuat objek untuk mengelola parameter URL.
    const urlParams = new URLSearchParams(window.location.search);
    // Mengambil nilai parameter 'id' dari URL dan mengubahnya menjadi angka.
    const recipeId = parseInt(urlParams.get('id'));

    // Jika ID resep tidak valid atau kontainer tidak ditemukan, hentikan fungsi.
    if (!recipeId || !recipeDetailDiv) return;

    // Ambil semua data resep dari API carousel.
    const recipes = await fetchRecipesForCarousel();
    // Cari resep yang cocok berdasarkan ID.
    const recipe = recipes.find(r => r.id === recipeId);

    // Kosongkan kontainer detail resep.
    recipeDetailDiv.replaceChildren();

    // Jika resep ditemukan.
    if (recipe) {
        // Buat elemen judul utama.
        const title = document.createElement('h2');
        title.className = 'recipe-title-main';
        title.textContent = recipe.name;

        // Buat kontainer layout 2 kolom.
        const layoutContainer = document.createElement('div');
        layoutContainer.className = 'pro-layout-2col';

        // Buat kolom kiri untuk gambar.
        const leftColumn = document.createElement('div');
        leftColumn.className = 'pro-column-left';
        const image = document.createElement('img');
        image.src = recipe.image;
        image.alt = recipe.name;
        leftColumn.append(image);

        // Buat kolom kanan untuk bahan dan instruksi.
        const rightColumn = document.createElement('div');
        rightColumn.className = 'pro-column-right';

        // Buat judul untuk bagian 'Bahan-Bahan' dengan ikon.
        const ingredientsTitle = document.createElement('h3');
        const ingredientsIcon = document.createElement('span');
        ingredientsIcon.className = 'material-symbols-outlined';
        ingredientsIcon.textContent = 'science';
        ingredientsTitle.append(ingredientsIcon, ' Bahan-Bahan');

        // Buat daftar (ul) untuk bahan-bahan.
        const ingredientsList = document.createElement('ul');
        // Ulangi setiap bahan.
        recipe.ingredients.forEach(ingredientText => {
            // Buat item list (li) untuk setiap bahan dan masukkan ke dalam ul.
            const li = document.createElement('li');
            li.textContent = ingredientText;
            ingredientsList.appendChild(li);
        });

        // Buat judul untuk bagian 'Cara Memasak' dengan ikon.
        const instructionsTitle = document.createElement('h3');
        const instructionsIcon = document.createElement('span');
        instructionsIcon.className = 'material-symbols-outlined';
        instructionsIcon.textContent = 'soup_kitchen';
        instructionsTitle.append(instructionsIcon, ' Cara Memasak');

        // Buat daftar bernomor (ol) untuk cara memasak.
        const instructionsList = document.createElement('ol');
        // Ulangi setiap langkah instruksi.
        recipe.instructions.forEach(instructionText => {
            // Buat item list (li) untuk setiap instruksi dan masukkan ke dalam ol.
            const li = document.createElement('li');
            li.textContent = instructionText;
            instructionsList.appendChild(li);
        });

        // Masukkan semua elemen judul dan daftar ke dalam kolom kanan.
        rightColumn.append(ingredientsTitle, ingredientsList, instructionsTitle, instructionsList);
        // Masukkan kolom kiri dan kanan ke dalam kontainer layout.
        layoutContainer.append(leftColumn, rightColumn);
        // Masukkan judul utama dan kontainer layout ke dalam div detail resep.
        recipeDetailDiv.append(title, layoutContainer);

    } else {
        // Jika resep tidak ditemukan, tampilkan pesan.
        const p = document.createElement('p');
        p.textContent = 'Resep tidak ditemukan.';
        recipeDetailDiv.appendChild(p);
    }
}

// Fungsi async untuk menampilkan detail resep yang berasal dari grid.
async function displayGridRecipeDetail() {
    // Memilih kontainer untuk detail resep.
    const detailContainer = document.getElementById('grid-recipe-detail');
    // Jika kontainer tidak ada, hentikan fungsi.
    if (!detailContainer) return;

    // Buat dan tampilkan pesan 'memuat'.
    const loadingMessage = document.createElement('p');
    loadingMessage.textContent = 'Memuat detail resep...';
    detailContainer.replaceChildren(loadingMessage);

    // Ambil parameter 'nama' dari URL.
    const urlParams = new URLSearchParams(window.location.search);
    // Decode nama resep (misal: mengubah %20 menjadi spasi).
    const recipeName = decodeURIComponent(urlParams.get('nama'));

    // Jika nama resep tidak ada di URL, tampilkan pesan error dan hentikan fungsi.
    if (!recipeName) {
        detailContainer.textContent = 'Nama resep tidak valid.';
        return;
    }

    // Menggunakan try...catch untuk menangani error fatal.
    try {
        // Ambil data resep dari API grid.
        const response = await fetch(API_URL_GRID);
        // Jika respons gagal, lemparkan error.
        if (!response.ok) throw new Error('Gagal mengambil data dari server.');
        // Ubah respons menjadi JSON.
        const allCategories = await response.json();
        // Gabungkan semua resep dari semua kategori menjadi satu array.
        const allRecipes = Object.values(allCategories).flat();
        // Cari resep yang namanya cocok dengan nama dari URL.
        const recipe = allRecipes.find(r => r.nama === recipeName);

        // Kosongkan kontainer detail.
        detailContainer.replaceChildren();

        // Jika resep ditemukan.
        if (recipe) {
            // Ubah ID kontainer agar sesuai dengan styling halaman detail.
            detailContainer.id = 'recipe-detail';

            // Buat elemen judul utama.
            const title = document.createElement('h1');
            title.className = 'recipe-title-main';
            title.textContent = recipe.nama;

            // Buat kontainer layout 2 kolom.
            const layoutContainer = document.createElement('div');
            layoutContainer.className = 'pro-layout-2col';

            // Buat kolom kiri untuk gambar.
            const leftColumn = document.createElement('div');
            leftColumn.className = 'pro-column-left';
            const image = document.createElement('img');
            image.src = recipe.gambar;
            image.alt = recipe.nama;
            leftColumn.append(image);

            // Buat kolom kanan untuk detail resep.
            const rightColumn = document.createElement('div');
            rightColumn.className = 'pro-column-right';

            // Kunci (properti) yang sudah di-handle secara khusus (nama dan gambar).
            const handledKeys = ['nama', 'gambar'];
            // Ulangi semua kunci (properti) dalam objek resep (misal: 'bahan-utama', 'bumbu-halus', 'cara-membuat').
            for (const key in recipe) {
                // Proses hanya jika kunci bukan 'nama' atau 'gambar', nilainya adalah array, dan arraynya tidak kosong.
                if (!handledKeys.includes(key) && Array.isArray(recipe[key]) && recipe[key].length > 0) {
                    // Buat teks judul bagian (misal: 'bahan-utama' menjadi 'Bahan Utama').
                    const sectionTitleText = key.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());

                    // Buat elemen h3 untuk judul bagian.
                    const sectionTitle = document.createElement('h3');
                    // Buat elemen ikon.
                    const icon = document.createElement('span');
                    icon.className = 'material-symbols-outlined';
                    icon.textContent = 'check_circle'; // Ikon default.
                    // Gabungkan ikon dan teks judul.
                    sectionTitle.append(icon, ` ${sectionTitleText}`);

                    // Tentukan jenis daftar: ol (ordered list) jika kunci mengandung 'cara' atau 'langkah', selain itu ul (unordered list).
                    const listElement = (key.includes('cara') || key.includes('langkah')) ? document.createElement('ol') : document.createElement('ul');

                    // Ulangi setiap item dalam array (misal: setiap bumbu atau setiap langkah).
                    recipe[key].forEach(item => {
                        // Buat elemen li untuk setiap item.
                        const listItem = document.createElement('li');
                        listItem.textContent = item;
                        // Masukkan li ke dalam elemen daftar (ul atau ol).
                        listElement.appendChild(listItem);
                    });

                    // Masukkan judul bagian dan daftar item ke dalam kolom kanan.
                    rightColumn.append(sectionTitle, listElement);
                }
            }

            // Masukkan kolom kiri dan kanan ke dalam kontainer layout.
            layoutContainer.append(leftColumn, rightColumn);
            // Masukkan judul utama dan kontainer layout ke dalam div detail.
            detailContainer.append(title, layoutContainer);

        } else {
            // Jika resep tidak ditemukan, tampilkan pesan error.
            detailContainer.textContent = `Resep dengan nama "${recipeName}" tidak ditemukan.`;
        }
    } catch (error) {
        // Jika terjadi error fatal saat proses fetch atau rendering.
        console.error('Terjadi error fatal:', error);
        // ⭐ PERBAIKAN: Tampilkan pesan error ke pengguna di halaman
        detailContainer.textContent = 'Terjadi kesalahan saat memuat resep. Pastikan koneksi internet Anda stabil.';
        detailContainer.style.color = 'red';
    }
}

// --- PERBAIKAN DIMULAI DI SINI ---
// Fungsi untuk mengatur logika formulir feedback (versi yang sudah diperbaiki).
function setupFeedbackForm() {
    const form = document.getElementById('feedback-form');
    const thankYouMessage = document.getElementById('thank-you-message');
    const commentInput = document.getElementById('user-comment');
    const charCounter = document.getElementById('char-counter');
    const submitButton = form.querySelector('button[type="submit"]');

    if (!form || !thankYouMessage || !commentInput || !charCounter) return;

    /**
     * Mendapatkan ID unik untuk resep dari berbagai sumber: URL atau localStorage.
     * Ini memastikan komentar bisa disimpan untuk semua jenis halaman detail.
     * @returns {string|null} Kunci unik untuk resep atau null jika tidak ditemukan.
     */
    const getRecipeIdentifier = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const recipeId = urlParams.get('id');
        const recipeNameParam = urlParams.get('nama');

        // Kasus 1: Dari halaman detail carousel (menggunakan ID dari URL)
        if (recipeId) {
            return `recipe_${recipeId}`;
        }

        // Kasus 2: Dari halaman detail grid (menggunakan nama dari URL)
        if (recipeNameParam) {
            return `recipe_${decodeURIComponent(recipeNameParam)}`;
        }

        // Kasus 3: Dari halaman detail negara (menggunakan nama dari localStorage)
        const selectedRecipeJson = localStorage.getItem('selectedRecipe');
        if (selectedRecipeJson) {
            try {
                const recipe = JSON.parse(selectedRecipeJson);
                if (recipe && recipe.nama) {
                    // Gunakan nama resep sebagai kunci unik
                    return `recipe_${recipe.nama}`;
                }
            } catch (e) {
                console.error("Gagal mem-parsing 'selectedRecipe' dari localStorage", e);
                return null;
            }
        }
        
        // Jika tidak ada identifier yang ditemukan
        return null;
    };

    // Event listener untuk penghitung karakter
    commentInput.addEventListener('input', () => {
        const currentLength = commentInput.value.length;
        charCounter.textContent = `${currentLength} / 200`;
        if (currentLength > 200) {
            charCounter.classList.add('limit-exceeded');
            submitButton.disabled = true; // Nonaktifkan tombol kirim
        } else {
            charCounter.classList.remove('limit-exceeded');
            submitButton.disabled = false; // Aktifkan kembali tombol kirim
        }
    });

    // Event listener untuk submit form
    form.addEventListener('submit', (event) => {
        event.preventDefault(); // Mencegah reload halaman

        const recipeId = getRecipeIdentifier();
        if (!recipeId) {
            alert('Tidak dapat menyimpan komentar: ID resep tidak ditemukan.');
            return;
        }

        // Ambil data dari form
        const userName = document.getElementById('user-name').value;
        const userComment = commentInput.value;
        const userRating = document.getElementById('user-rating').value;

        // Buat objek komentar baru
        const newComment = {
            name: userName,
            comment: userComment,
            rating: parseInt(userRating),
            timestamp: new Date().toISOString(), // Simpan tanggal dalam format standar
        };

        // Simpan komentar ke localStorage
        saveComment(recipeId, newComment);
        
        // Tampilkan semua komentar (termasuk yang baru)
        displayComments(recipeId);

        // Reset form dan tampilkan pesan terima kasih
        form.reset();
        charCounter.textContent = '0 / 200'; // Reset counter
        form.classList.add('hidden');
        thankYouMessage.classList.remove('hidden');

        setTimeout(() => {
            form.classList.remove('hidden');
            thankYouMessage.classList.add('hidden');
        }, 5000); // Pesan hilang setelah 5 detik
    });

    // Tampilkan komentar yang sudah ada saat halaman dimuat
    const recipeId = getRecipeIdentifier();
    if (recipeId) {
        displayComments(recipeId);
    }
}
// --- PERBAIKAN SELESAI ---


/**
 * Menyimpan komentar baru ke localStorage.
 * @param {string} recipeId - Kunci unik untuk resep.
 * @param {object} newComment - Objek komentar yang akan disimpan.
 */
function saveComment(recipeId, newComment) {
    // Ambil komentar yang sudah ada, atau buat array kosong jika belum ada
    const comments = JSON.parse(localStorage.getItem(recipeId)) || [];
    // Tambahkan komentar baru di awal array (agar yang terbaru muncul di atas)
    comments.unshift(newComment);
    // Simpan kembali ke localStorage
    localStorage.setItem(recipeId, JSON.stringify(comments));
}

/**
 * Menampilkan semua komentar untuk resep tertentu dari localStorage.
 * @param {string} recipeId - Kunci unik untuk resep.
 */
function displayComments(recipeId) {
    const commentsContainer = document.getElementById('comments-list-container');
    if (!commentsContainer) return;

    const comments = JSON.parse(localStorage.getItem(recipeId)) || [];
    
    // Kosongkan kontainer sebelum menampilkan yang baru
    commentsContainer.replaceChildren();

    if (comments.length === 0) {
        const noCommentsMessage = document.createElement('p');
        noCommentsMessage.className = 'no-comments';
        noCommentsMessage.textContent = 'Belum ada komentar. Jadilah yang pertama!';
        commentsContainer.appendChild(noCommentsMessage);
    } else {
        // Buat dan tambahkan elemen untuk setiap komentar
        comments.forEach(comment => {
            const commentElement = createCommentElement(comment);
            commentsContainer.appendChild(commentElement);
        });
    }
}

/**
 * Membuat elemen DOM untuk satu item komentar.
 * @param {object} comment - Objek komentar berisi nama, rating, komentar, dan timestamp.
 * @returns {HTMLElement} - Elemen div untuk satu komentar.
 */
function createCommentElement(comment) {
    // Main container
    const item = document.createElement('div');
    item.className = 'comment-item';

    // Header (author, rating, date)
    const header = document.createElement('div');
    header.className = 'comment-header';

    const author = document.createElement('p');
    author.className = 'comment-author';
    author.textContent = comment.name;

    const rating = document.createElement('div');
    rating.className = 'comment-rating';
    // Membuat bintang berdasarkan nilai rating
    rating.textContent = '★'.repeat(comment.rating) + '☆'.repeat(5 - comment.rating);

    const date = document.createElement('span');
    date.className = 'comment-date';
    // Format tanggal agar lebih mudah dibaca
    date.textContent = new Date(comment.timestamp).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    header.append(author, rating, date);

    // Comment text
    const text = document.createElement('p');
    text.className = 'comment-text';
    text.textContent = comment.comment;

    // Gabungkan semua bagian
    item.append(header, text);

    return item;
}
// Fungsi untuk mengatur logika formulir kontak.
function setupContactForm() {
    // Memilih kontainer form.
    const formContainer = document.querySelector('.contact-form');
    // Memilih elemen form di dalam kontainer.
    const form = formContainer ? formContainer.querySelector('form') : null;
    // Memilih elemen pesan 'terima kasih'.
    const thankYouMessage = document.getElementById('contact-thank-you');

    // Jika form atau pesan tidak ditemukan, tampilkan peringatan di console dan hentikan fungsi.
    if (!form || !thankYouMessage) {
        console.warn("Formulir kontak atau pesan 'terima kasih' tidak ditemukan. Pastikan elemen ada dan ID sudah benar.");
        return;
    }

    // Menambahkan event listener 'submit' pada form.
    form.addEventListener('submit', (event) => {
        // Mencegah perilaku default form.
        event.preventDefault();

        // Sembunyikan form.
        form.classList.add('hidden');
        // Tampilkan pesan 'terima kasih'.
        thankYouMessage.classList.remove('hidden');

        // Atur timeout untuk mengembalikan form.
        setTimeout(() => {
            // Kosongkan semua input.
            form.reset();
            // Tampilkan kembali form.
            form.classList.remove('hidden');
            // Sembunyikan kembali pesan 'terima kasih'.
            thankYouMessage.classList.add('hidden');
        }, 100000); //  5000 ms (5 detik)
    });
}

// Tambahkan kode ini di dalam event listener DOMContentLoaded utama
document.addEventListener('DOMContentLoaded', () => {
    // ... (kode Anda yang sudah ada)

    // Logika untuk Dark Mode Toggle
    const themeToggle = document.getElementById('checkbox');

    // Fungsi untuk menerapkan tema
    const applyTheme = (isDarkMode) => {
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            if (themeToggle) themeToggle.checked = true;
        } else {
            document.body.classList.remove('dark-mode');
            if (themeToggle) themeToggle.checked = false;
        }
    };

    // Cek tema yang tersimpan di localStorage saat halaman dimuat
    const savedTheme = localStorage.getItem('theme');
    // Jika tema 'dark' tersimpan, atau jika tidak ada tema tersimpan dan user lebih suka mode gelap (dari pengaturan OS)
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
        applyTheme(true);
    } else {
        applyTheme(false);
    }

    // Tambahkan event listener ke tombol toggle
    if (themeToggle) {
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) {
                applyTheme(true);
                localStorage.setItem('theme', 'dark'); // Simpan preferensi
            } else {
                applyTheme(false);
                localStorage.setItem('theme', 'light'); // Simpan preferensi
            }
        });
    }

    // ... (sisa kode Anda)
});

// ... (sisa kode di luar event listener)