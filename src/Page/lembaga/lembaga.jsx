import React, { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import { LembagaService } from '../../Services/lembagaService';

export default function Lembaga() {
  const [lembaga, setLembaga] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLembaga();
  }, []);

  const fetchLembaga = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await LembagaService.getAll();

      if (response.data.success && response.data.data.length > 0) {
        // Ambil data pertama dari array
        setLembaga(response.data.data[0]);
      } else {
        setError('Data lembaga tidak ditemukan');
      }
    } catch (err) {
      console.error('Error fetching lembaga:', err);
      setError('Gagal memuat data lembaga');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto bg-white shadow-sm border border-gray-200">
          {/* Header Skeleton */}
          <div className="border-b border-gray-300 p-8 animate-pulse">
            <div className="h-8 w-48 bg-gray-300 rounded mb-2"></div>
            <div className="h-5 w-64 bg-gray-200 rounded"></div>
          </div>

          {/* Content Skeleton */}
          <div className="p-8 animate-pulse">
            {/* Nama Kecamatan & Logo */}
            <div className="mb-8 pb-6 border-b border-gray-300 flex justify-between items-start">
              <div className="flex-1">
                <div className="h-4 w-32 bg-gray-300 rounded mb-2"></div>
                <div className="h-6 w-64 bg-gray-200 rounded"></div>
              </div>
              <div className="ml-8 flex flex-col items-end">
                <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                <div className="w-32 h-32 bg-gray-200 rounded border-2 border-gray-300"></div>
              </div>
            </div>

            {/* Nama Lembaga */}
            <div className="mb-8 pb-6 border-b border-gray-300">
              <div className="h-4 w-32 bg-gray-300 rounded mb-2"></div>
              <div className="h-6 w-3/4 bg-gray-200 rounded"></div>
            </div>

            {/* Alamat & Telepon */}
            <div className="grid grid-cols-2 gap-8 mb-8 pb-6 border-b border-gray-300">
              <div>
                <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                <div className="h-6 w-full bg-gray-200 rounded"></div>
              </div>
              <div>
                <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                <div className="h-6 w-48 bg-gray-200 rounded"></div>
              </div>
            </div>

            {/* Website */}
            <div className="mb-8 pb-6 border-b border-gray-300">
              <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
              <div className="h-6 w-64 bg-gray-200 rounded"></div>
            </div>

            {/* Tahun, Kota, Provinsi */}
            <div className="grid grid-cols-3 gap-8 mb-8 pb-6 border-b border-gray-300">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <div className="h-4 w-20 bg-gray-300 rounded mb-2"></div>
                  <div className="h-6 w-32 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>

            {/* Kepala Kantor, NIP, Jabatan */}
            <div className="grid grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                  <div className="h-6 w-48 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lembaga) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error || 'Data lembaga tidak ditemukan'}</p>
          <button
            onClick={fetchLembaga}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto bg-white shadow-sm border border-gray-200">
        {/* Header */}
        <div className="border-b border-gray-300 p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Data Lembaga</h1>
          <p className="text-lg text-gray-600">Ilir timur 1 Palembang</p>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Nama Kementrian & Logo */}
          <div className="mb-8 pb-6 border-b border-gray-300">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nama Kecamatan
                </label>
                <p className="text-lg text-gray-900">
                  Kecamatan Ilir timur 1 Palembang
                </p>
              </div>
              <div className="ml-8">
                <label className="block text-sm font-semibold text-gray-700 mb-2 text-right">
                  Logo Saat Ini:
                </label>
                <div className="w-32 h-32 border-2 border-gray-300 flex items-center justify-center bg-gray-50">
                  {lembaga.logo ? (
                    <img
                      src={lembaga.logo}
                      alt="Logo Lembaga"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <span className="text-xs text-gray-500">Preview<br />Dokumen</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Nama Lembaga */}
          <div className="mb-8 pb-6 border-b border-gray-300">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nama Lembaga
            </label>
            <p className="text-lg text-gray-900">{lembaga.nama_lembaga}</p>
          </div>

          {/* Alamat & Telepon */}
          <div className="grid grid-cols-2 gap-8 mb-8 pb-6 border-b border-gray-300">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Alamat
              </label>
              <p className="text-base text-gray-900">{lembaga.alamat}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Telepon
              </label>
              <p className="text-base text-gray-900">{lembaga.telepon}</p>
            </div>
          </div>

          {/* Website */}
          <div className="mb-8 pb-6 border-b border-gray-300">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Website
            </label>
            {lembaga.website ? (
              <a
                href={lembaga.website.startsWith('http') ? lembaga.website : `https://${lembaga.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base text-blue-600 hover:underline"
              >
                {lembaga.website}
              </a>
            ) : (
              <p className="text-base text-gray-400">-</p>
            )}
          </div>

          {/* Tahun, Kota, Provinsi */}
          <div className="grid grid-cols-3 gap-8 mb-8 pb-6 border-b border-gray-300">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tahun
              </label>
              <p className="text-base text-gray-900">{lembaga.tahun}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Kota
              </label>
              <p className="text-base text-gray-900">{lembaga.kota}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Provinsi
              </label>
              <p className="text-base text-gray-900">{lembaga.provinsi}</p>
            </div>
          </div>

          {/* Kepala Kantor, NIP, Jabatan */}
          <div className="grid grid-cols-3 gap-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Kepala Kantor
              </label>
              <p className="text-base text-gray-900">{lembaga.kepala_kantor}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                NIP
              </label>
              <p className="text-base text-gray-900">{lembaga.nip_kepala_kantor}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Jabatan
              </label>
              <p className="text-base text-gray-900">{lembaga.jabatan}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}