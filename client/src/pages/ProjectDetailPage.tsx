import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectsAPI } from '../api';
import PostCard from '../components/PostCard';
import { ArrowLeft, Wrench, DollarSign, Clock, Loader2 } from 'lucide-react';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    projectsAPI.getOne(id)
      .then((res) => setProject(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;
  }

  if (!project) {
    return <div className="card p-12 text-center text-dark-400">Проект не найден</div>;
  }

  const progress = (project.doneSteps / project.totalSteps) * 100;

  return (
    <div className="space-y-6">
      <Link to="/projects" className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> К проектам
      </Link>

      <div className="card overflow-hidden">
        {project.cover && (
          <img src={project.cover} alt="" className="w-full h-56 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Link to={`/profile/${project.user.username}`} className="flex items-center gap-2">
              {project.user.avatar ? (
                <img src={project.user.avatar} alt="" className="w-8 h-8 avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-sm font-bold">
                  {project.user.displayName[0]}
                </div>
              )}
              <span className="text-sm font-medium text-dark-300 hover:text-primary-500">{project.user.displayName}</span>
            </Link>
            <span className={`badge ${
              project.status === 'active' ? 'bg-green-500/10 text-green-500' :
              project.status === 'completed' ? 'bg-accent-500/10 text-accent-500' :
              'bg-dark-600 text-dark-400'
            }`}>
              {project.status === 'active' ? '🔧 В процессе' : project.status === 'completed' ? '✅ Завершён' : '⏸ Пауза'}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">{project.title}</h1>
          {project.description && (
            <p className="text-dark-300 leading-relaxed whitespace-pre-wrap">{project.description}</p>
          )}

          <div className="flex items-center gap-6 mt-4 text-sm text-dark-400">
            {project.budget && (
              <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> {project.budget.toLocaleString()} BYN</span>
            )}
            {project.deadline && (
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> до {project.deadline}</span>
            )}
          </div>

          {/* Progress */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-dark-300 font-medium">Прогресс</span>
              <span className="text-white font-bold">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-dark-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-primary-500 to-accent-500 h-3 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-dark-500 mt-1">{project.doneSteps} из {project.totalSteps} этапов выполнено</p>
          </div>
        </div>
      </div>

      {/* Project posts */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-accent-500" /> Записи проекта ({project.posts?.length || 0})
        </h2>
        {project.posts?.length > 0 ? (
          <div className="space-y-6">
            {project.posts.map((post: any, i: number) => (
              <div key={post.id} className="relative">
                <div className="absolute -left-4 top-0 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-bold z-10">
                  {i + 1}
                </div>
                <div className="ml-8">
                  <PostCard post={{ ...post, user: project.user }} compact />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center text-dark-500">
            Пока нет записей в проекте
          </div>
        )}
      </div>
    </div>
  );
}
