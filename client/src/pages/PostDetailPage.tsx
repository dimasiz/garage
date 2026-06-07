import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { postsAPI, commentsAPI } from '../api';
import PostCard from '../components/PostCard';
import { useAuth } from '../contexts/AuthContext';
import { Send, Loader2, ArrowLeft, Reply } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      postsAPI.getPost(id),
      commentsAPI.getForPost(id),
    ])
      .then(([postRes, commentsRes]) => {
        setPost(postRes.data);
        setComments(commentsRes.data);
      })
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleComment = async () => {
    if (!newComment.trim() || !id) return;
    setSending(true);
    try {
      const res = await commentsAPI.add(id, newComment, replyTo?.id);
      if (replyTo) {
        setComments((prev) => prev.map((c) =>
          c.id === replyTo.id ? { ...c, replies: [...(c.replies || []), res.data] } : c
        ));
      } else {
        setComments((prev) => [res.data, ...prev]);
      }
      setNewComment('');
      setReplyTo(null);
    } catch {
      toast.error('Ошибка при отправке');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="card p-12 text-center">
        <p className="text-dark-400 text-lg">Пост не найден</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Назад к ленте
      </Link>

      <PostCard post={post} />

      {/* Comments */}
      <div className="card p-4">
        <h3 className="font-semibold text-white mb-4">Комментарии ({comments.length})</h3>

        {/* Comment input */}
        <div className="flex gap-3 mb-6">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="w-8 h-8 avatar flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-sm font-bold flex-shrink-0">
              {user?.displayName?.[0]}
            </div>
          )}
          <div className="flex-1">
            {replyTo && (
              <div className="flex items-center gap-2 mb-2 text-xs text-dark-400">
                <Reply className="w-3 h-3" />
                Ответ для {replyTo.user.displayName}
                <button onClick={() => setReplyTo(null)} className="text-primary-500 hover:underline">Отмена</button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleComment()}
                className="input flex-1 text-sm py-2"
                placeholder="Написать комментарий..."
              />
              <button
                onClick={handleComment}
                disabled={!newComment.trim() || sending}
                className="btn-primary px-3 py-2 sm:w-auto w-full flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Comments list */}
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id}>
              <div className="flex gap-3">
                <Link to={`/profile/${comment.user.username}`}>
                  {comment.user.avatar ? (
                    <img src={comment.user.avatar} alt="" className="w-8 h-8 avatar" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-accent-500/20 flex items-center justify-center text-accent-500 text-sm font-bold">
                      {comment.user.displayName[0]}
                    </div>
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="bg-dark-800 rounded-xl px-3 py-2">
                    <Link to={`/profile/${comment.user.username}`} className="font-semibold text-sm text-white hover:text-primary-500">
                      {comment.user.displayName}
                    </Link>
                    <p className="text-sm text-dark-200 mt-0.5">{comment.content}</p>
                  </div>
                  <div className="flex items-center gap-3 mt-1 px-1">
                    <span className="text-xs text-dark-500">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ru })}
                    </span>
                    <button
                      onClick={() => setReplyTo(comment)}
                      className="text-xs text-dark-400 hover:text-primary-500 font-medium"
                    >
                      Ответить
                    </button>
                  </div>

                  {/* Replies */}
                  {comment.replies?.length > 0 && (
                    <div className="mt-3 ml-2 sm:ml-4 space-y-3 border-l-2 border-dark-700 pl-3">
                      {comment.replies.map((reply: any) => (
                        <div key={reply.id} className="flex gap-2">
                          <Link to={`/profile/${reply.user.username}`}>
                            {reply.user.avatar ? (
                              <img src={reply.user.avatar} alt="" className="w-6 h-6 avatar" />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-accent-500/20 flex items-center justify-center text-accent-500 text-[10px] font-bold">
                                {reply.user.displayName[0]}
                              </div>
                            )}
                          </Link>
                          <div>
                            <div className="bg-dark-800 rounded-xl px-3 py-2">
                              <Link to={`/profile/${reply.user.username}`} className="font-semibold text-xs text-white hover:text-primary-500">
                                {reply.user.displayName}
                              </Link>
                              <p className="text-xs text-dark-200 mt-0.5">{reply.content}</p>
                            </div>
                            <span className="text-[10px] text-dark-500 ml-2">
                              {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true, locale: ru })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {comments.length === 0 && (
            <p className="text-center text-dark-500 text-sm py-4">Пока нет комментариев</p>
          )}
        </div>
      </div>
    </div>
  );
}
