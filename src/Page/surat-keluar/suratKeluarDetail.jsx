import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SuratKeluarService } from "../../Services/suratKeluarService";
import { UserService } from "../../services/userService"; 
import { ArrowLeft, CheckCircle, XCircle, Edit, Upload, Save, X } from "lucide-react";
import Swal from "sweetalert2";
import Select from "react-select";

export default function SuratKeluarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [surat, setSurat] = useState(null);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);

  const role = sessionStorage.getItem("role");
  
  useEffect(() => {
    fetchDetail();
    fetchPDF();
    fetchUsers();

    return () => {
      if (pdfUrl) window.URL.revokeObjectURL(pdfUrl);
    };
  }, [id]);

  const fetchPDF = async () => {
    try {
      if (pdfUrl) {
        window.URL.revokeObjectURL(pdfUrl);
      }
      
      const url = await SuratKeluarService.previewFile(id, Date.now());
      setPdfUrl(url);
    } catch (err) {
      console.error("Gagal load PDF:", err);
      setPdfUrl(""); 
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await UserService.getAll();
      let users = [];
      if (response.data.success) {
        users = response.data.data;
      } else if (response.data) {
        users = response.data;
      }
      
      const formattedUsers = users.map(user => ({
        value: user.id,
        label: `${user.name || user.username}${user.email ? ` (${user.email})` : ''}`
      }));
      
      setUserList(formattedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchDetail = async () => {
    try {
      const res = await SuratKeluarService.getById(id);
      
      if (!res || !res.data.data) {
        console.error("Invalid response structure:", res);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Format response tidak valid"
        });
        return;
      }

      const dataSurat = res.data.data;
      setSurat(dataSurat);
      setEditFormData(dataSurat);

    } catch (err) {
      console.error("Error fetching surat detail:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Gagal mengambil detail surat"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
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
    }
  };

  const handleUpdateData = async () => {
    try {
      setLoading(true);
      const formDataToSend = new FormData();
      
      // Append semua field kecuali file
      Object.keys(editFormData).forEach(key => {
        if (editFormData[key] !== null && 
            editFormData[key] !== undefined && 
            key !== 'file' && 
            key !== 'file_path') {
          formDataToSend.append(key, editFormData[key]);
        }
      });

      // Append file jika dipilih
      if (selectedFile) {
        formDataToSend.append('file', selectedFile);
      }

      const response = await SuratKeluarService.update(id, formDataToSend);
      
      if (response.data.success) {
        await Swal.fire({
          icon: 'success',
          title: 'Berhasil',
          text: 'Data surat berhasil diperbarui',
          timer: 2000,
          showConfirmButton: false
        });
        
        setIsEditing(false);
        setSelectedFile(null);
        
        // Re-fetch semua data termasuk file
        await fetchDetail();
        await fetchPDF();
      }
    } catch (error) {
      console.error('Error updating surat:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: error.response?.data?.message || 'Gagal memperbarui data surat'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah Anda yakin ingin mengubah status menjadi "${newStatus}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Ubah!",
      cancelButtonText: "Batal"
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const formData = new FormData();
      formData.append("status", newStatus);

      await SuratKeluarService.update(id, formData);
      
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `Status berhasil diubah menjadi "${newStatus}"`,
        timer: 2000,
        showConfirmButton: false
      });
      
      fetchDetail(); 
    } catch (err) {
      console.error("Error updating status:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Gagal mengubah status surat"
      });
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditFormData(surat);
    setSelectedFile(null);
  };

  if (loading) {
    return (
      <div className="p-6 overflow-y-auto">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between mb-6 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gray-300 rounded"></div>
            <div className="h-7 w-48 bg-gray-300 rounded"></div>
          </div>
          <div className="h-9 w-28 bg-gray-200 rounded-lg"></div>
        </div>

        {/* Card Detail Skeleton */}
        <div className="bg-white p-6 rounded-lg shadow-md animate-pulse">
          {/* Perihal */}
          <div className="h-6 w-2/3 bg-gray-300 rounded mb-6"></div>

          {/* Grid Fields Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[...Array(9)].map((_, i) => (
              <div key={i}>
                <div className="h-3 w-20 bg-gray-200 rounded mb-2"></div>
                <div className="h-5 w-full bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>

          {/* Isi Singkat Skeleton */}
          <div className="mb-6">
            <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
            <div className="space-y-2">
              <div className="h-3 w-full bg-gray-200 rounded"></div>
              <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Dokumen / PDF Skeleton */}
          <div className="mt-6">
            <div className="h-4 w-24 bg-gray-300 rounded mb-3"></div>
            <div className="h-[550px] bg-gray-100 rounded-lg border border-gray-200"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!surat) return <p className="p-4">Data tidak ditemukan</p>;

  return (
    <div className="p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            className="text-gray-600 hover:text-black"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Detail Surat Keluar</h1>
        </div>
        
        {/* Button Edit/Cancel */}
        {(role?.toLowerCase() === "admin" || role?.toLowerCase() === "pimpinan") && (
          <div className="flex gap-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
              >
                <Edit size={18} />
                Edit Data
              </button>
            ) : (
              <>
                <button
                  onClick={handleUpdateData}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                  disabled={loading}
                >
                  <Save size={18} />
                  Simpan Perubahan
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                  disabled={loading}
                >
                  <X size={18} />
                  Batal
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Card Detail */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">
          {isEditing ? (
            <input
              type="text"
              name="perihal"
              value={editFormData.perihal || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Perihal"
            />
          ) : (
            surat.perihal || "Tanpa Perihal"
          )}
        </h2>

        {isEditing ? (
          // FORM EDIT MODE
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Surat <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nomor_surat"
                value={editFormData.nomor_surat || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Surat <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="tanggal_surat"
                value={editFormData.tanggal_surat || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tujuan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tujuan"
                value={editFormData.tujuan || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Asal Instansi
              </label>
              <input
                type="text"
                name="asal_instansi"
                value={editFormData.asal_instansi || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sifat Surat
              </label>
              <select
                name="sifat"
                value={editFormData.sifat || 'Biasa'}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="Biasa">Biasa</option>
                <option value="Segera">Segera</option>
                <option value="Sangat Segera">Sangat Segera</option>
                <option value="Rahasia">Rahasia</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Penandatangan
              </label>
              <input
                type="text"
                name="penandatangan"
                value={editFormData.penandatangan || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tembusan
              </label>
              <input
                type="text"
                name="tembusan"
                value={editFormData.tembusan || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>



            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Isi Singkat
              </label>
              <textarea
                name="isi_singkat"
                value={editFormData.isi_singkat || ''}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {/* Upload Dokumen Baru */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Update Dokumen (Opsional)
              </label>

              <label
                htmlFor="fileUpload"
                className="border-2 border-dashed border-gray-300 hover:border-blue-400 
                    rounded-lg p-4 text-center cursor-pointer transition block"
              >
                <Upload className="mx-auto mb-2 text-gray-500" size={24} />
                <p className="text-sm text-gray-600">
                  Klik untuk memilih file PDF (maks 2MB)
                </p>
              </label>

              <input
                type="file"
                accept=".pdf"
                id="fileUpload"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedFile && (
                <p className="mt-2 text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle size={16} />
                  {selectedFile.name}
                </p>
              )}
            </div>
          </div>
        ) : (
          // VIEW MODE
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <DetailItem label="Nomor Surat" value={surat.nomor_surat} />
            <DetailItem label="Tanggal Surat" value={surat.tanggal_surat} />
            <DetailItem label="Tujuan" value={surat.tujuan} />
            <DetailItem label="Asal Instansi" value={surat.asal_instansi} />
            <DetailItem label="Sifat" value={surat.sifat} />
            <DetailItem label="Penandatangan" value={surat.penandatangan} />
            <DetailItem label="Tembusan" value={surat.tembusan} />
            <DetailItem label="Status" value={surat.status || "draft"} />

          </div>
        )}

        {!isEditing && (
          <div className="mb-6">
            <p className="font-semibold mb-2">Isi Singkat:</p>
            <p className="text-gray-500">{surat.isi_singkat || "-"}</p>
          </div>
        )}

        {/* File PDF */}
        {!isEditing && (
          <div className="mt-6">
            <p className="font-semibold mb-2">Dokumen:</p>
            {pdfUrl ? (
              <iframe
                src={pdfUrl}
                className="w-full h-[550px] border rounded-lg"
                title="PDF Viewer"
              ></iframe>
            ) : surat.file_path ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Memuat dokumen PDF...</p>
              </div>
            ) : (
              <p className="text-gray-500 italic">Tidak ada dokumen</p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!isEditing && (
          <div className="mt-6 flex gap-3 flex-wrap">
            {(role?.toLowerCase() === "pimpinan" || role?.toLowerCase() === "admin") && (
              <>
                <button
                  onClick={() => handleUpdateStatus("dikirim")}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2"
                >
                  <CheckCircle size={18} />
                  Tandai Terkirim
                </button>

                <button
                  onClick={() => handleUpdateStatus("ditolak")}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2"
                >
                  <XCircle size={18} />
                  Tandai Ditolak
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium">{value || "-"}</p>
    </div>
  );
}