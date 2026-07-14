import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  RotateCcw, 
  Clock, 
  CornerDownRight, 
  Info,
  Printer,
  ChevronDown
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Report, Department } from '../types';

interface ModulLaporanProps {
  darkMode: boolean;
  currentUserRole: 'admin' | 'pembina' | 'qism';
  currentQismId?: string;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function ModulLaporan({ 
  darkMode, 
  currentUserRole, 
  currentQismId,
  onRefreshTrigger, 
  triggerRefresh 
}: ModulLaporanProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRepId, setEditingRepId] = useState<string | null>(null);
  const [form, setForm] = useState({
    qismId: '',
    activityName: '',
    date: '',
    pic: '',
    description: '',
    obstacles: '',
    solutions: '',
    imageUrl: '',
    status: 'draft' as 'draft' | 'pending' | 'approved' | 'returned',
    notes: ''
  });

  // Review states (Pembina feedback)
  const [reviewingRep, setReviewingRep] = useState<Report | null>(null);
  const [feedbackNotes, setFeedbackNotes] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const reps = await dbService.getReports();
      const depts = await dbService.getDepartments();
      
      setReports(reps);
      setDepartments(depts);

      if (depts.length > 0) {
        // Default to first active department in form
        setForm(f => ({ ...f, qismId: currentQismId || depts[0].id }));
      }
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger, currentQismId]);

  const handleOpenAddModal = () => {
    setEditingRepId(null);
    setForm({
      qismId: currentQismId || (departments[0]?.id || ''),
      activityName: '',
      date: new Date().toISOString().split('T')[0],
      pic: '',
      description: '',
      obstacles: '',
      solutions: '',
      imageUrl: '',
      status: 'draft',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (rep: Report) => {
    setEditingRepId(rep.id);
    setForm({
      qismId: rep.qismId,
      activityName: rep.activityName,
      date: rep.date,
      pic: rep.pic,
      description: rep.description,
      obstacles: rep.obstacles,
      solutions: rep.solutions,
      imageUrl: rep.imageUrl || '',
      status: rep.status,
      notes: rep.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.activityName.trim() || !form.qismId) return;

    const id = editingRepId || 'rep_' + Date.now();
    const report: Report = {
      id,
      qismId: form.qismId,
      date: form.date,
      activityName: form.activityName,
      pic: form.pic,
      description: form.description,
      obstacles: form.obstacles,
      solutions: form.solutions,
      imageUrl: form.imageUrl,
      status: form.status,
      notes: form.notes,
      createdAt: new Date().toISOString()
    };

    await dbService.saveReport(report);
    setIsModalOpen(false);
    triggerRefresh();
  };

  const handleDeleteReport = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus laporan ini?')) {
      await dbService.deleteReport(id);
      triggerRefresh();
    }
  };

  const handleSubmitToPembina = async (rep: Report) => {
    const updated: Report = {
      ...rep,
      status: 'pending'
    };
    await dbService.saveReport(updated);
    triggerRefresh();
  };

  const handleReviewAction = async (status: 'approved' | 'returned') => {
    if (!reviewingRep) return;

    const updated: Report = {
      ...reviewingRep,
      status,
      notes: feedbackNotes.trim() || undefined
    };

    await dbService.saveReport(updated);
    setReviewingRep(null);
    setFeedbackNotes('');
    triggerRefresh();
  };

  const printReport = (rep: Report) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const qismName = departments.find(d => d.id === rep.qismId)?.name || 'Qism';

    printWindow.document.write(`
      <html>
        <head>
          <title>Laporan Kegiatan - ${rep.activityName}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.6; }
            .header { text-align: center; border-bottom: 3px double #ccc; padding-bottom: 20px; margin-bottom: 30px; }
            .school-name { font-size: 20px; font-weight: bold; margin: 0; text-transform: uppercase; }
            .doc-title { font-size: 16px; margin: 5px 0; color: #666; }
            .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .meta-table td { padding: 8px; border-bottom: 1px solid #eee; }
            .meta-label { font-weight: bold; width: 25%; color: #555; }
            .content-section { margin-bottom: 25px; }
            .section-title { font-size: 14px; font-weight: bold; text-transform: uppercase; border-left: 4px solid #6750a4; padding-left: 10px; margin-bottom: 10px; color: #333; }
            .section-body { background: #fdf8ff; padding: 15px; border-radius: 8px; border: 1px solid #e6e0e9; margin: 0; font-size: 13px; }
            .footer-notes { margin-top: 50px; border-top: 1px solid #ccc; padding-top: 20px; font-size: 12px; font-style: italic; color: #666; }
            .signatures { display: flex; justify-content: space-between; margin-top: 50px; }
            .signature-box { text-align: center; width: 45%; }
            .signature-line { margin-top: 60px; border-top: 1px solid #000; width: 200px; margin-left: auto; margin-right: auto; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="school-name">ORGANISASI SISWA INTRA SEKOLAH (OSIS)</h1>
            <h2 class="school-name" style="font-size:16px;">SMP IT UBK FULL DAY SCHOOL</h2>
            <p class="doc-title">LAPORAN PERTANGGUNGJAWABAN KEGIATAN</p>
          </div>

          <table class="meta-table">
            <tr>
              <td class="meta-label">Nama Kegiatan</td>
              <td>: ${rep.activityName}</td>
              <td class="meta-label">Tanggal Pelaksanaan</td>
              <td>: ${rep.date}</td>
            </tr>
            <tr>
              <td class="meta-label">Penyusun / Qism</td>
              <td>: ${qismName}</td>
              <td class="meta-label">Penanggung Jawab</td>
              <td>: ${rep.pic}</td>
            </tr>
            <tr>
              <td class="meta-label">Status Laporan</td>
              <td colspan="3" style="text-transform: uppercase; font-weight: bold;">: ${rep.status}</td>
            </tr>
          </table>

          <div class="content-section">
            <div class="section-title">Uraian / Deskripsi Kegiatan</div>
            <pre class="section-body">${rep.description}</pre>
          </div>

          <div class="content-section">
            <div class="section-title">Kendala yang Dihadapi</div>
            <pre class="section-body">${rep.obstacles || 'Tidak ada kendala berarti.'}</pre>
          </div>

          <div class="content-section">
            <div class="section-title">Solusi / Pemecahan Masalah</div>
            <pre class="section-body">${rep.solutions || 'Tidak memerlukan solusi khusus.'}</pre>
          </div>

          ${rep.notes ? `
          <div class="content-section">
            <div class="section-title">Catatan Koreksi Pembina</div>
            <pre class="section-body" style="background-color: #fdf2f2; border-color: #f5c2c2;">${rep.notes}</pre>
          </div>
          ` : ''}

          <div class="signatures">
            <div class="signature-box">
              <p>Penanggung Jawab Kegiatan,</p>
              <div class="signature-line"></div>
              <p>${rep.pic}</p>
            </div>
            <div class="signature-box">
              <p>Pembina OSIS,</p>
              <div class="signature-line"></div>
              <p>Ustadz Pembina</p>
            </div>
          </div>

          <div class="footer-notes">
            Laporan ini dicetak secara otomatis melalui Sistem Aplikasi OSIS SMP IT UBK Full Day School.
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Filter reports based on active role
  const filteredReports = reports.filter(rep => {
    if (currentUserRole === 'qism') {
      return rep.qismId === currentQismId;
    }
    return true; // Admin and Pembina can view all reports
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Laporan Pertanggungjawaban (LPJ)
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Pengiriman, peninjauan, koreksi, dan persetujuan laporan program kerja Qism oleh Pembina.
        </p>
      </div>

      {/* Action button */}
      {currentUserRole !== 'pembina' && (
        <div className="flex justify-end">
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-[#6750a4] text-white rounded-full text-sm font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            Kirim Laporan Baru
          </button>
        </div>
      )}

      {/* Reports Listing Grid */}
      {filteredReports.length === 0 ? (
        <div className="text-center py-20 text-gray-500 border rounded-3xl bg-white/50">
          <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Belum ada laporan kegiatan yang diajukan.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map(rep => {
            const deptName = departments.find(d => d.id === rep.qismId)?.name || 'Qism';
            return (
              <div 
                key={rep.id}
                className={`p-6 rounded-[28px] border transition-all ${
                  darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
                }`}
              >
                {/* Header info */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-4 border-b">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs bg-[#e8def8] text-[#1d192b] px-3 py-1 rounded-full font-bold">
                        {deptName}
                      </span>
                      <h4 className="text-lg font-bold text-[#1d1b20] dark:text-white">{rep.activityName}</h4>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Tanggal Kegiatan: {rep.date} • PJ: {rep.pic}</p>
                  </div>

                  {/* Status Indicator Badge */}
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${
                      rep.status === 'approved' ? 'bg-green-100 text-green-800' :
                      rep.status === 'returned' ? 'bg-red-100 text-red-800' :
                      rep.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {rep.status === 'pending' && <Clock className="w-3.5 h-3.5 animate-pulse" />}
                      STATUS: {rep.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => printReport(rep)}
                      className="p-2 border rounded-full hover:bg-black/5"
                      title="Cetak PDF Laporan"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Body Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                  <div>
                    <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Uraian Kegiatan</h5>
                    <p className="text-xs text-gray-600 mt-1 whitespace-pre-line leading-relaxed">{rep.description}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kendala</h5>
                    <p className="text-xs text-red-500 mt-1 whitespace-pre-line leading-relaxed">{rep.obstacles || '-'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Solusi</h5>
                    <p className="text-xs text-green-600 mt-1 whitespace-pre-line leading-relaxed">{rep.solutions || '-'}</p>
                  </div>
                </div>

                {/* Documentation image url if exists */}
                {rep.imageUrl && (
                  <div className="mt-4 pt-3 border-t">
                    <h5 className="text-xs font-bold text-gray-400 uppercase mb-2">Dokumentasi Link/URL</h5>
                    <a 
                      href={rep.imageUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-[#6750a4] hover:underline"
                    >
                      {rep.imageUrl}
                    </a>
                  </div>
                )}

                {/* Feedback notes from Pembina */}
                {rep.notes && (
                  <div className="mt-4 p-4 rounded-xl bg-red-50/50 border border-red-100 flex gap-2">
                    <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-xs font-bold text-red-800 uppercase">Catatan Koreksi dari Pembina:</h5>
                      <p className="text-xs text-red-700 mt-1">{rep.notes}</p>
                    </div>
                  </div>
                )}

                {/* Action Controls based on Role */}
                <div className="mt-6 pt-4 border-t flex justify-end gap-2">
                  {/* Qism Actions */}
                  {currentUserRole === 'qism' && (
                    <>
                      {rep.status === 'draft' && (
                        <button
                          onClick={() => handleSubmitToPembina(rep)}
                          className="px-4 py-1.5 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-95"
                        >
                          Kirim Ke Pembina
                        </button>
                      )}
                      {(rep.status === 'draft' || rep.status === 'returned') && (
                        <button
                          onClick={() => handleOpenEditModal(rep)}
                          className="px-4 py-1.5 border rounded-full text-xs font-semibold hover:bg-black/5"
                        >
                          Revisi / Edit
                        </button>
                      )}
                      {rep.status === 'draft' && (
                        <button
                          onClick={() => handleDeleteReport(rep.id)}
                          className="px-4 py-1.5 bg-red-50 text-red-600 rounded-full text-xs font-semibold hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      )}
                    </>
                  )}

                  {/* Pembina Actions */}
                  {(currentUserRole === 'pembina' || currentUserRole === 'admin') && rep.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setReviewingRep(rep);
                          setFeedbackNotes('');
                        }}
                        className="px-5 py-2 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-90"
                      >
                        Tinjau & Berikan Keputusan
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL KEPUTUSAN PENINJAUAN (PEMBINA) */}
      {reviewingRep && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-2">Tinjauan Laporan</h4>
            <p className="text-xs text-gray-500 mb-4">
              Kegiatan: {reviewingRep.activityName}
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CATATAN KOREKSI / FEEDBACK (OPSIONAL)</label>
                <textarea 
                  value={feedbackNotes}
                  onChange={e => setFeedbackNotes(e.target.value)}
                  placeholder="Ketik catatan perbaikan jika laporan dikembalikan, atau apresiasi jika disetujui..."
                  rows={4}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setReviewingRep(null)}
                  className="px-4 py-2 rounded-full border text-sm"
                >
                  Tutup
                </button>
                <button 
                  type="button" 
                  onClick={() => handleReviewAction('returned')}
                  className="flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-full text-xs font-semibold hover:opacity-90"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Kembalikan
                </button>
                <button 
                  type="button" 
                  onClick={() => handleReviewAction('approved')}
                  className="flex items-center gap-1 px-5 py-2 bg-green-600 text-white rounded-full text-xs font-semibold hover:opacity-90"
                >
                  <Check className="w-3.5 h-3.5" />
                  Setujui LPJ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT/TAMBAH LAPORAN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">{editingRepId ? 'Edit Laporan' : 'Kirim Laporan Kegiatan'}</h4>
            <form onSubmit={handleSaveReport} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">DEPARTEMEN / QISM</label>
                  <select
                    disabled={currentUserRole === 'qism'}
                    value={form.qismId}
                    onChange={e => setForm({...form, qismId: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL KEGIATAN</label>
                  <input 
                    type="date" 
                    required
                    value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">NAMA KEGIATAN</label>
                  <input 
                    type="text" 
                    required
                    value={form.activityName}
                    onChange={e => setForm({...form, activityName: e.target.value})}
                    placeholder="Contoh: Kerja Bakti Mading"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">PENANGGUNG JAWAB (PIC)</label>
                  <input 
                    type="text" 
                    required
                    value={form.pic}
                    onChange={e => setForm({...form, pic: e.target.value})}
                    placeholder="Contoh: Faiz (Ketua Qism)"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">URAIAN KEGIATAN</label>
                <textarea 
                  required
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Detail pelaksanaan kegiatan..."
                  rows={3}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">KENDALA (OPSIONAL)</label>
                  <textarea 
                    value={form.obstacles}
                    onChange={e => setForm({...form, obstacles: e.target.value})}
                    placeholder="Kendala di lapangan..."
                    rows={2}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">SOLUSI (OPSIONAL)</label>
                  <textarea 
                    value={form.solutions}
                    onChange={e => setForm({...form, solutions: e.target.value})}
                    placeholder="Langkah solusi..."
                    rows={2}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">LINK DOKUMENTASI / FOTO (OPSIONAL)</label>
                <input 
                  type="url" 
                  value={form.imageUrl}
                  onChange={e => setForm({...form, imageUrl: e.target.value})}
                  placeholder="Contoh: https://drive.google.com/..."
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full border text-sm"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-[#6750a4] text-white rounded-full text-sm font-semibold hover:opacity-90"
                >
                  Simpan Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
