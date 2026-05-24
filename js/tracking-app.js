// js/tracking-app.js
new Vue({
  el: '#app',
  data: {
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    
    pengirimanList: [
      { kode: "REG", nama: "JNE Regular" },
      { kode: "EXP", nama: "JNE Express" }
    ],
    
    paket: [
      { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
      { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
    ],

    // DATA SIMULASI RESI UTAMA BONE (Sesuai Lampiran)
    tracking: {
      "DO2025-0001": {
        nim: "123456789",
        nama: "Rina Wulandari",
        status: "Dalam Perjalanan",
        ekspedisi: "JNE",
        tanggalKirim: "2025-08-25",
        paket: "PAKET-UT-001",
        total: 120000,
        perjalanan: [
          { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
          { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
          { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
        ]
      }
    },

    searchQuery: '',       
    hasilLacak: null,      
    sudahMencari: false,   

    // State Input Form DO Baru
    formDO: {
      nim: '',
      nama: '',
      ekspedisi: '',
      paketKode: '',
      totalHarga: 0,
      tanggalKirim: '' // State baru penampung input tanggal
    },
    errorsDO: {},          
    sequenceNumber: 2      
  },

  watch: {
    'formDO.paketKode'(newKode) {
      const paketDitemukan = this.paket.find(p => p.kode === newKode);
      if (paketDitemukan) {
        this.formDO.totalHarga = paketDitemukan.harga;
      } else {
        this.formDO.totalHarga = 0;
      }
    },
    searchQuery(newVal) {
      if (!newVal || newVal.trim() === '') {
        this.hasilLacak = null;
        this.sudahMencari = false;
      }
    }
  },

  computed: {
    generateOtoDO() {
      const tahunSekarang = new Date().getFullYear();
      const formatUrutan = String(this.sequenceNumber).padStart(3, '0');
      return `DO${tahunSekarang}-${formatUrutan}`;
    },
    detailPaketTerpilih() {
      return this.paket.find(p => p.kode === this.formDO.paketKode) || null;
    }
  },

  methods: {
    lacakDO() {
      const kriteriaResi = this.searchQuery.trim();

      if (kriteriaResi === '') {
        alert("Harap isi nomor DO yang ingin dicari!");
        this.hasilLacak = null;
        this.sudahMencari = false;
        return;
      }

      this.sudahMencari = true;

      if (this.tracking[kriteriaResi]) {
        this.hasilLacak = this.tracking[kriteriaResi];
      } else {
        this.hasilLacak = null;
      }
    },

    daftarkanDO() {
      this.errorsDO = {}; 

      // Validasi Form
      if (!this.formDO.nim) this.errorsDO.nim = "NIM Mahasiswa wajib diisi!";
      if (!this.formDO.nama) this.errorsDO.nama = "Nama Lengkap Penerima wajib diisi!";
      if (!this.formDO.ekspedisi) this.errorsDO.ekspedisi = "Silakan tentukan jenis ekspedisi!";
      if (!this.formDO.paketKode) this.errorsDO.paketKode = "Harap tentukan Paket Bahan Ajar!";

      if (Object.keys(this.errorsDO).length === 0) {
        const noDOBaru = this.generateOtoDO;
        const waktuSekarang = new Date().toLocaleString('id-ID');

        // LOGIKA DINAMIS TANGGAL: Jika user isi manual pakai tanggal itu, jika tidak gunakan local time sekarang
        let tanggalFinal = this.formDO.tanggalKirim;
        if (!tanggalFinal) {
          tanggalFinal = new Date().toISOString().split('T')[0]; // Format standard YYYY-MM-DD
        }

        // Simpan ke Object Utama
        this.$set(this.tracking, noDOBaru, {
          nim: this.formDO.nim,
          nama: this.formDO.nama,
          status: "Manifest Baru Terdaftar",
          ekspedisi: this.formDO.ekspedisi,
          tanggalKirim: tanggalFinal, // Menyimpan hasil tanggal pilihan/otomatis
          paket: this.formDO.paketKode,
          total: this.formDO.totalHarga,
          perjalanan: [
            { waktu: waktuSekarang, keterangan: "Data DO telah sukses terbit di sistem logistik internal UT." }
          ]
        });

        alert(`Berhasil! Nomor DO baru Anda adalah: ${noDOBaru} dengan Tanggal Kirim: ${tanggalFinal}`);

        this.sequenceNumber += 1;

        // Reset form input ke semula
        this.formDO = { nim: '', nama: '', ekspedisi: '', paketKode: '', totalHarga: 0, tanggalKirim: '' };
      }
    }
  }
});