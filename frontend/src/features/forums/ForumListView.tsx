import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { ForumTopic, ForumPost } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { MessageSquare, ThumbsUp, Heart, Pin, Send } from 'lucide-react';

export const ForumListView: React.FC = () => {
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<ForumTopic | null>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [replyText, setReplyText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTopics = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/forums/topics/');
      const list = res.data.results || res.data;
      setTopics(list);
      if (list.length > 0 && !selectedTopic) {
        setSelectedTopic(list[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (selectedTopic) {
      apiClient.get(`/forums/topics/${selectedTopic.id}/posts/`).then((res) => {
        setPosts(res.data.results || res.data);
      });
    }
  }, [selectedTopic]);

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/forums/topics/', {
        section: topics[0]?.section || 1,
        title: newTitle,
        content: newContent,
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewContent('');
      fetchTopics();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creando tema.');
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic || !replyText.trim()) return;
    try {
      await apiClient.post('/forums/posts/', {
        topic: selectedTopic.id,
        content: replyText,
      });
      setReplyText('');
      // Recargar posts
      const res = await apiClient.get(`/forums/topics/${selectedTopic.id}/posts/`);
      setPosts(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReact = async (postId: number, reactionType: string) => {
    try {
      await apiClient.post(`/forums/posts/${postId}/react/`, { reaction_type: reactionType });
      if (selectedTopic) {
        const res = await apiClient.get(`/forums/topics/${selectedTopic.id}/posts/`);
        setPosts(res.data.results || res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Foros de Discusión</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Debates académicos, consultas sobre tareas y respuestas de profesores.
          </p>
        </div>

        <Button onClick={() => setShowCreateModal(true)} leftIcon={<MessageSquare className="w-4 h-4" />}>
          Nuevo Tema de Debate
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Topics List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Hilos de Conversación</h3>
          {topics.map((t) => (
            <Card
              key={t.id}
              onClick={() => setSelectedTopic(t)}
              padding="sm"
              className={`cursor-pointer transition-all ${
                selectedTopic?.id === t.id
                  ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20'
                  : 'hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  {t.is_pinned && (
                    <Badge variant="warning" size="sm" className="gap-1">
                      <Pin className="w-3 h-3" /> Fijado
                    </Badge>
                  )}
                  <span className="text-[10px] text-slate-400">{new Date(t.created_at).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 line-clamp-1">{t.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Por {t.author?.full_name}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Right: Selected Topic & Nested Replies */}
        <div className="lg:col-span-2 space-y-4">
          {selectedTopic && (
            <>
              <Card padding="lg" className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-100">
                      {selectedTopic.title}
                    </h2>
                    <p className="text-xs text-slate-400">Publicado por {selectedTopic.author?.full_name}</p>
                  </div>
                  <Badge variant="info">{selectedTopic.posts_count} respuestas</Badge>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-navy-950 rounded-xl text-sm text-slate-700 dark:text-slate-300">
                  {selectedTopic.content}
                </div>
              </Card>

              {/* Replies */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Respuestas ({posts.length})</h3>

                {posts.map((p) => (
                  <Card key={p.id} padding="md" className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{p.author?.full_name}</span>
                      <span className="text-slate-400">{new Date(p.created_at).toLocaleString()}</span>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300">{p.content}</p>

                    <div className="flex items-center space-x-3 pt-2 text-xs">
                      <button
                        onClick={() => handleReact(p.id, 'LIKE')}
                        className="flex items-center space-x-1 text-slate-400 hover:text-brand-500 transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{p.reactions_count}</span>
                      </button>
                      <button
                        onClick={() => handleReact(p.id, 'HEART')}
                        className="flex items-center space-x-1 text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Nested Replies */}
                    {p.replies && p.replies.length > 0 && (
                      <div className="pl-4 border-l-2 border-brand-500 space-y-2 mt-3 pt-2">
                        {p.replies.map((reply) => (
                          <div key={reply.id} className="text-xs space-y-1">
                            <span className="font-bold text-brand-600 dark:text-brand-400">{reply.author?.full_name}:</span>
                            <p className="text-slate-600 dark:text-slate-300">{reply.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>

              {/* Reply Box */}
              <form onSubmit={handlePostReply} className="flex gap-2">
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Escribe tu respuesta o aclaración para el grupo..."
                  className="flex-1 p-3 bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
                <Button type="submit" variant="primary" className="self-end" leftIcon={<Send className="w-4 h-4" />}>
                  Responder
                </Button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Modal Nuevo Tema */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Crear Nuevo Tema de Foro">
        <form onSubmit={handleCreateTopic} className="space-y-4">
          <Input
            label="Título del Tema / Pregunta"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Ej. Dudas sobre la normalización 3NF del Proyecto 1"
            required
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
              Contenido Explicativo
            </label>
            <textarea
              rows={4}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full p-3 bg-white dark:bg-navy-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              placeholder="Explica detalladamente la duda o tema a debatir..."
              required
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowCreateModal(false)}>
              Cancelar
            </Button>
            <Button type="submit">Publicar Tema</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
