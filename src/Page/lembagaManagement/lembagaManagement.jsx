import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { Building2, Upload, X } from 'lucide-react';
import { LembagaService } from '../../Services/lembagaService';

const LembagaManagement = () => {
  const [loading, setLoading] = useState(false);
  const [lembaga, setLembaga] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    nama_lembaga: '',
    email: '',
    alamat: '',
    telepon: '',
    website: '',
    kota: '',
    provinsi: '',
    kepala_kantor: '',
    nip_kepala_kantor: '',
    jabatan: '',
    tahun: new Date().getFullYear().toString(),
    logo: null
  });

  useEffect(() => {
    loadLembaga();
  }, []);

  const showNotification = (message, type = 'success') => {
    Swal.fire({
      icon: type,
      title: type === 'success' ? 'Berhasil!' : 'Gagal!',
      text: message,
      timer: 3000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  };

  // Fungsi untuk decode base64 ke gambar
  const decodeBase64Image = (base64String) => {
    // Jika sudah memiliki prefix data:image, return langsung
    if (base64String.startsWith('data:image')) {
      return base64String;
    }
    // Jika hanya base64 string tanpa prefix, tambahkan prefix
    return `data:image/png;base64,${base64String}`;
  };

  const loadLembaga = async () => {
    setLoading(true);
    try {
      const response = await LembagaService.getAll();
      if (response.data.success && response.data.data.length > 0) {
        const data = response.data.data[0];
        setLembaga(data);
        setFormData({
          nama_lembaga: data.nama_lembaga || '',
          email: data.email || '',
          alamat: data.alamat || '',
          telepon: data.telepon || '',
          website: data.website || '',
          kota: data.kota || '',
          provinsi: data.provinsi || '',
          kepala_kantor: data.kepala_kantor || '',
          nip_kepala_kantor: data.nip_kepala_kantor || '',
          jabatan: data.jabatan || '',
          tahun: data.tahun || new Date().getFullYear().toString(),
          logo: null
        });
        // Decode base64 untuk preview
        if (data.logo) {
          setLogoPreview(decodeBase64Image(data.logo));
        }
      }
    } catch (error) {
      console.error('Error loading lembaga:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showNotification('File harus berupa gambar', 'error');
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        showNotification('Ukuran file maksimal 2MB', 'error');
        return;
      }

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setFormData({ ...formData, logo: base64String });
        setLogoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setFormData({ ...formData, logo: null });
    setLogoPreview(lembaga?.logo ? decodeBase64Image(lembaga.logo) : null);
    // Reset file input
    const fileInput = document.getElementById('logo-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.nama_lembaga || !formData.email || !formData.alamat || 
        !formData.telepon || !formData.kota || !formData.provinsi ||
        !formData.kepala_kantor || !formData.nip_kepala_kantor || 
        !formData.jabatan || !formData.tahun) {
      showNotification('Mohon lengkapi semua field yang wajib diisi', 'error');
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showNotification('Format email tidak valid', 'error');
      return;
    }

    // Validate tahun (4 digits)
    if (formData.tahun.length !== 4 || isNaN(formData.tahun)) {
      showNotification('Tahun harus berisi 4 digit angka', 'error');
      return;
    }

    setLoading(true);
    try {
      // Siapkan data untuk dikirim
      const submitData = {
        nama_lembaga: formData.nama_lembaga,
        email: formData.email,
        alamat: formData.alamat,
        telepon: formData.telepon,
        website: formData.website || '',
        kota: formData.kota,
        provinsi: formData.provinsi,
        kepala_kantor: formData.kepala_kantor,
        nip_kepala_kantor: formData.nip_kepala_kantor,
        jabatan: formData.jabatan,
        tahun: formData.tahun
      };

      // Tambahkan logo base64 jika ada perubahan
      if (formData.logo) {
        // Kirim base64 string (bisa dengan atau tanpa prefix data:image)
        submitData.logo = formData.logo;
      }

      let response;
      if (lembaga) {
        response = await LembagaService.update(lembaga.id, submitData);
      } else {
        response = await LembagaService.create(submitData);
      }

      if (response.data.success) {
        showNotification(response.data.message);
        loadLembaga();
      } else {
        showNotification(response.data.message || 'Terjadi kesalahan', 'error');
      }
    } catch (error) {
      console.error('Error saving lembaga:', error);
      const errorMessage = error.response?.data?.message || 'Gagal menyimpan data lembaga';
      showNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !lembaga) {
    return (
      <div className="max-w-4xl mx-auto animate-pulse">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
          <div className="h-8 bg-gray-200 rounded w-64"></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="grid grid-cols-3 items-start gap-4">
              <div className="h-4 bg-gray-200 rounded w-24 pt-2"></div>
              <div className="col-span-2 h-10 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <Building2 className="w-8 h-8 text-orange-600" />
        <h2 className="text-2xl font-bold text-gray-900">Pengaturan Lembaga</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="space-y-6">
          {/* Nama Instansi */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Nama Instansi <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.nama_lembaga}
                onChange={(e) => setFormData({ ...formData, nama_lembaga: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan nama instansi"
              />
            </div>
          </div>

          {/* Alamat */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Alamat <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <textarea
                value={formData.alamat}
                onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                placeholder="Masukkan alamat lengkap"
              />
            </div>
          </div>

          {/* Kota */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Kota <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.kota}
                onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan kota"
              />
            </div>
          </div>

          {/* Provinsi */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Provinsi <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.provinsi}
                onChange={(e) => setFormData({ ...formData, provinsi: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan provinsi"
              />
            </div>
          </div>

          {/* Telepon */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Telepon <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.telepon}
                onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan nomor telepon"
              />
            </div>
          </div>

          {/* Email */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan email"
              />
            </div>
          </div>

          {/* Website */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Website
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan website (opsional)"
              />
            </div>
          </div>

          {/* Kepala Kantor */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Kepala Kantor <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.kepala_kantor}
                onChange={(e) => setFormData({ ...formData, kepala_kantor: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan nama kepala kantor"
              />
            </div>
          </div>

          {/* NIP Kepala Kantor */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              NIP Kepala Kantor <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.nip_kepala_kantor}
                onChange={(e) => setFormData({ ...formData, nip_kepala_kantor: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan NIP kepala kantor"
              />
            </div>
          </div>

          {/* Jabatan */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Jabatan <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.jabatan}
                onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan jabatan"
              />
            </div>
          </div>

          {/* Tahun */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Tahun <span className="text-red-500">*</span>
            </label>
            <div className="col-span-2">
              <input
                type="text"
                value={formData.tahun}
                onChange={(e) => setFormData({ ...formData, tahun: e.target.value })}
                maxLength={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Masukkan tahun (4 digit)"
              />
            </div>
          </div>

          {/* Logo */}
          <div className="grid grid-cols-3 items-start gap-4">
            <label className="text-sm text-gray-700 pt-2">
              Logo
            </label>
            <div className="col-span-2">
              {logoPreview ? (
                <div className="relative inline-block">
                  <div className="w-32 h-32 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
                    <img 
                      src={logoPreview} 
                      alt="Logo Preview" 
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  {formData.logo && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                  <Building2 className="w-12 h-12 text-gray-400" />
                </div>
              )}
              
              <div className="mt-3">
                <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Upload className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">Upload Logo</span>
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Format: JPG, PNG, GIF (Max. 2MB)
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-start pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <span>{loading ? 'Menyimpan...' : 'Ubah'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LembagaManagement;