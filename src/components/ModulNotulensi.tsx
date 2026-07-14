import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  User, 
  Clock, 
  MapPin, 
  CheckSquare, 
  Printer,
  ChevronDown
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Minutes, ActionItem } from '../types';

interface ModulNotulensiProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function ModulNotulensi({ darkMode, onRefreshTrigger, triggerRefresh }: ModulNotulensiProps) {
  const [minutes, setMinutes] = useState<Minutes[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMinId, setEditingMinId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    date: '',
    time: '',
    venue: '',
    participantsText: '', // Will parse to array on save
    agenda: '',
    discussion: '',
    decisions: '',
    pic: '',
  });

  // Action Items sub-list within form
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [newAction, setNewAction] = useState({ task: '', pic: '', dueDate: '' });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const mins = await dbService.getMinutes();
      setMinutes(mins);
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger]);

  const handleOpenAddModal = () => {
    setEditingMinId(null);
    setForm({
      date: new Date().toISOString().split('T')[0],
      time: '08:00 - 09:30',
      venue: 'Ruang OSIS SMP IT UBK',
      participantsText: 'Ketua, Wakil, Sekretaris, Seluruh Qism',
      agenda: '',
      discussion: '',
      decisions: '',
      pic: '',
    });
    setActionItems([]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (m: Minutes) => {
    setEditingMinId(m.id);
    setForm({
      date: m.date,
      time: m.time,
      venue: m.venue,
      participantsText: m.participants.join(', '),
      agenda: m.agenda,
      discussion: m.discussion,
      decisions: m.decisions,
      pic: m.pic,
    });
    setActionItems(m.actionItems || []);
    setIsModalOpen(true);
  };

  const handleAddActionItem = () => {
    if (!newAction.task.trim() || !newAction.pic.trim()) return;
    const item: ActionItem = {
      id: 'act_item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      task: newAction.task,
      pic: newAction.pic,
      dueDate: newAction.dueDate || new Date().toISOString().split('T')[0],
      isCompleted: false
    };
    setActionItems([...actionItems, item]);
    setNewAction({ task: '', pic: '', dueDate: '' });
  };

  const handleRemoveActionItem = (id: string) => {
    setActionItems(actionItems.filter(item => item.id !== id));
  };

  const handleSaveMinutes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agenda.trim() || !form.pic.trim()) return;

    const id = editingMinId || 'minutes_' + Date.now();
    const parsedParticipants = form.participantsText
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const data: Minutes = {
      id,
      date: form.date,
      time: form.time,
      venue: form.venue,
      participants: parsedParticipants,
      agenda: form.agenda,
      discussion: form.discussion,
      decisions: form.decisions,
      actionItems,
      pic: form.pic,
      createdAt: new Date().toISOString()
    };

    await dbService.saveMinutes(data);
    setIsModalOpen(false);
    triggerRefresh();
  };

  const handleDeleteMinutes = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus notulensi rapat ini?')) {
      await dbService.deleteMinutes(id);
      triggerRefresh();
    }
  };

  const handleToggleActionCompleted = async (minutesId: string, actionId: string) => {
    const targetMin = minutes.find(m => m.id === minutesId);
    if (!targetMin) return;

    const updatedActions = targetMin.actionItems.map(item => 
      item.id === actionId ? { ...item, isCompleted: !item.isCompleted } : item
    );

    const updatedMin: Minutes = {
      ...targetMin,
      actionItems: updatedActions
    };

    await dbService.saveMinutes(updatedMin);
    triggerRefresh();
  };

  const printMinutes = (m: Minutes) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Notulensi Rapat - ${m.agenda}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.6; }
            .header { text-align: center; border-bottom: 3px double #ccc; padding-bottom: 20px; margin-bottom: 30px; }
            .school-name { font-size: 20px; font-weight: bold; margin: 0; text-transform: uppercase; }
            .doc-title { font-size: 16px; margin: 5px 0; color: #666; font-weight: bold; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 30px; font-size: 14px; background: #fafafa; padding: 15px; border-radius: 8px; }
            .section-title { font-size: 14px; font-weight: bold; text-transform: uppercase; border-left: 4px solid #6750a4; padding-left: 10px; margin-top: 30px; margin-bottom: 10px; color: #333; }
            .section-body { background: #fdf8ff; padding: 15px; border-radius: 8px; border: 1px solid #e6e0e9; margin: 0; font-size: 13px; white-space: pre-wrap; }
            .action-table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
            .action-table th, .action-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .action-table th { bg-color: #f3edf7; }
            .signatures { display: flex; justify-content: space-between; margin-top: 60px; }
            .signature-box { text-align: center; width: 45%; font-size: 14px; }
            .signature-line { margin-top: 60px; border-top: 1px solid #000; width: 200px; margin-left: auto; margin-right: auto; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="school-name">ORGANISASI SISWA INTRA SEKOLAH (OSIS)</h1>
            <h2 class="school-name" style="font-size:16px;">SMP IT UBK FULL DAY SCHOOL</h2>
            <p class="doc-title">NOTULENSI RAPAT KOORDINASI</p>
          </div>

          <div class="meta-grid">
            <div>
              <strong>Hari, Tanggal:</strong> ${m.date}<br/>
              <strong>Waktu:</strong> ${m.time}<br/>
              <strong>Tempat:</strong> ${m.venue}
            </div>
            <div>
              <strong>Notulis / PIC:</strong> ${m.pic}<br/>
              <strong>Peserta Hadir:</strong> ${m.participants.join(', ')}
            </div>
          </div>

          <div class="section-title">Agenda Pembahasan</div>
          <div class="section-body">${m.agenda}</div>

          <div class="section-title">Hasil Pembahasan & Diskusi</div>
          <div class="section-body">${m.discussion || 'Tidak ada catatan pembahasan.'}</div>

          <div class="section-title">Keputusan Rapat</div>
          <div class="section-body">${m.decisions || 'Tidak ada keputusan strategis.'}</div>

          ${m.actionItems && m.actionItems.length > 0 ? `
            <div class="section-title">Rencana Tindak Lanjut (Action Items)</div>
            <table class="action-table">
              <thead>
                <tr>
                  <th>Tugas / Instruksi</th>
                  <th>Penanggung Jawab</th>
                  <th>Batas Waktu</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${m.actionItems.map(act => `
                  <tr>
                    <td>${act.task}</td>
                    <td>${act.pic}</td>
                    <td>${act.dueDate}</td>
                    <td>${act.isCompleted ? 'Selesai' : 'Belum Selesai'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : ''}

          <div class="signatures">
            <div class="signature-box">
              <p>Notulis / Pembuat,</p>
              <div class="signature-line"></div>
              <p>${m.pic}</p>
            </div>
            <div class="signature-box">
              <p>Mengetahui,<br/>Ketua OSIS SMP IT UBK</p>
              <div class="signature-line"></div>
              <p>Ketua OSIS</p>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-10">
        <p className="text-sm font-medium">Memuat data Notulensi...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Notulensi Rapat
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Dokumentasikan risalah rapat, daftar hadir, hasil keputusan, dan rencana tindak lanjut (Action Items).
        </p>
      </div>

      {/* Trigger Add Notulen */}
      <div className="flex justify-end">
        <button 
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-6 py-2.5 bg-[#6750a4] text-white rounded-full text-sm font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Buat Notulen Rapat
        </button>
      </div>

      {/* Listing Notulensi */}
      {minutes.length === 0 ? (
        <div className="text-center py-20 text-gray-500 border rounded-3xl bg-white/50">
          <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Belum ada notulensi rapat tercatat.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {minutes.map(m => (
            <div 
              key={m.id}
              className={`p-6 rounded-[28px] border transition-all ${
                darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
              }`}
            >
              {/* Header meta */}
              <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-4 border-b">
                <div>
                  <h4 className="text-lg font-bold text-[#6750a4]">{m.agenda}</h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {m.date} • {m.time}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {m.venue}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold bg-[#e8def8] text-[#1d192b] px-3 py-1 rounded-full">
                    NOTULIS: {m.pic}
                  </span>
                  <button
                    onClick={() => printMinutes(m)}
                    className="p-2 border rounded-full hover:bg-black/5"
                    title="Cetak Notulen Rapat"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Discussion & Decisions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hasil Pembahasan</h5>
                  <p className="text-xs text-gray-600 whitespace-pre-line leading-relaxed">{m.discussion || '-'}</p>
                </div>
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Keputusan Akhir</h5>
                  <p className="text-xs text-indigo-700 whitespace-pre-line leading-relaxed font-medium">{m.decisions || '-'}</p>
                </div>
              </div>

              {/* Participants */}
              <div className="mt-4 pt-3 border-t">
                <h5 className="text-xs font-bold text-gray-400 uppercase">Peserta Hadir:</h5>
                <p className="text-xs text-gray-500 mt-1">{m.participants.join(', ')}</p>
              </div>

              {/* Action Items Checklist */}
              {m.actionItems && m.actionItems.length > 0 && (
                <div className="mt-4 pt-3 border-t">
                  <h5 className="text-xs font-bold text-gray-400 uppercase mb-3">Rencana Tindak Lanjut (Action Items):</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {m.actionItems.map(act => (
                      <div 
                        key={act.id}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 transition-all ${
                          act.isCompleted ? 'bg-green-50/50 opacity-75' : ''
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          checked={act.isCompleted}
                          onChange={() => handleToggleActionCompleted(m.id, act.id)}
                          className="mt-0.5 rounded text-[#6750a4]"
                        />
                        <div className="flex-1">
                          <p className={`text-xs font-semibold ${act.isCompleted ? 'line-through text-gray-400' : ''}`}>
                            {act.task}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            PJ: {act.pic} • Target: {act.dueDate}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Buttons */}
              <div className="mt-6 pt-3 border-t flex justify-end gap-2">
                <button
                  onClick={() => handleOpenEditModal(m)}
                  className="px-4 py-1.5 border rounded-full text-xs font-semibold hover:bg-black/5 flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Notulensi
                </button>
                <button
                  onClick={() => handleDeleteMinutes(m.id)}
                  className="px-4 py-1.5 bg-red-50 text-red-600 rounded-full text-xs font-semibold hover:bg-red-100 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL EDIT/TAMBAH NOTULENSI */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'} overflow-y-auto max-h-[90vh]`}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-bold">{editingMinId ? 'Edit Notulensi Rapat' : 'Buat Notulensi Rapat Baru'}</h4>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            <form onSubmit={handleSaveMinutes} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL RAPAT</label>
                  <input 
                    type="date" 
                    required
                    value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">WAKTU PELAKSANAAN</label>
                  <input 
                    type="text" 
                    required
                    value={form.time}
                    onChange={e => setForm({...form, time: e.target.value})}
                    placeholder="Contoh: 13:00 - 15:00"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TEMPAT RAPAT</label>
                  <input 
                    type="text" 
                    required
                    value={form.venue}
                    onChange={e => setForm({...form, venue: e.target.value})}
                    placeholder="Contoh: Masjid / Ruang OSIS"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">AGENDA PEMBAHASAN</label>
                  <input 
                    type="text" 
                    required
                    value={form.agenda}
                    onChange={e => setForm({...form, agenda: e.target.value})}
                    placeholder="Contoh: Evaluasi Proker Kebersihan"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">NOTULIS / PENANGGUNG JAWAB (PIC)</label>
                  <input 
                    type="text" 
                    required
                    value={form.pic}
                    onChange={e => setForm({...form, pic: e.target.value})}
                    placeholder="Contoh: Sekretaris OSIS"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">PESERTA RAPAT (PISAHKAN DENGAN KOMA)</label>
                <input 
                  type="text" 
                  required
                  value={form.participantsText}
                  onChange={e => setForm({...form, participantsText: e.target.value})}
                  placeholder="Contoh: Faiz, Jundi, Hasan, Salman"
                  className="w-full px-4 py-2.5 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">PEMBAHASAN & DISKUSI</label>
                  <textarea 
                    value={form.discussion}
                    onChange={e => setForm({...form, discussion: e.target.value})}
                    placeholder="Tulis ringkasan detail poin-poin diskusi..."
                    rows={4}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">KEPUTUSAN RAPAT</label>
                  <textarea 
                    value={form.decisions}
                    onChange={e => setForm({...form, decisions: e.target.value})}
                    placeholder="Tulis keputusan atau ketetapan akhir rapat..."
                    rows={4}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Form Action Items Sub-builder */}
              <div className="p-4 rounded-2xl bg-gray-50 border space-y-3 dark:bg-black/20">
                <h5 className="text-xs font-bold text-gray-400 uppercase">Buat Tindak Lanjut (Action Items)</h5>
                
                {actionItems.length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {actionItems.map((item, idx) => (
                      <div key={item.id} className="flex justify-between items-center text-xs bg-white dark:bg-black p-2 rounded-xl border">
                        <span className="truncate flex-1 font-semibold">{idx + 1}. {item.task}</span>
                        <span className="text-[10px] bg-indigo-50 text-[#6750a4] px-2 py-0.5 rounded-full font-bold ml-2">PJ: {item.pic}</span>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveActionItem(item.id)}
                          className="text-red-500 hover:text-red-700 ml-3"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1">INSTRUKSI TUGAS</label>
                    <input 
                      type="text" 
                      value={newAction.task}
                      onChange={e => setNewAction({...newAction, task: e.target.value})}
                      placeholder="Tugas baru..."
                      className="w-full px-3 py-1.5 border rounded-xl bg-transparent text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1">PENANGGUNG JAWAB</label>
                    <input 
                      type="text" 
                      value={newAction.pic}
                      onChange={e => setNewAction({...newAction, pic: e.target.value})}
                      placeholder="Siapa PJ?"
                      className="w-full px-3 py-1.5 border rounded-xl bg-transparent text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">TARGET TANGGAL</label>
                      <input 
                        type="date" 
                        value={newAction.dueDate}
                        onChange={e => setNewAction({...newAction, dueDate: e.target.value})}
                        className="w-full px-3 py-1.5 border rounded-xl bg-transparent text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddActionItem}
                      className="p-2 bg-[#6750a4] text-white rounded-xl hover:opacity-90 transition-all shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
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
                  Simpan Notulen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
