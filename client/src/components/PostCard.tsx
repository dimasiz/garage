import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, MessageCircle, Share2, Bookmark, MoreHorizontal,
  MapPin, Play, ChevronLeft, ChevronRight, Trash2, Eye
} from 'lucide-react';
import { postsAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

interface PostCardProps {
  post: any;
  onUpdate?: () => void;
  compact?: boolean;
}

export default function PostCard({ post, onUpdate, compact }: PostCardProps) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.isLiked || false);
  const [saved, setSaved] = useState(post.isSaved || false);
  const [likesCount, setLikesCount] = useState(post._count?.likes || 0);
  const [currentImage, setCurrentImage] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleLike = async () => {
    try {
      const res = await postsAPI.like(post.id);
      setLiked(res.data.liked);
      setLikesCount((prev: number) => res.data.liked ? prev + 1 : prev - 1);
    } catch {
      toast.error('Ошибка');
    }
  };

  const handleSave = async () => {
    try {
      const res = await postsAPI.save(post.id);
      setSaved(res.data.saved);
      toast.success(res.data.saved ? 'Сохранено' : 'Удалено из закладок');
    } catch {
      toast.error('Ошибка');
    }
  };

  const handleRepost = async () => {
    try {
      await postsAPI.repost(post.id);
      toast.success('Репост выполнен');
    } catch {
      toast.error('Ошибка');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Удалить пост?')) return;
    try {
      await postsAPI.delete(post.id);
      toast.success('Пост удалён');
      onUpdate?.();
    } catch {
      toast.error('Ошибка при удалении');
    }
  };

  const images = post.images || [];
  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ru });

  const tuningLabels: Record<string, string> = {
    chip: 'Чип-тюнинг', turbo: 'Турбо', suspension: 'Подвеска',
    exterior: 'Экстерьер', interior: 'Салон', audio: 'Аудио', engine: 'Двигатель',
  };
  const isDirectVideo = !!post.videoUrl && /(\.mp4|\.webm|\.mov|\.avi)(\?.*)?$/i.test(post.videoUrl);

  if (compact) {
    return (
      <Link to={`/post/${post.id}`} className="block group relative aspect-square rounded-xl overflow-hidden bg-dark-800">
        {images[0] ? (
          <img src={images[0].url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : post.type === 'video' && post.thumbnail ? (
          <img src={post.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : post.type === 'video' && post.videoUrl && isDirectVideo ? (
          <video
            src={post.videoUrl}
            poster={post.thumbnail || undefined}
            className="w-full h-full object-cover"
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-dark-500">
            {post.type === 'video' ? <Play className="w-8 h-8" /> : <Eye className="w-8 h-8" />}
          </div>
        )}
        {post.type === 'video' && (
          <div className="absolute top-2 left-2 bg-black/60 rounded-full p-1.5 text-white">
            <Play className="w-3.5 h-3.5" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute bottom-3 left-3 flex items-center gap-3 text-white text-sm">
            <span className="flex items-center gap-1"><Heart className="w-4 h-4" /> {likesCount}</span>
            <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" /> {post._count?.comments || 0}</span>
          </div>
        </div>
        {images.length > 1 && (
          <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            {images.length}
          </div>
        )}
      </Link>
    );
  }

  return (
    <article className="card overflow-hidden slide-up">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link to={`/profile/${post.user.username}`} className="flex items-center gap-3 group">
          {post.user.avatar ? (
            <img src={post.user.avatar} alt="" className="w-10 h-10 avatar" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold">
              {post.user.displayName[0]}
            </div>
          )}
          <div>
            <p className="font-semibold text-sm text-white group-hover:text-primary-500 transition-colors">
              {post.user.displayName}
              {post.user.isVerified && <span className="ml-1 text-accent-500">✓</span>}
            </p>
            <p className="text-xs text-dark-400">
              @{post.user.username} · {timeAgo}
            </p>
          </div>
        </Link>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-dark-400 hover:text-white rounded-lg">
            <MoreHorizontal className="w-5 h-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 w-48 bg-dark-800 border border-dark-600 rounded-xl shadow-xl z-10 overflow-hidden">
              <button onClick={handleSave} className="w-full px-4 py-2.5 text-left text-sm text-dark-200 hover:bg-dark-700 flex items-center gap-2">
                <Bookmark className="w-4 h-4" /> {saved ? 'Убрать из закладок' : 'Сохранить'}
              </button>
              <button onClick={handleRepost} className="w-full px-4 py-2.5 text-left text-sm text-dark-200 hover:bg-dark-700 flex items-center gap-2">
                <Share2 className="w-4 h-4" /> Поделиться
              </button>
              {user?.id === post.userId && (
                <button onClick={handleDelete} className="w-full px-4 py-2.5 text-left text-sm text-primary-500 hover:bg-dark-700 flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Удалить
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Images Carousel */}
      {images.length > 0 && (
        <div className="relative bg-dark-800 aspect-[4/3]">
          <img
            src={images[currentImage]?.url}
            alt=""
            className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
          />
          {!imgLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={() => { setCurrentImage((prev) => (prev > 0 ? prev - 1 : images.length - 1)); setImgLoaded(false); }}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => { setCurrentImage((prev) => (prev < images.length - 1 ? prev + 1 : 0)); setImgLoaded(false); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => { setCurrentImage(i); setImgLoaded(false); }}
                    className={`w-2 h-2 rounded-full transition-all ${i === currentImage ? 'bg-white w-4' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Video */}
      {post.type === 'video' && post.videoUrl && !images.length && (
        <div className="bg-dark-800 aspect-video">
          {isDirectVideo ? (
            <video
              src={post.videoUrl}
              controls
              playsInline
              preload="metadata"
              poster={post.thumbnail || undefined}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <a
                href={post.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary-500 hover:text-primary-400"
              >
                <Play className="w-12 h-12" />
                <span className="text-sm">Смотреть видео</span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="px-4 pt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={handleLike} className="flex items-center gap-1.5 group">
            <Heart
              className={`w-6 h-6 transition-all group-hover:scale-110 ${liked ? 'fill-primary-500 text-primary-500' : 'text-dark-300 group-hover:text-primary-500'}`}
            />
            <span className={`text-sm font-medium ${liked ? 'text-primary-500' : 'text-dark-400'}`}>{likesCount}</span>
          </button>
          <Link to={`/post/${post.id}`} className="flex items-center gap-1.5 group">
            <MessageCircle className="w-6 h-6 text-dark-300 group-hover:text-accent-500 group-hover:scale-110 transition-all" />
            <span className="text-sm text-dark-400">{post._count?.comments || 0}</span>
          </Link>
          <button onClick={handleRepost} className="flex items-center gap-1.5 group">
            <Share2 className="w-5 h-5 text-dark-300 group-hover:text-green-500 group-hover:scale-110 transition-all" />
            <span className="text-sm text-dark-400">{post._count?.reposts || 0}</span>
          </button>
        </div>
        <button onClick={handleSave}>
          <Bookmark
            className={`w-6 h-6 transition-all hover:scale-110 ${saved ? 'fill-yellow-500 text-yellow-500' : 'text-dark-300 hover:text-yellow-500'}`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        {post.content && (
          <p className="text-sm text-dark-200 leading-relaxed whitespace-pre-wrap">
            <Link to={`/profile/${post.user.username}`} className="font-semibold text-white hover:text-primary-500 mr-1">
              {post.user.displayName}
            </Link>
            {post.content}
          </p>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-3">
          {post.make && (
            <span className="badge bg-primary-500/10 text-primary-500 border border-primary-500/20">
              {post.make} {post.carModel}
            </span>
          )}
          {post.tuningType && (
            <span className="badge bg-accent-500/10 text-accent-500 border border-accent-500/20">
              {tuningLabels[post.tuningType] || post.tuningType}
            </span>
          )}
          {post.horsepower && (
            <span className="badge bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
              {post.horsepower} л.с.
            </span>
          )}
          {post.location && (
            <span className="flex items-center gap-1 text-xs text-dark-400">
              <MapPin className="w-3 h-3" /> {post.location}
            </span>
          )}
        </div>

        {/* View comments link */}
        {(post._count?.comments || 0) > 0 && (
          <Link to={`/post/${post.id}`} className="block mt-2 text-sm text-dark-400 hover:text-dark-300">
            Показать комментарии ({post._count.comments})
          </Link>
        )}
      </div>
    </article>
  );
}
