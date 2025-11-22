'use client'

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/homepage';
import TiptapEditor from '@/components/TiptapEditor';

// SVG Icons
const XIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
  </svg>
);

const ImageIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21,15 16,10 5,21"/>
  </svg>
);

const TagIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5l9 9-5 5-9-9V3z"/>
  </svg>
);

const SaveIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5l9 9-5 5-9-9V3z"/>
  </svg>
);

const EyeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = params?.id as string;
  const coverImageInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Politics',
    content: '',
    excerpt: '',
    tags: [] as string[],
    coverImage: '',
    status: 'draft'
  });

  const [currentTag, setCurrentTag] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploadingCoverImage, setIsUploadingCoverImage] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!articleId) return;

      try {
        setLoading(true);
        const response = await fetch(`/api/articles/${articleId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch article');
        }

        const data = await response.json();
        const article = data.article;

        setFormData({
          title: article.title || '',
          category: article.category || 'Politics',
          content: article.content || '',
          excerpt: article.excerpt || '',
          tags: Array.isArray(article.tags) ? article.tags : [],
          coverImage: article.coverImage || '',
          status: article.status || 'draft'
        });
        setError(null);
      } catch (err) {
        console.error('Error fetching article:', err);
        setError('Failed to load article. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [articleId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleCoverImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingCoverImage(true);

    try {
      const formDataToUpload = new FormData();
      formDataToUpload.append('file', file);

      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formDataToUpload,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload image');
      }

      const data = await response.json();

      // Set the cover image URL
      handleInputChange('coverImage', data.url);
    } catch (error) {
      console.error('Error uploading cover image:', error);
      alert(error instanceof Error ? error.message : 'Failed to upload image');
    } finally {
      setIsUploadingCoverImage(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const handleSave = async (status?: 'draft' | 'under_review' | 'published') => {
    try {
      setSaving(true);
      const saveData = {
        ...formData,
        status: status || formData.status
      };

      const response = await fetch(`/api/articles/${articleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(saveData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update article');
      }

      // Navigate back to articles page
      router.push('/articles');
    } catch (err) {
      console.error('Error updating article:', err);
      alert(err instanceof Error ? err.message : 'Failed to update article. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    // Store data in sessionStorage for preview
    sessionStorage.setItem('previewArticle', JSON.stringify(formData));
    router.push('/author-dashboard/preview-article');
  };

  const categories = [
    'Politics',
    'Tech',
    'Entertainment',
    'Business',
    'Health',
    'Finance',
    'Fashion',
    'Real Estate',
    'Travel',
    'Sports'
  ];

  if (loading) {
    return (
      <DashboardLayout activeTab="articles">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#cc0000] mx-auto mb-4"></div>
            <p className="text-[#657285]">Loading article...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout activeTab="articles">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => router.push('/articles')}
                className="px-4 py-2 bg-[#cc0000] text-white rounded-lg hover:bg-[#b30000] transition-colors"
              >
                Back to Articles
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeTab="articles">
      <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="bg-white rounded-[12px] border border-[rgba(203,213,225,0.35)] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-[rgba(203,213,225,0.35)]">
              <div>
                <h2 className="text-[#020a1c] text-[24px] leading-[32px] font-bold">
                  Edit Article
                </h2>
                <p className="text-[#657285] text-[14px] leading-[20px] mt-1">
                  Update your article content
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePreview}
                  className="flex items-center gap-2 px-4 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] hover:bg-[#f7fafc] transition-colors"
                >
                  <EyeIcon className="w-4 h-4" />
                  Preview
                </button>
                <button
                  onClick={() => router.push('/articles')}
                  className="w-8 h-8 rounded-full hover:bg-[#f7fafc] flex items-center justify-center transition-colors"
                >
                  <XIcon className="w-5 h-5 text-[#657285]" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Title */}
              <div>
                <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                  Article Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter a compelling title..."
                  className="w-full px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[16px] outline-none focus:border-[#cc0000] transition-colors"
                />
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] outline-none focus:border-[#cc0000] transition-colors"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] outline-none focus:border-[#cc0000] transition-colors"
                  >
                    <option value="draft">Draft</option>
                    <option value="under_review">Under Review</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              {/* Cover Image URL */}
              <div>
                <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                  Cover Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.coverImage}
                    onChange={(e) => handleInputChange('coverImage', e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1 px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] outline-none focus:border-[#cc0000] transition-colors"
                  />
                  <input
                    ref={coverImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => coverImageInputRef.current?.click()}
                    disabled={isUploadingCoverImage}
                    className="px-4 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] hover:bg-[#f7fafc] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploadingCoverImage ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                        </svg>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4" />
                        Upload
                      </>
                    )}
                  </button>
                </div>
                {formData.coverImage && (
                  <div className="mt-3 rounded-lg overflow-hidden border border-[rgba(203,213,225,0.35)] bg-gray-50">
                    <img
                      src={formData.coverImage}
                      alt="Cover preview"
                      className="w-full h-64 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Excerpt */}
              <div>
                <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                  Excerpt
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => handleInputChange('excerpt', e.target.value)}
                  placeholder="Brief summary of your article (150 characters max)..."
                  className="w-full px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] outline-none focus:border-[#cc0000] transition-colors min-h-[80px]"
                  maxLength={150}
                />
                <p className="text-[#657285] text-[12px] mt-1">
                  {formData.excerpt.length}/150 characters
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                  Tags
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Add a tag..."
                    className="flex-1 px-3 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] outline-none focus:border-[#cc0000] transition-colors"
                  />
                  <button
                    onClick={handleAddTag}
                    className="px-4 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] hover:bg-[#f7fafc] transition-colors flex items-center gap-2"
                  >
                    <TagIcon className="w-4 h-4" />
                    Add
                  </button>
                </div>
                {Array.isArray(formData.tags) && formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-2 px-3 py-1 border border-[rgba(203,213,225,0.5)] rounded text-[12px] font-medium"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-red-600"
                        >
                          <XIcon className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Content */}
              <div>
                <label className="text-[#020a1c] text-[14px] font-medium mb-2 block">
                  Article Content *
                </label>
                <TiptapEditor
                  value={formData.content}
                  onChange={(value) => handleInputChange('content', value)}
                  placeholder="Write your article content here... Use the toolbar for rich text formatting."
                />
                <p className="text-[#657285] text-[12px] mt-1">
                  {formData.content.replace(/<[^>]*>/g, '').split(' ').filter(w => w).length} words
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-[rgba(203,213,225,0.35)]">
              <button
                onClick={() => router.push('/articles')}
                className="px-4 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] hover:bg-[#f7fafc] transition-colors"
                disabled={saving}
              >
                Cancel
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleSave('draft')}
                  disabled={!formData.title || !formData.content || saving}
                  className="px-4 py-2 border border-[rgba(203,213,225,0.35)] rounded-lg text-[14px] hover:bg-[#f7fafc] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save as Draft'}
                </button>

                {formData.status !== 'published' && (
                  <button
                    onClick={() => handleSave('under_review')}
                    disabled={!formData.title || !formData.content || saving}
                    className="px-4 py-2 border border-orange-500 text-orange-600 hover:bg-orange-50 rounded-lg text-[14px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : 'Submit for Review'}
                  </button>
                )}

                <button
                  onClick={() => handleSave(formData.status === 'published' ? 'published' : 'under_review')}
                  disabled={!formData.title || !formData.content || saving}
                  className="px-4 py-2 bg-[#cc0000] hover:bg-[#b30000] text-white rounded-lg text-[14px] font-semibold transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SaveIcon className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
    </DashboardLayout>
  );
}
