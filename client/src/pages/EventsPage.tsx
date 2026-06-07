import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsAPI } from '../api';
import { Calendar, MapPin, Users, Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', location: '', date: '', maxPeople: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    eventsAPI.getAll()
      .then((res) => setEvents(res.data.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.location || !form.date) return;
    setCreating(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
      const res = await eventsAPI.create(formData);
      setEvents((prev) => [res.data, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', location: '', date: '', maxPeople: '' });
    } catch {
      // silence
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-4 border-dark-600/80 bg-dark-800/50">
        <p className="text-sm text-dark-300 leading-relaxed">
          Здесь — слёты, трек-дни, миты и выставки. Создавайте встречу, указывайте место и время: в ленте
          и уведомлениях участники не пропустят событие. Показываются только предстоящие мероприятия.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Calendar className="w-7 h-7 text-accent-500" /> Встречи и мероприятия
        </h1>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary w-full sm:w-auto justify-center flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Создать
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="card p-4 space-y-3">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="Название (BMW Meetup Москва)" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-none" rows={3} placeholder="Описание..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input text-sm" placeholder="Место (адрес)" />
            <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input text-sm" type="datetime-local" />
            <input value={form.maxPeople} onChange={(e) => setForm({ ...form, maxPeople: e.target.value })} className="input text-sm" type="number" placeholder="Макс. участников" />
          </div>
          <button type="submit" disabled={creating} className="btn-primary">{creating ? 'Создание...' : 'Создать встречу'}</button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>
      ) : events.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">Мероприятий пока нет</p>
          <p className="text-dark-500 text-sm mt-1">Создайте первую автомобильную встречу!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <Link key={event.id} to={`/event/${event.id}`} className="card p-5 block group hover:border-primary-500/30 transition-colors">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-primary-500/10 rounded-xl flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-primary-500">
                    {format(new Date(event.date), 'd')}
                  </span>
                  <span className="text-xs text-primary-400 uppercase">
                    {format(new Date(event.date), 'LLL', { locale: ru })}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white group-hover:text-primary-500 transition-colors text-lg">{event.title}</h3>
                  {event.description && (
                    <p className="text-sm text-dark-400 mt-1 line-clamp-2">{event.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-dark-400">
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {event.location}</span>
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {event._count?.participants || 0} участников</span>
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {format(new Date(event.date), 'HH:mm')}</span>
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
