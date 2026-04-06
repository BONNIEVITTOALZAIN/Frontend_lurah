import { useState, useEffect, useRef } from 'react';
import { FileText, Download, Printer, Filter, X, Mail, Send, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { SuratMasukService } from '../../Services/suratMasukService'; 
import { SuratKeluarService } from '../../Services/suratKeluarService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


export default function Laporan() {
  const [activeTab, setActiveTab] = useState('masuk'); 
  const [suratMasuk, setSuratMasuk] = useState([]);
  const [suratKeluar, setSuratKeluar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  
  const [filters, setFilters] = useState({
    tanggalMulai: '',
    tanggalAkhir: '',
    kategori: '',
    keyword: ''
  });

  const [tahunRekap, setTahunRekap] = useState(new Date().getFullYear());

  const printRef = useRef();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [responseMasuk, responseKeluar] = await Promise.all([
        SuratMasukService.getAll(),
        SuratKeluarService.getAll()
      ]);

      if (responseMasuk.data.success) {
        setSuratMasuk(responseMasuk.data.data);
      }
      if (responseKeluar.data.success) {
        setSuratKeluar(responseKeluar.data.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterData = (data) => {
    return data.filter(item => {
      const tanggalItem = new Date(item.tanggal_surat);
      const tanggalMulai = filters.tanggalMulai ? new Date(filters.tanggalMulai) : null;
      const tanggalAkhir = filters.tanggalAkhir ? new Date(filters.tanggalAkhir) : null;

      const matchTanggal = (!tanggalMulai || tanggalItem >= tanggalMulai) && 
                          (!tanggalAkhir || tanggalItem <= tanggalAkhir);
      
      const matchKategori = !filters.kategori || item.kategori === filters.kategori;
      
      const matchKeyword = !filters.keyword || 
        item.nomor_surat.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        item.perihal.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        (item.pengirim && item.pengirim.toLowerCase().includes(filters.keyword.toLowerCase())) ||
        (item.tujuan && item.tujuan.toLowerCase().includes(filters.keyword.toLowerCase()));

      return matchTanggal && matchKategori && matchKeyword;
    });
  };

  const filteredSuratMasuk = filterData(suratMasuk);
  const filteredSuratKeluar = filterData(suratKeluar);

  const currentData = activeTab === 'masuk' ? filteredSuratMasuk : 
                      activeTab === 'keluar' ? filteredSuratKeluar : [];

  const totalPages = Math.ceil(currentData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = currentData.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportExcel = () => {
  const dataToExport = currentData.map((item, index) => ({
    No: index + 1,
    'Nomor Surat': item.nomor_surat,
    Tanggal: new Date(item.tanggal_surat).toLocaleDateString('id-ID'),
    ...(activeTab === 'masuk'
      ? { Pengirim: item.pengirim }
      : { Tujuan: item.tujuan }),
    Perihal: item.perihal,
    Sifat: item.sifat,
    Keterangan: item.keterangan || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    activeTab === 'masuk' ? 'Surat Masuk' : 'Surat Keluar'
  );

  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  });

  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const date = new Date().toISOString().split('T')[0];
  const filename =
    activeTab === 'masuk'
      ? `Surat-Masuk-${date}.xlsx`
      : `Surat-Keluar-${date}.xlsx`;

  saveAs(blob, filename);
};


  const handleExportPDF = async () => {
  try {
    setExportingPDF(true);

    const element = printRef.current;
    const clonedElement = element.cloneNode(true);

    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '210mm';
    container.style.background = 'white';

    document.body.appendChild(container);
    container.appendChild(clonedElement);

    clonedElement.querySelectorAll('.print\\:hidden').forEach(el => el.remove());

    clonedElement.querySelectorAll('.print\\:block').forEach(el => {
      el.style.display = 'block';
    });

    await new Promise(resolve => setTimeout(resolve, 300));
    clonedElement.querySelectorAll('*').forEach(el => {
      el.style.color = '#000';
      el.style.backgroundColor = '#fff';
      el.style.borderColor = '#000';
    });

    const canvas = await html2canvas(clonedElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      foreignObjectRendering: false
    });

    document.body.removeChild(container);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    const date = new Date().toISOString().split('T')[0];
    const title =
      activeTab === 'masuk'
        ? 'Surat-Masuk'
        : activeTab === 'keluar'
        ? 'Surat-Keluar'
        : `Rekapitulasi-${tahunRekap}`;

    pdf.save(`Laporan-${title}-${date}.pdf`);
  } catch (err) {
    console.error(err);
    alert('Gagal membuat PDF');
  } finally {
    setExportingPDF(false);
  }
};


  const resetFilter = () => {
    setFilters({
      tanggalMulai: '',
      tanggalAkhir: '',
      kategori: '',
      keyword: ''
    });
  };

  const getRekapitulasiData = () => {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    return months.map((bulan, index) => {
      const suratMasukCount = suratMasuk.filter(item => {
        const date = new Date(item.tanggal_surat);
        return date.getFullYear() === tahunRekap && date.getMonth() === index;
      }).length;

      const suratKeluarCount = suratKeluar.filter(item => {
        const date = new Date(item.tanggal_surat);
        return date.getFullYear() === tahunRekap && date.getMonth() === index;
      }).length;

      return {
        no: index + 1,
        bulan,
        suratMasuk: suratMasukCount,
        suratKeluar: suratKeluarCount
      };
    });
  };

  const rekapData = getRekapitulasiData();
  const totalSuratMasuk = rekapData.reduce((sum, item) => sum + item.suratMasuk, 0);
  const totalSuratKeluar = rekapData.reduce((sum, item) => sum + item.suratKeluar, 0);

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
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

  return (
    <div className="h-screen bg-gray-50 p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 print:hidden">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Laporan Surat</h1>
          <p className="text-gray-600">Laporan surat masuk dan keluar dengan rekapitulasi</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm mb-6 print:hidden overflow-x-auto">
          <div className="flex border-b border-gray-200 min-w-max">
            <button
              onClick={() => setActiveTab('masuk')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-semibold transition-colors ${
                activeTab === 'masuk'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
              Surat Masuk
            </button>
            <button
              onClick={() => setActiveTab('keluar')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-semibold transition-colors ${
                activeTab === 'keluar'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
              Surat Keluar
            </button>
            <button
              onClick={() => setActiveTab('rekapitulasi')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-semibold transition-colors ${
                activeTab === 'rekapitulasi'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              Rekapitulasi
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 print:hidden">
          {activeTab === 'rekapitulasi' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-gray-700" />
                <h3 className="font-semibold text-gray-800">Filter</h3>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tahun <span className="text-red-500">*</span>
                </label>
                <select
                  value={tahunRekap}
                  onChange={(e) => setTahunRekap(Number(e.target.value))}
                  className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {[...Array(10)].map((_, i) => {
                    const year = new Date().getFullYear() - i;
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                  disabled={exportingPDF}
                >
                  <Download className="w-5 h-5" />
                  {exportingPDF ? 'Membuat PDF...' : 'Export PDF'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <button
                  onClick={() => setShowFilter(!showFilter)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Filter className="w-5 h-5" />
                  Filter
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={handleExportExcel}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Export Excel
                  </button>
                </div>
              </div>

              {showFilter && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tanggal Mulai
                      </label>
                      <input
                        type="date"
                        value={filters.tanggalMulai}
                        onChange={(e) => setFilters({...filters, tanggalMulai: e.target.value})}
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
                        onChange={(e) => setFilters({...filters, tanggalAkhir: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pencarian
                      </label>
                      <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) => setFilters({...filters, keyword: e.target.value})}
                        placeholder="Nomor, perihal..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={resetFilter}
                      className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      <X className="w-4 h-4" />
                      Reset Filter
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div ref={printRef} className="bg-white rounded-lg shadow-sm print:shadow-none">
          {activeTab === 'rekapitulasi' ? (
            <>
              <div className="hidden print:block p-8 border-b border-gray-300">
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold mb-2">REKAPITULASI DATA SURAT TAHUN {tahunRekap}</h1>
                </div>
              </div>

              <div className="p-6 print:p-8">
                <div className="flex items-center gap-2 mb-6 print:hidden">
                  <FileText className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-semibold text-gray-800">
                    Rekapitulasi Data Surat Tahun {tahunRekap}
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b-2 border-gray-300">
                        <th className="px-4 py-3 text-center font-semibold text-gray-700 border border-gray-300">No.</th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-700 border border-gray-300">Bulan</th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-700 border border-gray-300">Surat Masuk</th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-700 border border-gray-300">Surat Keluar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rekapData.map((item) => (
                        <tr key={item.no} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-center text-gray-900 border border-gray-300">{item.no}</td>
                          <td className="px-4 py-3 text-gray-900 border border-gray-300">{item.bulan}</td>
                          <td className="px-4 py-3 text-center text-gray-900 border border-gray-300">{item.suratMasuk}</td>
                          <td className="px-4 py-3 text-center text-gray-900 border border-gray-300">{item.suratKeluar}</td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-semibold">
                        <td colSpan="2" className="px-4 py-3 text-center text-gray-900 border border-gray-300">Total</td>
                        <td className="px-4 py-3 text-center text-gray-900 border border-gray-300">{totalSuratMasuk}</td>
                        <td className="px-4 py-3 text-center text-gray-900 border border-gray-300">{totalSuratKeluar}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="hidden print:block p-8 border-t border-gray-300">
                <div className="flex justify-between text-sm text-gray-600">
                  <div>
                    Dicetak pada: {new Date().toLocaleDateString('id-ID', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="hidden print:block p-8 border-b border-gray-300">
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold mb-2">LAPORAN {activeTab === 'masuk' ? 'SURAT MASUK' : 'SURAT KELUAR'}</h1>
                  {(filters.tanggalMulai || filters.tanggalAkhir) && (
                    <p className="text-sm text-gray-600 mt-2">
                      Periode: {filters.tanggalMulai || '...'} s/d {filters.tanggalAkhir || '...'}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-6 print:p-8 border-b border-gray-200">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <h2 className="text-xl font-bold text-gray-800">{activeTab === 'masuk' ? 'Surat Masuk' : 'Surat Keluar'}</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="text-sm text-gray-600 font-medium mb-1">Total Surat</div>
                    <div className="text-3xl font-bold text-gray-700">{currentData.length}</div>
                  </div>
                </div>
              </div>

              <div className="p-6 print:p-8">
                <div className="flex items-center gap-3 mb-4 print:hidden text-sm text-gray-700">
                  <span>Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, currentData.length)} dari {currentData.length} data</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    <option value={5}>5 per halaman</option>
                    <option value={10}>10 per halaman</option>
                    <option value={25}>25 per halaman</option>
                    <option value={50}>50 per halaman</option>
                    <option value={100}>100 per halaman</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">No</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Nomor Surat</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Tanggal</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                          {activeTab === 'masuk' ? 'Pengirim' : 'Tujuan'}
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Perihal</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Sifat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {loading ? (
                        [...Array(5)].map((_, i) => (
                          <tr key={i} className="animate-pulse border-b border-gray-100">
                            {[...Array(6)].map((_, j) => (
                              <td key={j} className="px-4 py-3">
                                <div className="h-4 bg-gray-200 rounded w-full"></div>
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : currentItems.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                            Tidak ada data
                          </td>
                        </tr>
                      ) : (
                        currentItems.map((item, index) => (
                          <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-gray-900">{indexOfFirstItem + index + 1}</td>
                            <td className="px-4 py-3 text-gray-900 font-medium">{item.nomor_surat}</td>
                            <td className="px-4 py-3 text-gray-900">
                              {new Date(item.tanggal_surat).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="px-4 py-3 text-gray-900">
                              {activeTab === 'masuk' ? item.pengirim : item.tujuan}
                            </td>
                            <td className="px-4 py-3 text-gray-900">{item.perihal}</td>
                            <td className="px-4 py-3 text-gray-900">{item.sifat}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {!loading && currentData.length > 0 && (
                  <div className="flex items-center justify-end gap-2 mt-6 print:hidden overflow-x-auto pb-4">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`p-2 rounded transition-colors ${
                        currentPage === 1
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-1">
                      {getPageNumbers().map((pageNum, index) => (
                        pageNum === '...' ? (
                          <span key={`ellipsis-${index}`} className="px-2 text-gray-500">
                            ...
                          </span>
                        ) : (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-9 h-9 rounded transition-colors ${
                              currentPage === pageNum
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      ))}
                    </div>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`p-2 rounded transition-colors ${
                        currentPage === totalPages
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="hidden print:block p-8 border-t border-gray-300">
                <div className="flex justify-between text-sm text-gray-600">
                  <div>
                    Dicetak pada: {new Date().toLocaleDateString('id-ID', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page {
            size: A4;
            margin: 1cm;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}