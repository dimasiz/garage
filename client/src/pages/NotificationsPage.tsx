import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { notificationsAPI } from '../api';
import { Bell, Heart, MessageCircle, UserPlus, Share2, Calendar, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

const iconMap: Record<string, React.ElementType> = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
  repost: Share2,
  event: Calendar,
  message: MessageCircle,
};

const colorMap: Record<string, string> = {
  like: 'text-primary-500 bg-primary-500/10',
  comment: 'text-accent-500 bg-accent-500/10',
  follow: 'text-blue-500 bg-blue-500/10',
  repost: 'text-green-500 bg-green-500/10',
  event: 'text-yellow-500 bg-yellow-500/10',
  message: 'text-purple-500 bg-purple-500/10',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsAPI.getAll()
      .then((res) => {
        setNotifications(res.data);
        notificationsAPI.markRead();
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <Bell className="w-7 h-7" /> Уведомления
      </h1>

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">Нет уведомлений</p>
        </div>
      ) : (
        <div className="space-y-1">
          {notifications.map((notif) => {
            const Icon = iconMap[notif.type] || Bell;
            const color = colorMap[notif.type] || 'text-dark-400 bg-dark-700';
            return (
              <div
                key={notif.id}
                className={`card p-4 flex items-center gap-3 transition-colors ${
                  !notif.isRead ? 'border-primary-500/20 bg-primary-500/5' : ''
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark-200">
                    {notif.sender && (
                      <Link to={`/profile/${notif.sender.username}`} className="font-semibold text-white hover:text-primary-500">
                        {notif.sender.displayName}
                      </Link>
                    )}{' '}
                    {notif.content}
                  </p>
                  <p className="text-xs text-dark-500 mt-0.5">
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: ru })}
                  </p>
                </div>
                {notif.sender?.avatar && (
                  <Link to={`/profile/${notif.sender.username}`}>
                    <img src={notif.sender.avatar} alt="" className="w-8 h-8 avatar" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
