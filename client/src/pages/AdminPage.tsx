import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../api';
import {
  Database, Table, Plus, Pencil, Trash2, X, Check, Search,
  ChevronLeft, ChevronRight, RefreshCw, AlertCircle, Loader2, Eye, EyeOff
} from 'lucide-react';

interface ModelInfo {
  key: string;
  name: string;
}

interface PaginatedResult {
  records: any[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export default function AdminPage() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [data, setData] = useState<PaginatedResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Modal state
  const [modalMode, setModalMode] = useState<'view' | 'edit' | 'create' | null>(null);
  const [editRecord, setEditRecord] = useState<Record<string, any> | null>(null);
  const [editForm, setEditForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Hidden columns (like password)
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set(['password']));

  // Load models on mount
  useEffect(() => {
    adminAPI.getModels().then((res) => setModels(res.data)).catch(() => {});
  }, []);

  // Load records when model/page/search changes
  const loadRecords = useCallback(async () => {
    if (!selectedModel) return;
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.getRecords(selectedModel, page, 50, search || undefined);
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }, [selectedModel, page, search]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  // Get columns from first record
  const columns = data?.records?.[0] ? Object.keys(data.records[0]) : [];

  // Select model
  const handleSelectModel = (key: string) => {
    setSelectedModel(key);
    setPage(1);
    setSearch('');
    setSearchInput('');
    setData(null);
  };

  // Search
  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  // Open view modal
  const openView = (record: any) => {
    setEditRecord(record);
    setModalMode('view');
  };

  // Open edit modal
  const openEdit = (record: any) => {
    setEditRecord(record);
    setEditForm({ ...record });
    setModalMode('edit');
  };

  // Open create modal
  const openCreate = () => {
    if (!data?.records?.[0]) {
      setEditForm({});
    } else {
      // Prefill empty form from column names
      const empty: Record<string, any> = {};
      Object.keys(data.records[0]).forEach((key) => {
        if (key === 'id' || key === 'createdAt' || key === 'updatedAt') return;
        empty[key] = '';
      });
      setEditForm(empty);
    }
    setEditRecord(null);
    setModalMode('create');
  };

  // Close modal
  const closeModal = () => {
    setModalMode(null);
    setEditRecord(null);
    setEditForm({});
  };

  // Save record
  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      if (modalMode === 'create') {
        await adminAPI.createRecord(selectedModel, editForm);
      } else if (modalMode === 'edit' && editRecord) {
        await adminAPI.updateRecord(selectedModel, editRecord.id, editForm);
      }
      closeModal();
      loadRecords();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  // Delete record
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminAPI.deleteRecord(selectedModel, deleteId);
      setDeleteId(null);
      loadRecords();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка удаления');
    } finally {
      setDeleting(false);
    }
  };

  // Format cell value for display
  const formatValue = (val: any, col: string) => {
    if (val === null || val === undefined) return <span className="text-dark-500 italic">null</span>;
    if (typeof val === 'boolean') {
      return val ? (
        <span className="text-green-400 font-medium">true</span>
      ) : (
        <span className="text-red-400 font-medium">false</span>
      );
    }
    if (hiddenCols.has(col)) return <span className="text-dark-500">••••••</span>;
    const str = String(val);
    if (str.length > 60) return str.slice(0, 60) + '…';
    return str;
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-primary-500/20 flex items-center justify-center">
            <Database className="w-6 h-6 text-primary-500" />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold">Админ-панель</h1>
            <p className="text-dark-400 text-sm">Управление базой данных</p>
          </div>
        </div>
      </div>

      {/* Model Tabs */}
      <div className="card p-4 overflow-x-auto">
        <div className="flex flex-wrap gap-2">
          {models.map((m) => (
            <button
              key={m.key}
              onClick={() => handleSelectModel(m.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                selectedModel === m.key
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                  : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {selectedModel && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="card p-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type="text"
                  placeholder="Поиск..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="input pl-10 py-2 text-sm"
                />
              </div>
              <button
                onClick={handleSearch}
                className="btn-secondary py-2 px-4 text-sm"
              >
                Найти
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={loadRecords} className="btn-secondary py-2 px-3" title="Обновить">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={openCreate} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Добавить
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="card border-red-500/30 bg-red-500/10 p-4 flex items-center gap-3 text-red-400">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm">{error}</p>
              <button onClick={() => setError('')} className="ml-auto">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              {loading && !data ? (
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                </div>
              ) : data?.records?.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-dark-400">
                  <Table className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-lg font-medium">Нет записей</p>
                  <p className="text-sm">Таблица пуста или ничего не найдено</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-dark-700/50">
                      <th className="p-3 text-left text-dark-400 font-medium text-xs uppercase tracking-wider sticky left-0 bg-dark-900">
                        Действия
                      </th>
                      {columns.map((col) => (
                        <th
                          key={col}
                          className="p-3 text-left text-dark-400 font-medium text-xs uppercase tracking-wider whitespace-nowrap"
                        >
                          <div className="flex items-center gap-1">
                            {col}
                            {col === 'password' && (
                              <button
                                onClick={() => {
                                  const next = new Set(hiddenCols);
                                  next.has(col) ? next.delete(col) : next.add(col);
                                  setHiddenCols(next);
                                }}
                                className="ml-1 text-dark-500 hover:text-dark-300"
                              >
                                {hiddenCols.has(col) ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data?.records?.map((record: any, idx: number) => (
                      <tr
                        key={record.id || idx}
                        className="border-b border-dark-800/50 hover:bg-dark-800/30 transition-colors"
                      >
                        <td className="p-3 sticky left-0 bg-dark-900/95">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openView(record)}
                              className="p-1.5 rounded-lg text-dark-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                              title="Просмотр"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEdit(record)}
                              className="p-1.5 rounded-lg text-dark-400 hover:text-primary-500 hover:bg-primary-500/10 transition-colors"
                              title="Редактировать"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteId(record.id)}
                              className="p-1.5 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        {columns.map((col) => (
                          <td key={col} className="p-3 whitespace-nowrap max-w-[300px] truncate">
                            {formatValue(record[col], col)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Pagination */}
          {data && data.pages > 1 && (
            <div className="card p-4 flex items-center justify-between">
              <p className="text-sm text-dark-400">
                Записей: <span className="text-white font-medium">{data.total}</span> · Страница{' '}
                <span className="text-white font-medium">{data.page}</span> из{' '}
                <span className="text-white font-medium">{data.pages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="btn-secondary py-2 px-3 text-sm disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {/* Page numbers */}
                {Array.from({ length: Math.min(5, data.pages) }, (_, i) => {
                  let pNum: number;
                  if (data.pages <= 5) {
                    pNum = i + 1;
                  } else if (page <= 3) {
                    pNum = i + 1;
                  } else if (page >= data.pages - 2) {
                    pNum = data.pages - 4 + i;
                  } else {
                    pNum = page - 2 + i;
                  }
                  return (
                    <button
                      key={pNum}
                      onClick={() => setPage(pNum)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        pNum === page
                          ? 'bg-primary-500 text-white'
                          : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  disabled={page >= data.pages}
                  className="btn-secondary py-2 px-3 text-sm disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* No model selected */}
      {!selectedModel && (
        <div className="card flex flex-col items-center justify-center p-16 text-dark-400">
          <Database className="w-16 h-16 mb-4 opacity-30" />
          <p className="text-xl font-heading font-bold text-white mb-1">Выберите таблицу</p>
          <p className="text-sm">Нажмите на одну из таблиц выше, чтобы начать работу</p>
        </div>
      )}

      {/* VIEW / EDIT / CREATE MODAL */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-dark-900 border border-dark-700/50 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-dark-700/50">
              <h2 className="text-lg font-heading font-bold flex items-center gap-2">
                {modalMode === 'view' && <Eye className="w-5 h-5 text-blue-400" />}
                {modalMode === 'edit' && <Pencil className="w-5 h-5 text-primary-500" />}
                {modalMode === 'create' && <Plus className="w-5 h-5 text-green-400" />}
                {modalMode === 'view' ? 'Просмотр записи' : modalMode === 'edit' ? 'Редактирование' : 'Новая запись'}
              </h2>
              <button onClick={closeModal} className="p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto max-h-[60vh] space-y-4">
              {modalMode === 'view' && editRecord ? (
                // View mode: display all fields
                Object.entries(editRecord).map(([key, value]) => (
                  <div key={key} className="flex gap-3">
                    <span className="text-dark-400 text-sm font-medium min-w-[140px] pt-1 shrink-0">{key}</span>
                    <div className="flex-1 bg-dark-800 rounded-xl px-4 py-2.5 text-sm break-all">
                      {value === null || value === undefined ? (
                        <span className="text-dark-500 italic">null</span>
                      ) : typeof value === 'boolean' ? (
                        <span className={value ? 'text-green-400' : 'text-red-400'}>{String(value)}</span>
                      ) : (
                        String(value)
                      )}
                    </div>
                  </div>
                ))
              ) : (
                // Edit / Create mode: form fields
                Object.entries(editForm).map(([key, value]) => {
                  // Skip auto fields in create mode
                  if (modalMode === 'create' && (key === 'id' || key === 'createdAt' || key === 'updatedAt')) return null;
                  // Disable auto fields in edit mode
                  const isReadOnly = modalMode === 'edit' && (key === 'id' || key === 'createdAt' || key === 'updatedAt');

                  return (
                    <div key={key}>
                      <label className="block text-sm font-medium text-dark-300 mb-1.5">{key}</label>
                      {typeof value === 'boolean' || value === 'true' || value === 'false' ? (
                        <select
                          value={String(editForm[key] ?? false)}
                          onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value === 'true' })}
                          disabled={isReadOnly}
                          className="input py-2 text-sm disabled:opacity-50"
                        >
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      ) : String(value || '').length > 100 ? (
                        <textarea
                          value={editForm[key] ?? ''}
                          onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
                          disabled={isReadOnly}
                          rows={4}
                          className="input py-2 text-sm disabled:opacity-50 resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={editForm[key] ?? ''}
                          onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
                          disabled={isReadOnly}
                          className="input py-2 text-sm disabled:opacity-50"
                          placeholder={isReadOnly ? '(авто)' : `Введите ${key}`}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            {modalMode !== 'view' && (
              <div className="flex items-center justify-end gap-3 p-5 border-t border-dark-700/50">
                <button onClick={closeModal} className="btn-secondary py-2 px-5 text-sm">
                  Отмена
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary py-2 px-5 text-sm flex items-center gap-2"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {modalMode === 'create' ? 'Создать' : 'Сохранить'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-dark-900 border border-dark-700/50 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center mb-4">
                <Trash2 className="w-7 h-7 text-red-400" />
              </div>
              <h3 className="text-lg font-heading font-bold mb-2">Удалить запись?</h3>
              <p className="text-dark-400 text-sm mb-6">Это действие нельзя отменить. Запись будет удалена навсегда.</p>
              <div className="flex items-center gap-3 w-full">
                <button onClick={() => setDeleteId(null)} className="btn-secondary py-2 flex-1 text-sm">
                  Отмена
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-xl transition-all duration-200 active:scale-95 text-sm flex items-center justify-center gap-2"
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Удалить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
