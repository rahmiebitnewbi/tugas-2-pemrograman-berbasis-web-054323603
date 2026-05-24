// js/stok-app.js
new Vue({
  el: '#app',
  data: {
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    stok: [
      { kode: "EKMA4116", judul: "Pengantar Manajemen", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A3", harga: 65000, qty: 28, safety: 20, catatanHTML: "<em>Edisi 2024, cetak ulang</em>" },
      { kode: "EKMA4115", judul: "Pengantar Akuntansi", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A4", harga: 60000, qty: 7, safety: 15, catatanHTML: "<strong>Cover baru</strong>" },
      { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", kategori: "Praktikum", upbjj: "Surabaya", lokasiRak: "R3-B2", harga: 80000, qty: 12, safety: 10, catatanHTML: "Butuh <u>pendingin</u> untuk kit basah" },
      { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", kategori: "MK Pilihan", upbjj: "Makassar", lokasiRak: "R2-C1", harga: 55000, qty: 2, safety: 8, catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder" }
    ],
    filters: { upbjj: '', kategori: '', reorderOnly: false },
    sortKey: 'judul',
    editedIndex: null,
    // Di sini sudah ditambahkan properti tanggalKirim agar Vue bisa membaca inputnya
    form: { kode: '', judul: '', kategori: '', upbjj: '', harga: '', qty: '', safety: '', lokasiRak: '', tanggalKirim: '' },
    errors: {}
  },
  watch: {
    // Watcher 1:  mereset filter kategori otomatis jika pilihan UT-Daerah dibatalkan/berubah
    'filters.upbjj'(newVal) {
      this.filters.kategori = '';
      console.log('UT-Daerah diubah ke:', newVal);
    },
    // Watcher 2: Memantau status filter reorder untuk debugging/logging
    'filters.reorderOnly'(newVal) {
      console.log('Filter Reorder Kritis aktif:', newVal);
    }
  },
  computed: {
    // Seluruh proses filtering & sorting diselesaikan di Computed Property agar tidak memicu recompute konstan
    filteredAndSortedStok() {
      let result = [...this.stok];

      if (this.filters.upbjj) {
        result = result.filter(item => item.upbjj === this.filters.upbjj);
      }
      // Dependent Filter logic
      if (this.filters.upbjj && this.filters.kategori) {
        result = result.filter(item => item.kategori === this.filters.kategori);
      }
      if (this.filters.reorderOnly) {
        result = result.filter(item => item.qty <= item.safety || item.qty === 0);
      }

      // Sorting handler
      result.sort((a, b) => {
        if (this.sortKey === 'qty' || this.sortKey === 'harga') {
          return a[this.sortKey] - b[this.sortKey];
        }
        return a[this.sortKey].localeCompare(b[this.sortKey]);
      });

      return result;
    }
  },
  methods: {
    resetFilters() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.reorderOnly = false;
      this.sortKey = 'judul';
    },
    editItem(index) {
      this.editedIndex = index;
    },
    saveItem() {
      this.editedIndex = null;
      alert("Perubahan stok berhasil diperbarui secara reaktif!");
    },
    tambahBahanAjar() {
      this.errors = {};
      
      // Validasi input sederhana
      if (!this.form.kode) this.errors.kode = "Kode MK wajib diisi!";
      if (!this.form.judul) this.errors.judul = "Judul Modul wajib diisi!";
      if (!this.form.kategori) this.errors.kategori = "Pilih kategori mata kuliah!";
      if (!this.form.upbjj) this.errors.upbjj = "Pilih UT-Daerah tujuan!";
      if (this.form.harga === '' || this.form.harga < 0) this.errors.harga = "Harga tidak valid!";
      if (this.form.qty === '' || this.form.qty < 0) this.errors.qty = "Stok awal minimal 0!";
      if (this.form.safety === '' || this.form.safety < 0) this.errors.safety = "Stok safety minimal 0!";

      if (Object.keys(this.errors).length === 0) {
        
        // LOGIKA PENANGANAN TANGGAL: 
        // Jika input tanggal kosong, otomatis mengambil local time hari ini (format YYYY-MM-DD)
        let tanggalFinal = this.form.tanggalKirim;
        if (!tanggalFinal) {
          tanggalFinal = new Date().toISOString().split('T')[0];
        }

        this.stok.push({
          kode: this.form.kode.toUpperCase(),
          judul: this.form.judul,
          kategori: this.form.kategori,
          upbjj: this.form.upbjj,
          lokasiRak: this.form.lokasiRak || 'Belum diatur',
          harga: parseInt(this.form.harga),
          qty: parseInt(this.form.qty),
          safety: parseInt(this.form.safety),
          // Tanggal kirim tersimpan di sini dan bisa ditampilkan jika diinginkan
          tanggalKirim: tanggalFinal, 
          catatanHTML: "<span>Ditambahkan via Formulir (" + tanggalFinal + ")</span>"
        });
        
        // Reset formulir kembali bersih semula
        this.form = { kode: '', judul: '', kategori: '', upbjj: '', harga: '', qty: '', safety: '', lokasiRak: '', tanggalKirim: '' };
        alert("Data Bahan Ajar Berhasil Ditambahkan!");
      }
    }
  }
});