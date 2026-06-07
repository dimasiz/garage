import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../api';
import { Wrench, Plus, Loader2, Upload, X } from 'lucide-react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ title: '', description: '', budget: '', totalSteps: '5', coverUrl: '' });
  const [creating, setCreating] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');

  useEffect(() => {
    projectsAPI.getAll()
      .then((res) => setProjects(res.data.projects))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    setCreating(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
      if (coverFile) formData.append('cover', coverFile);
      const res = await projectsAPI.create(formData);
      setProjects((prev) => [res.data, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', budget: '', totalSteps: '5', coverUrl: '' });
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      setCoverFile(null);
      setCoverPreview('');
    } catch {
      // silence
    } finally {
      setCreating(false);
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const clearCover = () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview('');
    setCoverFile(null);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="card p-4 border-dark-600/80 bg-dark-800/50">
        <p className="text-sm text-dark-300 leading-relaxed">
          Проекты — это дорожная карта вашего билда: этапы, бюджет и прогресс в одном месте. Публикуйте
          посты с привязкой к проекту, чтобы подписчики видели, как машина меняется от идеи до финала.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Wrench className="w-7 h-7 text-accent-500" /> Тюнинг-проекты
        </h1>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary w-full sm:w-auto justify-center flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Новый проект
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card p-4 space-y-3">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input"
            placeholder="Название проекта (BMW E36 Turbo Build)"
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input resize-none"
            rows={3}
            placeholder="Описание: цели, бюджет, сроки..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="input text-sm"
              type="number"
              placeholder="Бюджет (BYN)"
            />
            <input
              value={form.totalSteps}
              onChange={(e) => setForm({ ...form, totalSteps: e.target.value })}
              className="input text-sm"
              type="number"
              placeholder="Кол-во этапов"
            />
          </div>
          <input
            value={form.coverUrl}
            onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
            className="input text-sm"
            placeholder="Ссылка на превью (опционально)"
          />
          <div>
            <p className="text-xs text-dark-400 mb-2">Или загрузите превью проекта</p>
            {coverPreview ? (
              <div className="relative rounded-xl overflow-hidden border border-dark-600">
                <img src={coverPreview} alt="" className="w-full h-40 object-cover" />
                <button
                  type="button"
                  onClick={clearCover}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="w-full py-3 rounded-xl border-2 border-dashed border-dark-600 hover:border-primary-500 flex items-center justify-center gap-2 text-dark-400 hover:text-primary-500 transition-colors"
              >
                <Upload className="w-5 h-5" /> Загрузить превью
              </button>
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCoverSelect}
            />
          </div>
          <button type="submit" disabled={creating} className="btn-primary">
            {creating ? 'Создание...' : 'Создать проект'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="card p-12 text-center">
          <Wrench className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">Пока нет проектов</p>
          <p className="text-dark-500 text-sm mt-1">Создайте первый тюнинг-проект!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <Link key={project.id} to={`/project/${project.id}`} className="card overflow-hidden group hover:border-primary-500/30 transition-colors">
              {project.cover ? (
                <img src={project.cover} alt="" className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
                  <Wrench className="w-12 h-12 text-dark-500" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  {project.user?.avatar ? (
                    <img src={project.user.avatar} alt="" className="w-6 h-6 avatar" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-xs font-bold">
                      {project.user?.displayName?.[0]}
                    </div>
                  )}
                  <span className="text-xs text-dark-400">@{project.user?.username}</span>
                </div>
                <h3 className="font-semibold text-white group-hover:text-primary-500 transition-colors">{project.title}</h3>
                {project.description && (
                  <p className="text-sm text-dark-400 mt-1 line-clamp-2">{project.description}</p>
                )}

                <div className="flex items-center justify-between mt-3">
                  <span className={`badge ${
                    project.status === 'active' ? 'bg-green-500/10 text-green-500' :
                    project.status === 'completed' ? 'bg-accent-500/10 text-accent-500' :
                    'bg-dark-600 text-dark-400'
                  }`}>
                    {project.status === 'active' ? '🔧 В процессе' : project.status === 'completed' ? '✅ Завершён' : '⏸ Пауза'}
                  </span>
                  {project.budget && (
                    <span className="text-xs text-dark-500">{project.budget.toLocaleString()} BYN</span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-dark-500 mb-1">
                    <span>Прогресс</span>
                    <span>{project.doneSteps}/{project.totalSteps}</span>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all"
                      style={{ width: `${(project.doneSteps / project.totalSteps) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
