import { useState, useEffect } from 'react';
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';
import { ActivityLogService } from '../../Services/activityLogService';



const ActivityLogManagement = () => {
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    loadActivityLogs();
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

  const loadActivityLogs = async () => {
    setLoading(true);
    try {
      const response = await ActivityLogService.getAll();
      if (response.data.success) {
        setActivityLogs(response.data.data);
      } else {
        showNotification('Gagal memuat log aktivitas', 'error');
      }
    } catch (error) {
      console.error('Error loading activity logs:', error);
      showNotification('Terjadi kesalahan saat memuat data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClearLogs = async () => {
    const result = await Swal.fire({
      title: 'Hapus semua log?',
      text: 'Semua log aktivitas akan dihapus permanen!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, hapus',
      cancelButtonText: 'Batal'
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const response = await ActivityLogService.clear();
      if (response.data.success) {
        showNotification(response.data.message, 'success');
        setActivityLogs([]);
        setCurrentPage(1);
      } else {
        showNotification('Gagal menghapus log aktivitas', 'error');
      }
    } catch (error) {
      console.error('Error clearing logs:', error);
      showNotification('Terjadi kesalahan saat menghapus log', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = activityLogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(activityLogs.length / itemsPerPage);

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
    } else {
      if (currentPage <= 3) {
        pageNumbers.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1, '...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(
          1,
          '...',
          currentPage - 1,
          currentPage,
          currentPage + 1,
          '...',
          totalPages
        );
      }
    }

    return pageNumbers;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Log Aktivitas</h2>

        <button
          onClick={handleClearLogs}
          disabled={loading || activityLogs.length === 0}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-4 h-4" />
          Hapus Semua Log
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="space-y-3 p-4">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse border-l-2 border-gray-200 pl-3 py-2">
                <div className="flex items-start gap-3">
                  <div className="h-4 bg-gray-200 rounded w-20 mt-0.5"></div>
                  <div className="h-5 bg-gray-200 rounded w-16"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="space-y-1">
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/5"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : activityLogs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Tidak ada log aktivitas
            </div>
          ) : (
            currentLogs.map((log) => (
              <div
                key={log.id}
                className="font-mono text-sm border-l-2 border-gray-300 pl-3 py-2 hover:border-blue-500 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span className="text-gray-400 text-xs mt-0.5">
                    {formatDate(log.created_at)}
                  </span>

                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      log.action === 'CREATE'
                        ? 'bg-green-100 text-green-700'
                        : log.action === 'UPDATE'
                        ? 'bg-blue-100 text-blue-700'
                        : log.action === 'DELETE'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {log.action}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900">{log.description}</p>
                    <div className="text-xs text-gray-500 mt-1 space-y-0.5">
                      <p>user: {log.user?.name || 'system'}</p>
                      <p>ip: {log.ip_address}</p>
                      <p className="truncate">agent: {log.user_agent}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {activityLogs.length > 0 && (
          <div className="flex items-center justify-between px-4 py-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">
                Menampilkan {indexOfFirstItem + 1} -{' '}
                {Math.min(indexOfLastItem, activityLogs.length)} dari{' '}
                {activityLogs.length} data
              </span>

              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5 / halaman</option>
                <option value={10}>10 / halaman</option>
                <option value={25}>25 / halaman</option>
                <option value={50}>50 / halaman</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="p-2 border rounded-lg disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {getPageNumbers().map((number, index) => (
                <button
                  key={index}
                  onClick={() => typeof number === 'number' && paginate(number)}
                  disabled={number === '...'}
                  className={`px-3 py-1 rounded-lg text-sm ${
                    currentPage === number
                      ? 'bg-blue-600 text-white'
                      : number === '...'
                      ? 'text-gray-400 cursor-default'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  {number}
                </button>
              ))}

              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="p-2 border rounded-lg disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogManagement;
