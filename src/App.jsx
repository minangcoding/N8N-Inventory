import { useState } from 'react'

function App() {
  // State untuk Input Manual
  const [namaToko, setNamaToko] = useState('');
  const [namaBarang, setNamaBarang] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [hargaSatuan, setHargaSatuan] = useState('');
  
  // State untuk Fitur Struk
  const [fotoStruk, setFotoStruk] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- FUNGSI INPUT MANUAL ---
  const kirimDataManual = async (e) => {
    e.preventDefault();
    
    // Menghitung subtotal otomatis
    const qtyNum = Number(jumlah);
    const hargaNum = Number(hargaSatuan);
    const subtotal = qtyNum * hargaNum;

    const dataInventory = {
      tipe_input: "manual",
      toko: namaToko || "Input Manual", // Jika toko kosong, isi "Input Manual"
      no_struk: "-", // Manual tidak ada no struk
      tanggal: new Date().toISOString(),
      nama_barang: namaBarang,
      qty: qtyNum,
      harga_satuan: hargaNum,
      total_harga: subtotal
    };
    
    await kirimKeWebhook(dataInventory);
  }

  // --- FUNGSI SCAN STRUK ---
  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoStruk(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const kirimDataStruk = async (e) => {
    e.preventDefault();
    if (!fotoStruk) {
      alert("Silakan foto atau pilih gambar struk terlebih dahulu!");
      return;
    }

    const dataStruk = {
      tipe_input: "scan_struk",
      gambar_base64: fotoStruk,
      tanggal: new Date().toISOString()
    };
    
    await kirimKeWebhook(dataStruk);
  }

  // --- FUNGSI UTAMA HIT API N8N ---
  const kirimKeWebhook = async (payload) => {
    setIsLoading(true);
    try {
      // PASTIKAN MENGGUNAKAN PRODUCTION URL N8N KAMU
      const response = await fetch('http://localhost:5678/webhook/c518b7d1-2f02-46ae-811b-afb66911f03e', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert('Data berhasil disimpan ke sistem!');
        // Reset form manual setelah sukses
        setNamaToko('');
        setNamaBarang('');
        setJumlah('');
        setHargaSatuan('');
        // Reset foto struk setelah sukses
        setFotoStruk(null);
      } else {
        alert('Gagal mengirim data. Cek koneksi atau n8n.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h2>📦 Inventory System</h2>
      
      {/* BAGIAN 1: SCAN STRUK */}
      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', marginBottom: '20px', backgroundColor: '#f9f9f9' }}>
        <h3>📷 Scan Struk Belanja</h3>
        <form onSubmit={kirimDataStruk}>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            onChange={handleFotoChange}
            style={{ marginBottom: '10px', width: '100%' }}
          />
          {fotoStruk && (
             <img src={fotoStruk} alt="Preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', marginBottom: '10px', borderRadius: '4px' }} />
          )}
          <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isLoading ? 'Memproses...' : 'Kirim Struk via AI'}
          </button>
        </form>
      </div>

      <hr style={{ margin: '20px 0', borderColor: '#eee' }} />

      {/* BAGIAN 2: INPUT MANUAL */}
      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#fff' }}>
        <h3>✍️ Input Manual</h3>
        <form onSubmit={kirimDataManual}>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Nama Toko (Opsional): </label>
            <input 
              type="text" value={namaToko} onChange={(e) => setNamaToko(e.target.value)} 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} 
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Nama Barang: </label>
            <input 
              type="text" value={namaBarang} onChange={(e) => setNamaBarang(e.target.value)} 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} required={!fotoStruk} 
            />
          </div>
          <div style={{ marginBottom: '10px', display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Jumlah: </label>
              <input 
                type="number" value={jumlah} onChange={(e) => setJumlah(e.target.value)} 
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} required={!fotoStruk} 
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Harga Satuan: </label>
              <input 
                type="number" value={hargaSatuan} onChange={(e) => setHargaSatuan(e.target.value)} 
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} required={!fotoStruk} 
              />
            </div>
          </div>
          
          {/* Tampilkan otomatis subtotal jika jumlah dan harga sudah diisi */}
          {jumlah && hargaSatuan && (
            <div style={{ marginBottom: '15px', fontSize: '14px', color: '#555', textAlign: 'right' }}>
              Subtotal: <strong>Rp {(jumlah * hargaSatuan).toLocaleString('id-ID')}</strong>
            </div>
          )}

          <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isLoading ? 'Menyimpan...' : 'Simpan Manual'}
          </button>
        </form>
      </div>

    </div>
  )
}

export default App