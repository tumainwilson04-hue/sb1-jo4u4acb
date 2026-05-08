import { useEffect, useState } from 'react';
import { Upload, File, FileText, Table, Film, Shield, BarChart2, Plus } from 'lucide-react';
import { supabase, CompanyUpload } from '../lib/supabase';

const catConfig: Record<string, { icon: React.ComponentType<{size?:number;className?:string}>, color: string, bg: string }> = {
  general: { icon: File, color: 'text-gray-400', bg: 'bg-gray-500/10' },
  contracts: { icon: FileText, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  manifests: { icon: Table, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  reports: { icon: BarChart2, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  compliance: { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  media: { icon: Film, color: 'text-red-400', bg: 'bg-red-500/10' },
};

export default function Uploads() {
  const [uploads, setUploads] = useState<CompanyUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ file_name: '', file_type: 'PDF', category: 'general', uploaded_by: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    supabase.from('company_uploads').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setUploads(data || []); setLoading(false); });
  }, []);

  const filtered = catFilter === 'all' ? uploads : uploads.filter(u => u.category === catFilter);

  const save = async () => {
    if (!form.file_name) return;
    setSaving(true);
    const { data } = await supabase.from('company_uploads').insert({
      ...form,
      file_size_kb: Math.floor(Math.random() * 3000) + 100,
    }).select().single();
    if (data) setUploads([data, ...uploads]);
    setForm({ file_name: '', file_type: 'PDF', category: 'general', uploaded_by: '', description: '' });
    setShowForm(false);
    setSaving(false);
  };

  const formatSize = (kb: number | null) => {
    if (!kb) return '—';
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); setShowForm(true); }}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${
          dragOver
            ? 'border-cyan-400 bg-cyan-500/5'
            : 'border-gray-700 hover:border-cyan-900/60 hover:bg-gray-900/30'
        }`}
        onClick={() => setShowForm(true)}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Upload size={24} className="text-cyan-400" />
          </div>
          <div>
            <p className="text-white font-semibold">Drop files here or click to upload</p>
            <p className="text-gray-500 text-sm mt-1">Supports PDF, Excel, Word, Images, Video</p>
          </div>
          <button className="bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-semibold px-5 py-2 rounded-lg text-sm transition-colors mt-1">
            Browse Files
          </button>
        </div>
      </div>

      {/* Upload form */}
      {showForm && (
        <div className="bg-gray-900 border border-cyan-500/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Plus size={16} className="text-cyan-400" />
            Add File Record
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">File Name</label>
              <input value={form.file_name} onChange={e => setForm({ ...form, file_name: e.target.value })}
                placeholder="document-name.pdf"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50" />
            </div>
            <div>
              <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">File Type</label>
              <select value={form.file_type} onChange={e => setForm({ ...form, file_type: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-cyan-500/50">
                {['PDF','Excel','Word','Image','Video','CSV','Other'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-cyan-500/50">
                {Object.keys(catConfig).map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Uploaded By</label>
              <input value={form.uploaded_by} onChange={e => setForm({ ...form, uploaded_by: e.target.value })}
                placeholder="Employee name"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50" />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Description</label>
            <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the file..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50" />
          </div>
          <div className="flex gap-3">
            <button onClick={save} disabled={!form.file_name || saving}
              className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-gray-950 font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
              {saving ? 'Saving...' : 'Save Record'}
            </button>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-200 px-4 py-2 text-sm transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Category filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setCatFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${catFilter === 'all' ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' : 'bg-gray-900 text-gray-400 border-gray-800'}`}
        >
          All Files ({uploads.length})
        </button>
        {Object.entries(catConfig).map(([cat, conf]) => {
          const count = uploads.filter(u => u.category === cat).length;
          if (!count) return null;
          return (
            <button key={cat} onClick={() => setCatFilter(cat)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                catFilter === cat ? `${conf.bg} ${conf.color} border-current/30` : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-gray-700'
              }`}>
              <conf.icon size={12} />
              {cat.charAt(0).toUpperCase() + cat.slice(1)} ({count})
            </button>
          );
        })}
      </div>

      {/* File grid */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(file => {
            const conf = catConfig[file.category] || catConfig.general;
            const Icon = conf.icon;
            return (
              <div key={file.id} className="bg-gray-900 border border-cyan-900/20 rounded-xl p-4 hover:border-cyan-900/40 transition-all group">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg ${conf.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={18} className={conf.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-200 text-sm font-medium truncate">{file.file_name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${conf.bg} ${conf.color}`}>{file.category}</span>
                      <span className="text-gray-600 text-[10px]">{file.file_type}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-800 space-y-1">
                  {file.description && <p className="text-gray-500 text-xs">{file.description}</p>}
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{file.uploaded_by || 'Unknown'}</span>
                    <span>{formatSize(file.file_size_kb)}</span>
                  </div>
                  <p className="text-gray-700 text-[10px]">{new Date(file.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
