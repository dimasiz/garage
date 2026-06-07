import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { eventsAPI } from '../api';
import { ArrowLeft, MapPin, Calendar, Users, UserPlus, UserMinus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    eventsAPI.getOne(id)
      .then((res) => setEvent(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleJoin = async () => {
    if (!id) return;
    try {
      const res = await eventsAPI.join(id);
      setEvent((prev: any) => ({
        ...prev,
        isJoined: res.data.joined,
        _count: { ...prev._count, participants: res.data.joined ? prev._count.participants + 1 : prev._count.participants - 1 },
      }));
      toast.success(res.data.joined ? 'Вы присоединились!' : 'Вы покинули мероприятие');
    } catch {
      toast.error('Ошибка');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;
  if (!event) return <div className="card p-12 text-center text-dark-400">Мероприятие не найдено</div>;

  return (
    <div className="space-y-6">
      <Link to="/events" className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> К мероприятиям
      </Link>

      <div className="card overflow-hidden">
        {event.cover ? (
          <img src={event.cover} alt="" className="w-full h-56 object-cover" />
        ) : (
          <div className="w-full h-40 bg-gradient-to-br from-accent-500/20 to-primary-500/20 flex items-center justify-center">
            <Calendar className="w-16 h-16 text-dark-500" />
          </div>
        )}

        <div className="p-6">
          <h1 className="text-2xl font-bold text-white">{event.title}</h1>

          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-dark-300">
            <span className="flex items-center gap-2 bg-primary-500/10 text-primary-500 px-3 py-1.5 rounded-lg">
              <Calendar className="w-4 h-4" />
              {format(new Date(event.date), "d MMMM yyyy, HH:mm", { locale: ru })}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent-500" /> {event.location}
            </span>
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4" /> {event._count.participants} участников
              {event.maxPeople && <span className="text-dark-500">/ {event.maxPeople} макс.</span>}
            </span>
          </div>

          {event.description && (
            <p className="text-dark-200 mt-4 leading-relaxed whitespace-pre-wrap">{event.description}</p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleJoin}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                event.isJoined
                  ? 'bg-dark-700 text-dark-300 border border-dark-600 hover:border-primary-500 hover:text-primary-500'
                  : 'btn-primary'
              }`}
            >
              {event.isJoined ? <><UserMinus className="w-5 h-5" /> Не поеду</> : <><UserPlus className="w-5 h-5" /> Поеду!</>}
            </button>
          </div>

          {/* Organizer */}
          <div className="mt-6 p-3 bg-dark-800 rounded-xl">
            <p className="text-xs text-dark-500 mb-2">Организатор</p>
            <Link to={`/profile/${event.user.username}`} className="flex items-center gap-2">
              {event.user.avatar ? (
                <img src={event.user.avatar} alt="" className="w-8 h-8 avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-sm font-bold">
                  {event.user.displayName[0]}
                </div>
              )}
              <span className="font-medium text-white hover:text-primary-500">{event.user.displayName}</span>
            </Link>
          </div>

          {/* Participants */}
          {event.participants?.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-white mb-3">Участники ({event.participants.length})</h3>
              <div className="flex flex-wrap gap-2">
                {event.participants.map((p: any) => (
                  <Link key={p.id} to={`/profile/${p.user.username}`} className="flex items-center gap-2 bg-dark-800 rounded-xl px-3 py-2 hover:bg-dark-700 transition-colors">
                    {p.user.avatar ? (
                      <img src={p.user.avatar} alt="" className="w-6 h-6 avatar" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-[10px] font-bold">
                        {p.user.displayName[0]}
                      </div>
                    )}
                    <span className="text-sm text-dark-300">{p.user.displayName}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
