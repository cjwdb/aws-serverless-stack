import { useState, useEffect } from 'react';
import { articleService } from '../services/api';
import type { Article } from '../types';

const Articles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
  });

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const data = await articleService.getArticles();
      setArticles(data);
    } catch (err) {
      setError('Failed to load articles');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (editingArticle) {
        const updated = await articleService.updateArticle(editingArticle.id, formData);
        setArticles(articles.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        const newArticle = await articleService.createArticle(formData);
        setArticles([newArticle, ...articles]);
      }

      setFormData({ title: '', summary: '', content: '' });
      setShowForm(false);
      setEditingArticle(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save article');
    }
  };

  const handleEdit = (article: Article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      summary: article.summary,
      content: article.content,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      await articleService.deleteArticle(id);
      setArticles(articles.filter((a) => a.id !== id));
    } catch (err) {
      setError('Failed to delete article');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingArticle(null);
    setFormData({ title: '', summary: '', content: '' });
  };

  if (loading) {
    return (
      <main className="py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xl">Loading articles...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold">My Articles</h1>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition"
              >
                Create New Article
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {showForm && (
            <div className="bg-white p-8 rounded-lg shadow-md mb-8">
              <h2 className="text-2xl font-bold mb-6">
                {editingArticle ? 'Edit Article' : 'Create New Article'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="title" className="block text-gray-700 font-semibold mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="summary" className="block text-gray-700 font-semibold mb-2">
                    Summary
                  </label>
                  <textarea
                    id="summary"
                    required
                    rows={2}
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="mb-6">
                  <label htmlFor="content" className="block text-gray-700 font-semibold mb-2">
                    Content
                  </label>
                  <textarea
                    id="content"
                    required
                    rows={10}
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition"
                  >
                    {editingArticle ? 'Update Article' : 'Create Article'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {articles.length === 0 ? (
            <div className="bg-white p-12 rounded-lg shadow-md text-center">
              <p className="text-xl text-gray-600">No articles yet. Create your first article!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {articles.map((article) => (
                <article key={article.id} className="bg-white p-6 rounded-lg shadow-md">
                  <h2 className="text-2xl font-bold mb-2">{article.title}</h2>
                  <p className="text-gray-600 mb-4">{article.summary}</p>
                  <div className="text-gray-700 mb-4 whitespace-pre-wrap">{article.content}</div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>
                      Created: {new Date(article.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleEdit(article)}
                        className="text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Articles;
