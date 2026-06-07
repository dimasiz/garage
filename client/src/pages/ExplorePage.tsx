import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../api';
import PostCard from '../components/PostCard';
import { Search, Loader2, SlidersHorizontal, Sparkles, Hash, ArrowRight } from 'lucide-react';

const TREND_TAGS = [
  { label: 'дрифт', hint: 'задний привод, площадки' },
  { label: 'JDM', hint: 'японская классика' },
  { label: 'stance', hint: 'посадка и диски' },
  { label: 'трек', hint: 'круги и время' },
  { label: 'чип', hint: 'прошивка и крутящий' },
  { label: 'турбо', hint: 'наддув и интеркулер' },
  { label: 'детейлинг', hint: 'уход за кузовом' },
  { label: 'диагностика', hint: 'логи и ошибки ECU' },
  { label: 'garazh_dnevnik', hint: 'отчеты по этапам' },
  { label: 'электро', hint: 'CAN, датчики, приборы' },
  { label: 'выхлоп', hint: 'звук и конфиги' },
  { label: 'тормоза', hint: 'диски, колодки, трек' },
];

export default function ExplorePage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [view, setView] = useState<'grid' | 'feed'>('grid');
  const pageRef = useRef(1);
  const fetchingRef = useRef(false);

  const loadExplore = useCallback(async (reset: boolean) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    const nextPage = reset ? 1 : pageRef.current + 1;
    if (reset) setLoading(true);
    else setLoadingMore(true);
    try {
      const res = await postsAPI.getExplore(nextPage);
      setPosts((prev) => (reset ? res.data.posts : [...prev, ...res.data.posts]));
      setHasMore(res.data.hasMore);
      pageRef.current = nextPage;
    } catch {
      // silence
    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    pageRef.current = 1;
    loadExplore(true);
  }, [loadExplore]);

  useEffect(() => {
    const onScroll = () => {
      if (!hasMore || loading || loadingMore || fetchingRef.current) return;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.offsetHeight - 480;
      if (nearBottom) loadExplore(false);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [hasMore, loading, loadingMore, loadExplore]);

  return (
    <div className="space-y-6">
      <Link
        to="/search"
        className="flex items-center gap-3 w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-dark-400 hover:border-dark-500 transition-colors"
      >
        <Search className="w-5 h-5 shrink-0" />
        <span>Поиск по автомобилям, пользователям, тегам...</span>
      </Link>

      <div className="card p-5 bg-gradient-to-br from-primary-500/10 via-dark-800 to-accent-500/5 border-primary-500/20">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary-500/20 text-primary-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-lg">Добро пожаловать в обзор</h2>
            <p className="text-dark-400 text-sm mt-1 leading-relaxed">
              Здесь собраны свежие посты со всего «Гараж» — идеально, чтобы найти вдохновение для
              проекта, посмотреть чужие билды и подписаться на авторов. Ниже — популярные темы и
              быстрые разделы.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-dark-700 text-primary-400 hover:bg-dark-600 transition-colors"
              >
                Проекты <ArrowRight className="w-3 h-3" />
              </Link>
              <Link
                to="/market"
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-dark-700 text-accent-400 hover:bg-dark-600 transition-colors"
              >
                Рынок <ArrowRight className="w-3 h-3" />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-dark-700 text-white/80 hover:bg-dark-600 transition-colors"
              >
                Встречи <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 text-dark-300 text-sm font-medium mb-2">
          <Hash className="w-4 h-4 text-primary-500" />
          Что сейчас ищут
        </div>
        <div className="flex flex-wrap gap-2">
          {TREND_TAGS.map((t) => (
            <Link
              key={t.label}
              to="/search"
              state={{ exploreTag: t.label }}
              className="group px-3 py-2 rounded-xl bg-dark-800 border border-dark-600 hover:border-primary-500/40 transition-colors"
            >
              <span className="text-white text-sm font-medium">#{t.label}</span>
              <span className="block text-[11px] text-dark-500 group-hover:text-dark-400">{t.hint}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-white">Обзор</h2>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link to="/search" className="btn-secondary text-sm py-2 px-4 flex-1 sm:flex-none flex items-center justify-center gap-2">
            <SlidersHorizontal className="w-4 h-4" /> Фильтры
          </Link>
          <div className="flex bg-dark-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`px-3 py-1 rounded-md text-sm ${view === 'grid' ? 'bg-dark-600 text-white' : 'text-dark-400'}`}
            >
              ▦
            </button>
            <button
              type="button"
              onClick={() => setView('feed')}
              className={`px-3 py-1 rounded-md text-sm ${view === 'feed' ? 'bg-dark-600 text-white' : 'text-dark-400'}`}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {loading && posts.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} compact />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {loadingMore && (
        <div className="flex justify-center py-6">
          <Loader2 className="w-7 h-7 text-primary-500 animate-spin" />
        </div>
      )}

      {!hasMore && posts.length > 0 && (
        <p className="text-center text-dark-500 text-sm py-4">Вы дошли до конца обзора</p>
      )}
    </div>
  );
}
