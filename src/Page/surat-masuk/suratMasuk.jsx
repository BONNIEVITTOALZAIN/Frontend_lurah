import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Trash2, Download, X, Upload, Edit, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';
import Select from 'react-select';
import { SuratMasukService } from '../../Services/suratMasukService';
import { UserService } from '../../services/userService';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SuratMasuk = () => {
  const [suratList, setSuratList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [filterKategori, setFilterKategori] = useState(searchParams.get('kategori') || '');

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (filterKategori) params.set('kategori', filterKategori);
    setSearchParams(params, { replace: true });
  }, [searchTerm, filterKategori, setSearchParams]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const role = sessionStorage.getItem("role");

  const [formData, setFormData] = useState({
    nomor_surat: '',
    pengirim: '',
    asal_instansi: '',
    email_pengirim: '',
    tanggal_surat: '',
    perihal: '',
    klasifikasi_surat: '',
    sifat: 'Sedang',
    keterangan: '',
    file: null
  });

  useEffect(() => {
    fetchSuratMasuk();
  }, []);

  const fetchSuratMasuk = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (filterKategori) params.kategori = filterKategori;

      const response = await SuratMasukService.getAll(params);
      if (response.data.success) {
        setSuratList(response.data.data);
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Gagal memuat data surat masuk'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDetail = (id) => {
    navigate(`/surat-masuk/${id}`);
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        Swal.fire({
          icon: 'error',
          title: 'File Tidak Valid',
          text: 'Hanya file PDF yang diperbolehkan'
        });
        e.target.value = '';
        return;
      }
      if (file.size > 2048 * 1024) {
        Swal.fire({
          icon: 'error',
          title: 'File Terlalu Besar',
          text: 'Ukuran file maksimal 2MB'
        });
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
      setFormData(prev => ({
        ...prev,
        file: file
      }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.nomor_surat || !formData.pengirim || !formData.tanggal_surat || !formData.perihal || !formData.file) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Tidak Lengkap',
        text: 'Mohon lengkapi semua field yang wajib diisi (Nomor Surat, Pengirim, Tanggal, Perihal, dan File)'
      });
      return;
    }

    try {
      setLoading(true);
      const formDataToSend = new FormData();

      formDataToSend.append('nomor_surat', formData.nomor_surat);
      formDataToSend.append('pengirim', formData.pengirim);
      formDataToSend.append('tanggal_surat', formData.tanggal_surat);
      formDataToSend.append('perihal', formData.perihal);
      formDataToSend.append('file', formData.file);

      if (formData.asal_instansi) formDataToSend.append('asal_instansi', formData.asal_instansi);
      if (formData.email_pengirim) formDataToSend.append('email_pengirim', formData.email_pengirim);
      if (formData.klasifikasi_surat) formDataToSend.append('klasifikasi_surat', formData.klasifikasi_surat);
      if (formData.sifat) formDataToSend.append('sifat', formData.sifat);
      if (formData.keterangan) formDataToSend.append('keterangan', formData.keterangan);

      const response = await SuratMasukService.create(formDataToSend);

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Berhasil',
          text: response.data.message || 'Surat masuk berhasil ditambahkan',
          timer: 2000,
          showConfirmButton: false
        });
        setShowForm(false);
        resetForm();
        fetchSuratMasuk();
      }
    } catch (error) {
      console.error('Error:', error);

      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorMessages = Object.values(errors).flat().join('\n');
        Swal.fire({
          icon: 'error',
          title: 'Validasi Error',
          text: errorMessages,
          confirmButtonText: 'OK'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Gagal menambahkan surat masuk. Pastikan semua data sudah benar.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, nomorSurat) => {
    const result = await Swal.fire({
      title: 'Konfirmasi Hapus',
      text: `Apakah Anda yakin ingin menghapus surat ${nomorSurat}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const response = await SuratMasukService.delete(id);
        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Terhapus!',
            text: response.data.message || 'Surat berhasil dihapus',
            timer: 2000,
            showConfirmButton: false
          });
          fetchSuratMasuk();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Gagal menghapus surat'
        });
      }
    }
  };

  const handleDownload = async (id, nomorSurat) => {
    try {
      const response = await SuratMasukService.downloadFile(id);

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${nomorSurat}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'File berhasil diunduh',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Gagal mengunduh file'
      });
    }
  };

  const resetForm = () => {
    setFormData({
      nomor_surat: '',
      pengirim: '',
      asal_instansi: '',
      email_pengirim: '',
      tanggal_surat: '',
      perihal: '',
      klasifikasi_surat: '',
      sifat: 'Sedang',
      keterangan: '',
      unit_penerima_id: '',
      file: null
    });
    setSelectedFile(null);
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  const filteredSurat = useMemo(() => {
    return suratList.filter(surat => {
      const matchSearch = surat.nomor_surat?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        surat.pengirim?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        surat.perihal?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchKategori = !filterKategori || surat.klasifikasi_surat === filterKategori;
      return matchSearch && matchKategori;
    });
  }, [suratList, searchTerm, filterKategori]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSurat = filteredSurat.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSurat.length / itemsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  const SkeletonTableRow = () => (
    <tr className="animate-pulse">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-gray-300 rounded w-full"></div>
        </td>
      ))}
    </tr>
  );


  useEffect(() => {
    setCurrentPage(1);
    const delayDebounceFn = setTimeout(() => {
      fetchSuratMasuk();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, filterKategori]);

  return (
    <div className="h-screen bg-gray-100 p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Surat Masuk</h1>
          <p className="text-gray-600 mt-1">Kelola dan arsipkan surat masuk</p>
        </div>

        {/* Card Tambah Surat */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Tambah Surat Masuk Baru</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition w-full sm:w-auto"
            >
              <Plus size={20} />
              Tambah Surat
            </button>
          </div>

          {showForm && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nomor Surat */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Surat <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nomor_surat"
                    value={formData.nomor_surat}
                    onChange={handleInputChange}
                    placeholder="Contoh: 001/SM/2024"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Tanggal Surat */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal Surat <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="tanggal_surat"
                    value={formData.tanggal_surat}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Pengirim */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pengirim <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="pengirim"
                    value={formData.pengirim}
                    onChange={handleInputChange}
                    placeholder="Nama instansi/perorangan"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Asal Instansi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Asal Instansi
                  </label>
                  <input
                    type="text"
                    name="asal_instansi"
                    value={formData.asal_instansi}
                    onChange={handleInputChange}
                    placeholder="Nama instansi/organisasi"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Email Pengirim */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Pengirim
                  </label>
                  <input
                    type="email"
                    name="email_pengirim"
                    value={formData.email_pengirim}
                    onChange={handleInputChange}
                    placeholder="Email yang bisa dihubungi"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Kategori */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="klasifikasi_surat"
                    value={formData.klasifikasi_surat}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Undangan">Undangan</option>
                    <option value="Pemberitahuan">Pemberitahuan</option>
                    <option value="Permohonan">Permohonan</option>
                    <option value="Edaran">Edaran</option>
                    <option value="Keputusan">Keputusan</option>
                  </select>
                </div>

                {/* Prioritas */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prioritas
                  </label>
                  <select
                    name="sifat"
                    value={formData.sifat}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="Biasa">Biasa</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Penting">Penting</option>
                    <option value="Sangat Penting">Sangat Penting</option>
                  </select>
                </div>

                {/* Perihal */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Perihal <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="perihal"
                    value={formData.perihal}
                    onChange={handleInputChange}
                    placeholder="Ringkasan isi surat"
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Keterangan */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Keterangan <label className="text-gray-400 font-normal">( Opsional )</label>
                  </label>
                  <textarea
                    name="keterangan"
                    value={formData.keterangan}
                    onChange={handleInputChange}
                    placeholder="Keterangan isi surat"
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Upload Dokumen */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload Dokumen <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                      <p className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : 'Klik untuk upload file'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">PDF, DOC, DOCX (Max 10MB)</p>
                    </label>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm"
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm disabled:opacity-50"
                >
                  <Upload size={16} />
                  {loading ? 'Menyimpan...' : 'Simpan & Upload'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Card Daftar Surat */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Daftar Surat Masuk</h2>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Cari surat..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                />
              </div>
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
              >
                <option value="">Semua Kategori</option>
                <option value="Undangan">Undangan</option>
                <option value="Pemberitahuan">Pemberitahuan</option>
                <option value="Permohonan">Permohonan</option>
                <option value="Edaran">Edaran</option>
                <option value="Keputusan">Keputusan</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading && suratList.length === 0 ? (
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    {[...Array(7)].map((_, i) => (
                      <th key={i} className="px-6 py-3 text-left">
                        <div className="h-4 bg-gray-300 rounded w-24"></div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {[...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {[...Array(7)].map((_, j) => (
                        <td key={j} className="px-6 py-4">
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : filteredSurat.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Tidak ada data surat masuk</p>
              </div>
            ) : (
              <>
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NO. SURAT</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TANGGAL</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PENGIRIM</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PERIHAL</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">KATEGORI</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentSurat.map((surat) => (
                      <tr key={surat.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{surat.nomor_surat}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(surat.tanggal_surat).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{surat.pengirim}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{surat.perihal}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {surat.klasifikasi_surat || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {(() => {
                            switch (surat.status) {
                              case 'draft':
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                    Draft
                                  </span>
                                );
                              case 'diproses':
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                    Diproses
                                  </span>
                                );
                              case 'selesai':
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                    Selesai
                                  </span>
                                );
                              case 'ditolak':
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                    Ditolak
                                  </span>
                                );
                              case 'ditindaklanjuti':
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                    Ditindaklanjuti
                                  </span>
                                );
                              default:
                                return (
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                    Draft
                                  </span>
                                );
                            }
                          })()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            {surat.file_path && (
                              <button
                                onClick={() => handleDownload(surat.id, surat.nomor_surat)}
                                className="text-blue-600 hover:text-blue-900"
                                title="Download"
                              >
                                <Download size={18} />
                              </button>
                            )}
                            {role?.toLowerCase() === 'admin' && (
                              <button
                                onClick={() => handleDelete(surat.id, surat.nomor_surat)}
                                className="text-red-600 hover:text-red-900"
                                title="Hapus"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                            <button
                              onClick={() => handleDetail(surat.id)}
                              className="text-green-600 hover:text-green-900"
                              title="Detail"
                            >
                              <Edit size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left w-full lg:w-auto">
                    <span className="text-sm text-gray-700">
                      Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredSurat.length)} dari {filteredSurat.length} data
                    </span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto"
                    >
                      <option value={5}>5 per halaman</option>
                      <option value={10}>10 per halaman</option>
                      <option value={25}>25 per halaman</option>
                      <option value={50}>50 per halaman</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-center space-x-1 sm:space-x-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="flex items-center space-x-1">
                      {getPageNumbers().map((number, index) => (
                        <button
                          key={index}
                          onClick={() => typeof number === 'number' && paginate(number)}
                          disabled={number === '...'}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${currentPage === number
                              ? 'bg-blue-600 text-white'
                              : number === '...'
                                ? 'text-gray-400 cursor-default'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                          {number}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuratMasuk;