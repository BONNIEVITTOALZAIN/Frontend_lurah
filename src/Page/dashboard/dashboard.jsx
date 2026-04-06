import { useState, useEffect } from 'react';
import { Inbox, Send, Clock, Plus, Edit, Search, Download, File, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SuratMasukService } from '../../Services/suratMasukService';
import { SuratKeluarService } from '../../Services/suratKeluarService';
import { ActivityLogService } from '../../Services/activityLogService';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSuratMasuk: 0,
    suratMasukBulanIni: 0,
    totalSuratKeluar: 0,
    suratKeluarBulanIni: 0,
    dokumenterSimpan: 1,
    pendingReview: 0
  });
  const [activities, setActivities] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const role = sessionStorage.getItem('role');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const processMonthlyData = (suratMasukData, suratKeluarData) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Oct', 'Nov', 'Des'];
    const currentYear = new Date().getFullYear();

    const monthlyData = monthNames.map((month, index) => ({
      bulan: month,
      suratMasuk: 0,
      suratKeluar: 0
    }));

    suratMasukData.forEach(item => {
      const date = new Date(item.tanggal_surat || item.created_at);
      if (date.getFullYear() === currentYear) {
        const monthIndex = date.getMonth();
        monthlyData[monthIndex].suratMasuk++;
      }
    });

    suratKeluarData.forEach(item => {
      const date = new Date(item.tanggal_surat || item.created_at);
      if (date.getFullYear() === currentYear) {
        const monthIndex = date.getMonth();
        monthlyData[monthIndex].suratKeluar++;
      }
    });

    return monthlyData;
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [suratMasukResponse, suratKeluarResponse, activityLogsResponse] = await Promise.all([
        SuratMasukService.getAll(),
        SuratKeluarService.getAll(),
        ActivityLogService.getAll()
      ]);

      const suratMasukData = suratMasukResponse.data?.data || [];
      const suratKeluarData = suratKeluarResponse.data?.data || [];
      const activityLogsData = activityLogsResponse.data?.data || [];

      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      const suratMasukBulanIni = suratMasukData.filter(item => {
        const date = new Date(item.tanggal_surat || item.created_at);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length;

      const suratKeluarBulanIni = suratKeluarData.filter(item => {
        const date = new Date(item.tanggal_surat || item.created_at);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length;

      const pendingSuratMasuk = suratMasukData.filter(item => item.status === 'draft').length;
      const pendingSuratKeluar = suratKeluarData.filter(item => item.status === 'draft').length;
      const totalPending = pendingSuratMasuk + pendingSuratKeluar;

      setStats({
        totalSuratMasuk: suratMasukData.length,
        suratMasukBulanIni,
        totalSuratKeluar: suratKeluarData.length,
        suratKeluarBulanIni,
        dokumenterSimpan: suratMasukData.length + suratKeluarData.length,
        pendingReview: totalPending
      });

      const monthlyChartData = processMonthlyData(suratMasukData, suratKeluarData);
      setChartData(monthlyChartData);

      const sortedActivities = activityLogsData.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
      );
      setActivities(sortedActivities.slice(0, 5));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({
        totalSuratMasuk: 0,
        suratMasukBulanIni: 0,
        totalSuratKeluar: 0,
        suratKeluarBulanIni: 0,
        dokumenterSimpan: 0,
        pendingReview: 0
      });
      setActivities([]);
      setChartData([]);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const activityDate = new Date(date);
    const diffInMinutes = Math.floor((now - activityDate) / 60000);

    if (diffInMinutes < 1) {
      return 'Baru saja';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} menit yang lalu`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return hours === 1 ? '1 jam yang lalu' : `${hours} jam yang lalu`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return days === 1 ? '1 hari yang lalu' : `${days} hari yang lalu`;
    }
  };

  const getActivityIcon = (activity) => {
    const description = (activity.description || activity.activity || '').toLowerCase();

    if (description.includes('masuk') || description.includes('diterima')) {
      return { icon: Inbox, color: 'blue' };
    } else if (description.includes('keluar') || description.includes('dikirim')) {
      return { icon: Send, color: 'green' };
    } else if (description.includes('hapus') || description.includes('delete')) {
      return { icon: XCircle, color: 'red' };
    } else if (description.includes('update') || description.includes('edit') || description.includes('ubah')) {
      return { icon: Edit, color: 'yellow' };
    } else if (description.includes('approve') || description.includes('setuju')) {
      return { icon: CheckCircle, color: 'green' };
    } else if (description.includes('pending') || description.includes('review')) {
      return { icon: AlertCircle, color: 'orange' };
    } else {
      return { icon: FileText, color: 'gray' };
    }
  };

  const getActivityUser = (activity) => {
    return activity.user?.name || activity.user_name || 'System';
  };

  const StatCard = ({ title, value, icon: Icon, bgColor, iconColor, borderColor }) => (
    <div className={`bg-white rounded-xl p-6 shadow-sm border-l-4 ${borderColor}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-4xl font-bold text-gray-900 mb-2">{value}</h3>
        </div>
        <div className={`${bgColor} p-3 rounded-lg`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );

  const SkeletonStatCard = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-gray-200 animate-pulse">
      <div className="flex justify-between">
        <div className="space-y-3">
          <div className="h-4 w-32 bg-gray-300 rounded"></div>
          <div className="h-8 w-20 bg-gray-300 rounded"></div>
        </div>
        <div className="h-12 w-12 bg-gray-300 rounded-lg"></div>
      </div>
    </div>
  );

  const SkeletonActivity = () => (
    <div className="flex gap-4 p-4 bg-gray-50 rounded-lg animate-pulse">
      <div className="h-10 w-10 bg-gray-300 rounded-lg"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 bg-gray-300 rounded"></div>
        <div className="h-3 w-1/3 bg-gray-200 rounded"></div>
      </div>
    </div>
  );

  const SkeletonActionButton = () => (
    <div className="p-6 bg-gray-100 rounded-xl animate-pulse flex flex-col items-center">
      <div className="h-6 w-6 bg-gray-300 rounded mb-3"></div>
      <div className="h-4 w-24 bg-gray-300 rounded"></div>
    </div>
  );

  const SkeletonChart = () => (
    <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
      <div className="h-6 w-48 bg-gray-300 rounded mb-6"></div>
      <div className="h-64 bg-gray-100 rounded"></div>
    </div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, color }) => (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-6 rounded-xl transition-all hover:shadow-md ${color === 'blue' ? 'bg-blue-50 hover:bg-blue-100' :
          color === 'green' ? 'bg-green-50 hover:bg-green-100' :
            color === 'purple' ? 'bg-purple-50 hover:bg-purple-100' :
              'bg-orange-50 hover:bg-orange-100'
        }`}
    >
      <Icon className={`w-6 h-6 mb-2 ${color === 'blue' ? 'text-blue-600' :
          color === 'green' ? 'text-green-600' :
            color === 'purple' ? 'text-purple-600' :
              'text-orange-600'
        }`} />
      <span className={`text-sm font-medium ${color === 'blue' ? 'text-blue-600' :
          color === 'green' ? 'text-green-600' :
            color === 'purple' ? 'text-purple-600' :
              'text-orange-600'
        }`}>
        {label}
      </span>
    </button>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 overflow-y-auto">
        <div className="max-w-7xl p-4 sm:p-6 md:p-8 mx-auto">

          {/* Title Skeleton */}
          <div className="mb-8 animate-pulse">
            <div className="h-8 w-48 bg-gray-300 rounded mb-2"></div>
            <div className="h-4 w-72 bg-gray-200 rounded"></div>
          </div>

          {/* Stat Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <SkeletonStatCard key={i} />
            ))}
          </div>

          {/* Chart Skeleton */}
          <div className="mb-8">
            <SkeletonChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Activity Skeleton */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
              <div className="h-6 w-48 bg-gray-300 rounded mb-6 animate-pulse"></div>
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <SkeletonActivity key={i} />
                ))}
              </div>
            </div>

            {/* Quick Action Skeleton */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="h-6 w-40 bg-gray-300 rounded mb-6 animate-pulse"></div>
              <div className="grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <SkeletonActionButton key={i} />
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 overflow-y-auto">
      <div className="max-w-7xl p-4 sm:p-6 md:p-8 mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Ringkasan sistem pengarsipan surat</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Surat Masuk"
            value={stats.totalSuratMasuk}
            subtitle={`${stats.suratMasukBulanIni} bulan ini`}
            icon={Inbox}
            bgColor="bg-blue-100"
            iconColor="text-blue-600"
            borderColor="border-blue-500"
          />
          <StatCard
            title="Total Surat Keluar"
            value={stats.totalSuratKeluar}
            subtitle={`${stats.suratKeluarBulanIni} bulan ini`}
            icon={Send}
            bgColor="bg-green-100"
            iconColor="text-green-600"
            borderColor="border-green-500"
          />
          <StatCard
            title="Dokumen Tersimpan"
            value={stats.dokumenterSimpan}
            icon={File}
            bgColor="bg-purple-100"
            iconColor="text-purple-600"
            borderColor="border-purple-500"
          />
          <StatCard
            title="Pending Review"
            value={stats.pendingReview}
            subtitle="Perlu tindak lanjut"
            icon={Clock}
            bgColor="bg-orange-100"
            iconColor="text-orange-600"
            borderColor="border-orange-500"
          />
        </div>

        {/* Monthly Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Statistik Surat Per Bulan</h2>
            <span className="text-sm text-gray-500">{new Date().getFullYear()}</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="bulan"
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="circle"
              />
              <Bar
                dataKey="suratMasuk"
                name="Surat Masuk"
                fill="#3b82f6"
                radius={[8, 8, 0, 0]}
                maxBarSize={20}
              />
              <Bar
                dataKey="suratKeluar"
                name="Surat Keluar"
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                maxBarSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Aktivitas Terbaru</h2>
            </div>

            {activities.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">Belum ada aktivitas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.map((activity) => {
                  const { icon: ActivityIcon, color } = getActivityIcon(activity);
                  const userName = getActivityUser(activity);

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <div className={`
                        ${color === 'blue' ? 'bg-blue-100' : ''}
                        ${color === 'green' ? 'bg-green-100' : ''}
                        ${color === 'red' ? 'bg-red-100' : ''}
                        ${color === 'yellow' ? 'bg-yellow-100' : ''}
                        ${color === 'orange' ? 'bg-orange-100' : ''}
                        ${color === 'gray' ? 'bg-gray-200' : ''}
                        p-2 rounded-lg shrink-0
                      `}>
                        <ActivityIcon className={`w-5 h-5 
                          ${color === 'blue' ? 'text-blue-600' : ''}
                          ${color === 'green' ? 'text-green-600' : ''}
                          ${color === 'red' ? 'text-red-600' : ''}
                          ${color === 'yellow' ? 'text-yellow-600' : ''}
                          ${color === 'orange' ? 'text-orange-600' : ''}
                          ${color === 'gray' ? 'text-gray-600' : ''}
                        `} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 font-medium">
                          {activity.description || activity.activity}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-gray-600">{userName}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-500">{getTimeAgo(activity.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <ActionButton
                icon={Plus}
                label="Tambah Surat Masuk"
                color="blue"
                onClick={() => navigate('/surat-masuk')}
              />
              <ActionButton
                icon={Edit}
                label="Buat Surat Keluar"
                color="green"
                onClick={() => navigate('/surat-keluar')}
              />
              <ActionButton
                icon={Search}
                label="Cari Arsip"
                color="purple"
                onClick={() => navigate('/arsip-digital')}
              />

              {(role?.toLowerCase() === 'admin' || role?.toLowerCase() === 'pimpinan') && (
                <ActionButton
                  icon={Download}
                  label="Export Laporan"
                  color="orange"
                  onClick={() => navigate('/laporan')}
                />
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;