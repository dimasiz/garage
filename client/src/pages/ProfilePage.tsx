import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usersAPI, postsAPI, projectsAPI } from '../api';
import PostCard from '../components/PostCard';
import { useAuth } from '../contexts/AuthContext';
import {
  Settings, MessageCircle, UserPlus, UserMinus, MapPin, Calendar,
  Car, Wrench, Grid3X3, Bookmark, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'posts' | 'projects' | 'saved'>('posts');
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    usersAPI.getProfile(username)
      .then((res) => {
        setProfile(res.data);
        setFollowing(res.data.isFollowing);
        return Promise.all([
          postsAPI.getUserPosts(res.data.id),
          projectsAPI.getUserProjects(res.data.id),
        ]);
      })
      .then(([postsRes, projRes]) => {
        setPosts(postsRes.data.posts);
        setProjects(projRes.data);
      })
      .catch(() => toast.error('Пользователь не найден'))
      .finally(() => setLoading(false));
  }, [username]);

  const handleFollow = async () => {
    if (!profile) return;
    try {
      const res = await usersAPI.follow(profile.id);
      setFollowing(res.data.following);
      setProfile((p: any) => ({
        ...p,
        _count: {
          ...p._count,
          followers: res.data.following ? p._count.followers + 1 : p._count.followers - 1,
        },
      }));
    } catch {
      toast.error('Ошибка');
    }
  };

  const handleMessage = async () => {
    if (!profile) return;
    try {
      const res = await (await import('../api')).chatAPI.createConversation(profile.id);
      navigate(`/chat/${res.data.id}`);
    } catch {
      toast.error('Ошибка');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card p-12 text-center">
        <p className="text-dark-400 text-lg">Пользователь не найден</p>
      </div>
    );
  }

  const isOwn = currentUser?.id === profile.id;

  return (
    <div className="space-y-6">
      {/* Cover + Avatar */}
      <div className="card overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-primary-500/20 via-dark-800 to-accent-500/20 relative">
          {profile.cover && (
            <img src={profile.cover} alt="" className="w-full h-full object-cover" />
          )}
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end -mt-12 mb-4">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="w-24 h-24 avatar border-4 border-dark-900" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary-500/20 border-4 border-dark-900 flex items-center justify-center text-primary-500 text-3xl font-bold">
                {profile.displayName[0]}
              </div>
            )}
            <div className="sm:ml-auto flex flex-wrap items-center gap-2">
              {isOwn ? (
                <Link to="/settings" className="btn-secondary flex items-center gap-2 text-sm">
                  <Settings className="w-4 h-4" /> Редактировать
                </Link>
              ) : (
                <>
                  <button onClick={handleMessage} className="btn-secondary flex items-center gap-2 text-sm">
                    <MessageCircle className="w-4 h-4" /> Написать
                  </button>
                  <button
                    onClick={handleFollow}
                    className={`flex items-center gap-2 text-sm font-semibold py-2.5 px-5 rounded-xl transition-all ${
                      following
                        ? 'bg-dark-700 text-dark-300 border border-dark-600 hover:border-primary-500 hover:text-primary-500'
                        : 'btn-primary'
                    }`}
                  >
                    {following ? <><UserMinus className="w-4 h-4" /> Отписаться</> : <><UserPlus className="w-4 h-4" /> Подписаться</>}
                  </button>
                </>
              )}
            </div>
          </div>

          <h1 className="text-xl font-bold text-white">
            {profile.displayName}
            {profile.isVerified && <span className="ml-2 text-accent-500">✓</span>}
          </h1>
          <p className="text-dark-400 text-sm">@{profile.username}</p>

          {profile.bio && (
            <p className="text-dark-200 text-sm mt-2 whitespace-pre-wrap">{profile.bio}</p>
          )}

          <div className="flex items-center flex-wrap gap-4 mt-3 text-sm text-dark-400">
            {profile.city && (
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {profile.city}</span>
            )}
            {profile.birthDate && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {format(new Date(profile.birthDate), 'd MMMM yyyy', { locale: ru })}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> {format(new Date(profile.createdAt), 'LLLL yyyy', { locale: ru })}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 mt-4">
            <div className="text-center">
              <p className="text-lg font-bold text-white">{profile._count.posts}</p>
              <p className="text-xs text-dark-400">Постов</p>
            </div>
            <div className="text-center cursor-pointer hover:opacity-80">
              <p className="text-lg font-bold text-white">{profile._count.followers}</p>
              <p className="text-xs text-dark-400">Подписчиков</p>
            </div>
            <div className="text-center cursor-pointer hover:opacity-80">
              <p className="text-lg font-bold text-white">{profile._count.following}</p>
              <p className="text-xs text-dark-400">Подписок</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cars */}
      {profile.cars && profile.cars.length > 0 && (
        <div className="card p-4">
          <h3 className="flex items-center gap-2 font-semibold text-white mb-3">
            <Car className="w-5 h-5 text-primary-500" /> Гараж
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {profile.cars.map((car: any) => (
              <div key={car.id} className="min-w-[200px] bg-dark-800 rounded-xl p-3 border border-dark-700/50">
                {car.photo && (
                  <img src={car.photo} alt="" className="w-full h-24 object-cover rounded-lg mb-2" />
                )}
                <p className="font-semibold text-sm text-white">{car.make} {car.model}</p>
                <p className="text-xs text-dark-400">{car.year} · {car.engineType}</p>
                {car.horsepower && (
                  <span className="badge bg-primary-500/10 text-primary-500 mt-1 text-[10px]">
                    {car.horsepower} л.с.
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-dark-800/50 rounded-xl p-1">
        <button
          onClick={() => setTab('posts')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'posts' ? 'bg-dark-700 text-white' : 'text-dark-400 hover:text-white'
          }`}
        >
          <Grid3X3 className="w-4 h-4" /> Посты
        </button>
        <button
          onClick={() => setTab('projects')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'projects' ? 'bg-dark-700 text-white' : 'text-dark-400 hover:text-white'
          }`}
        >
          <Wrench className="w-4 h-4" /> Проекты
        </button>
        {isOwn && (
          <button
            onClick={() => setTab('saved')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              tab === 'saved' ? 'bg-dark-700 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-4 h-4" /> Сохранённые
          </button>
        )}
      </div>

      {/* Posts Grid */}
      {tab === 'posts' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} compact />
          ))}
          {posts.length === 0 && (
            <div className="col-span-2 sm:col-span-3 py-12 text-center text-dark-500">Постов пока нет</div>
          )}
        </div>
      )}

      {/* Projects */}
      {tab === 'projects' && (
        <div className="space-y-4">
          {projects.map((project: any) => (
            <Link key={project.id} to={`/project/${project.id}`} className="card p-4 block hover:border-primary-500/30 transition-colors">
              <div className="flex items-center gap-4">
                {project.cover && (
                  <img src={project.cover} alt="" className="w-20 h-20 rounded-xl object-cover" />
                )}
                <div className="flex-1">
                  <h4 className="font-semibold text-white">{project.title}</h4>
                  <p className="text-sm text-dark-400 mt-1 line-clamp-2">{project.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`badge ${project.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-dark-600 text-dark-400'}`}>
                      {project.status === 'active' ? 'В процессе' : project.status === 'completed' ? 'Завершён' : 'Пауза'}
                    </span>
                    <span className="text-xs text-dark-400">{project._count.posts} постов</span>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 w-full bg-dark-700 rounded-full h-1.5">
                    <div
                      className="bg-primary-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${(project.doneSteps / project.totalSteps) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {projects.length === 0 && (
            <div className="py-12 text-center text-dark-500">Проектов пока нет</div>
          )}
        </div>
      )}
    </div>
  );
}
