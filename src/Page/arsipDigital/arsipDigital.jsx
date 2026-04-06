import { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Download, Eye, FileText, Calendar, User, Mail, Send, X, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { SuratMasukService } from '../../Services/suratMasukService';
import { SuratKeluarService } from '../../Services/suratKeluarService';
import Swal from 'sweetalert2';
import { useSearchParams } from 'react-router-dom';

export default function ArsipDigital() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [showFilter, setShowFilter] = useState(false);
  const [arsipData, setArsipData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [filters, setFilters] = useState({
    jenisSurat: searchParams.get('jenisSurat') || 'semua',
    tanggalMulai: searchParams.get('tanggalMulai') || '',
    tanggalAkhir: searchParams.get('tanggalAkhir') || '',
    sifat: searchParams.get('sifat') || '',
    status: searchParams.get('status') || ''
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (filters.jenisSurat && filters.jenisSurat !== 'semua') params.set('jenisSurat', filters.jenisSurat);
    if (filters.tanggalMulai) params.set('tanggalMulai', filters.tanggalMulai);
    if (filters.tanggalAkhir) params.set('tanggalAkhir', filters.tanggalAkhir);
    if (filters.sifat) params.set('sifat', filters.sifat);
    if (filters.status) params.set('status', filters.status);

    setSearchParams(params, { replace: true });
  }, [searchQuery, filters, setSearchParams]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchArsip();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, filters]);



  const fetchArsip = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (filters.tanggalMulai) params.tanggalMulai = filters.tanggalMulai;
      if (filters.tanggalAkhir) params.tanggalAkhir = filters.tanggalAkhir;
      if (filters.sifat) params.sifat = filters.sifat;
      if (filters.status) params.status = filters.status;

      const [responseMasuk, responseKeluar] = await Promise.all([
        filters.jenisSurat !== 'keluar' ? SuratMasukService.getAll(params) : { data: { success: true, data: [] } },
        filters.jenisSurat !== 'masuk' ? SuratKeluarService.getAll(params) : { data: { success: true, data: [] } }
      ]);

      const dataArsip = [];

      if (responseMasuk.data.success) {
        const suratMasuk = responseMasuk.data.data.map(item => ({
          ...item,
          jenis: 'masuk',
          jenisLabel: 'Surat Masuk'
        }));
        dataArsip.push(...suratMasuk);
      }

      if (responseKeluar.data.success) {
        const suratKeluar = responseKeluar.data.data.map(item => ({
          ...item,
          jenis: 'keluar',
          jenisLabel: 'Surat Keluar'
        }));
        dataArsip.push(...suratKeluar);
      }

      // Sort by date descending
      dataArsip.sort((a, b) => new Date(b.tanggal_surat) - new Date(a.tanggal_surat));

      setArsipData(dataArsip);
    } catch (error) {
      console.error('Error fetching arsip:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    let result = [...arsipData];

    // Filter by search query
    if (searchQuery) {
      result = result.filter(item =>
        item.nomor_surat.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.perihal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.pengirim && item.pengirim.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.tujuan && item.tujuan.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by jenis surat
    if (filters.jenisSurat !== 'semua') {
      result = result.filter(item => item.jenis === filters.jenisSurat);
    }

    // Filter by date range
    if (filters.tanggalMulai) {
      result = result.filter(item =>
        new Date(item.tanggal_surat) >= new Date(filters.tanggalMulai)
      );
    }

    if (filters.tanggalAkhir) {
      result = result.filter(item =>
        new Date(item.tanggal_surat) <= new Date(filters.tanggalAkhir)
      );
    }

    // Filter by sifat
    if (filters.sifat) {
      result = result.filter(item => item.sifat === filters.sifat);
    }

    return result;
  }, [arsipData, searchQuery, filters]);

  const resetFilters = () => {
    setFilters({
      jenisSurat: 'semua',
      tanggalMulai: '',
      tanggalAkhir: '',
      sifat: '',
      status: ''
    });
    setSearchQuery('');
  };

  const handleViewDocument = (doc) => {
    setSelectedDocument(doc);
  };

  const handleDownload = async (doc) => {
    try {
      let response;
      if (doc.jenis === 'masuk') {
        response = await SuratMasukService.downloadFile(doc.id);
      } else {
        response = await SuratKeluarService.downloadFile(doc.id);
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${doc.nomor_surat}.pdf`);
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

  const closeModal = () => {
    setSelectedDocument(null);
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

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

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters]);

  return (
    <div className="h-screen bg-gray-50 p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Arsip Digital</h1>
          <p className="text-gray-600">Pencarian dan pengelolaan arsip surat digital</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor surat, perihal, pengirim, atau tujuan..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilter(!showFilter)}
              className="flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Filter className="w-5 h-5" />
              Filter
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Filter Panel */}
          {showFilter && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jenis Surat
                  </label>
                  <select
                    value={filters.jenisSurat}
                    onChange={(e) => setFilters({ ...filters, jenisSurat: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="semua">Semua Jenis</option>
                    <option value="masuk">Surat Masuk</option>
                    <option value="keluar">Surat Keluar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    value={filters.tanggalMulai}
                    onChange={(e) => setFilters({ ...filters, tanggalMulai: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal Akhir
                  </label>
                  <input
                    type="date"
                    value={filters.tanggalAkhir}
                    onChange={(e) => setFilters({ ...filters, tanggalAkhir: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sifat
                  </label>
                  <input
                    type="text"
                    value={filters.sifat}
                    onChange={(e) => setFilters({ ...filters, sifat: e.target.value })}
                    placeholder="Pilih sifat..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Reset Filter
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Menampilkan <span className="font-semibold text-gray-900">{indexOfFirstItem + 1}</span> - <span className="font-semibold text-gray-900">{Math.min(indexOfLastItem, filteredData.length)}</span> dari{' '}
              <span className="font-semibold text-gray-900">{filteredData.length}</span> arsip
            </p>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {[...Array(6)].map((_, i) => (
                      <th key={i} className="px-6 py-4 text-left">
                        <div className="h-4 bg-gray-300 rounded w-24 animate-pulse"></div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {[...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-48"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-36"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                          <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada arsip ditemukan</h3>
              <p className="text-gray-500">Coba ubah kriteria pencarian atau filter Anda</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Jenis
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Nomor Surat
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Perihal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Pengirim/Tujuan
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.map((item) => (
                    <tr key={`${item.jenis}-${item.id}`} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${item.jenis === 'masuk'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                            }`}
                        >
                          {item.jenis === 'masuk' ? (
                            <>
                              <Mail className="w-3 h-3" />
                              Masuk
                            </>
                          ) : (
                            <>
                              <Send className="w-3 h-3" />
                              Keluar
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{item.nomor_surat}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={item.perihal}>
                          {item.perihal}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {new Date(item.tanggal_surat).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User className="w-4 h-4 text-gray-400 shrink-0" />
                          <span className="truncate max-w-xs" title={item.jenis === 'masuk' ? item.pengirim : item.tujuan}>
                            {item.jenis === 'masuk' ? item.pengirim : item.tujuan}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewDocument(item)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Lihat Detail"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDownload(item)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Download"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-200 p-2 sm:p-4">
                <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left w-full lg:w-auto mt-2">
                  <span className="text-sm text-gray-700 ">
                    Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredData.length)} dari {filteredData.length} data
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
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Detail Arsip</h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Surat</label>
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${selectedDocument.jenis === 'masuk'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                      }`}
                  >
                    {selectedDocument.jenisLabel}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Surat</label>
                  <p className="text-gray-900">{selectedDocument.nomor_surat}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Surat</label>
                  <p className="text-gray-900">
                    {new Date(selectedDocument.tanggal_surat).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {selectedDocument.jenis === 'masuk' ? 'Pengirim' : 'Tujuan'}
                  </label>
                  <p className="text-gray-900">
                    {selectedDocument.jenis === 'masuk' ? selectedDocument.pengirim : selectedDocument.tujuan}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Perihal</label>
                  <p className="text-gray-900">{selectedDocument.perihal}</p>
                </div>

                {selectedDocument.sifat && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sifat</label>
                    <p className="text-gray-900">{selectedDocument.sifat}</p>
                  </div>
                )}

                {selectedDocument.keterangan && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                    <p className="text-gray-900">{selectedDocument.keterangan}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => handleDownload(selectedDocument)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  Download Dokumen
                </button>
                <button
                  onClick={closeModal}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}