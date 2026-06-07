import React, { useEffect, useState } from 'react';
import { achievementsAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { Trophy, Lock, CheckCircle, Loader2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AchievementsPage() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [userAch, setUserAch] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      achievementsAPI.getAll(),
      achievementsAPI.getUserAchievements(user.id),
      achievementsAPI.check(),
    ])
      .then(([allRes, userRes, checkRes]) => {
        setAchievements(allRes.data);
        setUserAch(userRes.data);
        setStats(checkRes.data.stats);
        if (checkRes.data.unlocked?.length > 0) {
          checkRes.data.unlocked.forEach((a: any) => {
            toast.success(`🏆 Достижение разблокировано: ${a.title}`);
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;
  }

  const unlockedIds = new Set(userAch.map((ua) => ua.achievementId));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <Trophy className="w-7 h-7 text-yellow-500" /> Достижения
      </h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-white">{stats.posts_count}</p>
            <p className="text-xs text-dark-400 mt-1">Постов</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-primary-500">{stats.likes_received}</p>
            <p className="text-xs text-dark-400 mt-1">Лайков получено</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-accent-500">{stats.followers_count}</p>
            <p className="text-xs text-dark-400 mt-1">Подписчиков</p>
          </div>
        </div>
      )}

      {/* Unlocked */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" /> Разблокированные ({userAch.length})
        </h2>
        {userAch.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {userAch.map((ua) => (
              <div key={ua.id} className="card p-4 flex items-center gap-4 border-yellow-500/20 bg-yellow-500/5">
                <div className="text-4xl">{ua.achievement.icon}</div>
                <div>
                  <h3 className="font-semibold text-white flex items-center gap-1">
                    {ua.achievement.title}
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </h3>
                  <p className="text-sm text-dark-400">{ua.achievement.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-dark-500 text-sm">Пока нет достижений. Публикуйте посты и собирайте подписчиков!</p>
        )}
      </div>

      {/* All achievements */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-3">Все достижения</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.map((ach) => {
            const unlocked = unlockedIds.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`card p-4 flex items-center gap-4 transition-colors ${
                  unlocked ? 'border-yellow-500/20 bg-yellow-500/5' : 'opacity-60'
                }`}
              >
                <div className={`text-4xl ${!unlocked ? 'grayscale' : ''}`}>{ach.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    {ach.title}
                    {unlocked ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <Lock className="w-4 h-4 text-dark-500" />
                    )}
                  </h3>
                  <p className="text-sm text-dark-400">{ach.description}</p>
                  <p className="text-xs text-dark-500 mt-1">Порог: {ach.threshold}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
