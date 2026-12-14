import { useEffect, useMemo, useState } from 'react';
import { createBlog, deleteBlog, getBlogs, updateBlog } from './api.js';

const emptyForm = {
  title: '',
  author: '',
  content: '',
  mediaUrl: '',
  mediaType: 'image',
};

function getWordCount(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

function Icon({ name, size = 18 }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (name === 'search') return <svg {...shared}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
  if (name === 'plus') return <svg {...shared}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === 'close') return <svg {...shared}><path d="m18 6-12 12M6 6l12 12" /></svg>;
  if (name === 'edit') return <svg {...shared}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>;
  if (name === 'trash') return <svg {...shared}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
  if (name === 'arrow') return <svg {...shared}><path d="M5 12h14m-7-7 7 7-7 7" /></svg>;
  return null;
}

function BlogCard({ blog, onOpen, onEdit, onDelete }) {
  const excerpt = blog.content.length > 150 ? `${blog.content.slice(0, 150).trim()}…` : blog.content;

  return (
    <article className="blog-card">
      {blog.mediaUrl && blog.mediaType === 'image' ? (
        <button className="card-image-button" onClick={onOpen} aria-label={`Read ${blog.title}`}>
          <img className="card-image" src={blog.mediaUrl} alt="" />
        </button>
      ) : (
        <button className={`card-art ${blog.mediaType === 'video' && blog.mediaUrl ? 'has-video' : ''}`} onClick={onOpen} aria-label={`Read ${blog.title}`}>
          {blog.mediaType === 'video' && blog.mediaUrl ? <span className="play-mark">▶</span> : <span className="art-flower">✳</span>}
          <span className="art-caption">{blog.mediaType === 'video' && blog.mediaUrl ? 'VIDEO STORY' : 'A FIELDNOTE'}</span>
        </button>
      )}
      <div className="card-copy">
        <div className="card-meta"><span>{formatDate(blog.createdAt)}</span><span className="meta-dot" /> <span>{getWordCount(blog.content)} words</span></div>
        <button className="card-title-button" onClick={onOpen}><h2>{blog.title}</h2></button>
        <p className="card-excerpt">{excerpt}</p>
        <div className="card-bottom">
          <span className="byline"><span className="avatar">{(blog.author || 'A').charAt(0).toUpperCase()}</span> {blog.author || 'Anonymous'}</span>
          <div className="card-actions">
            <button className="icon-button" onClick={onEdit} aria-label={`Edit ${blog.title}`} title="Edit"><Icon name="edit" size={16} /></button>
            <button className="icon-button delete-action" onClick={onDelete} aria-label={`Delete ${blog.title}`} title="Delete"><Icon name="trash" size={16} /></button>
            <button className="read-link" onClick={onOpen}>Read <Icon name="arrow" size={15} /></button>
          </div>
        </div>
      </div>
    </article>
  );
}

function BlogForm({ blog, onClose, onSave, saving }) {
  const [form, setForm] = useState(blog ? {
    title: blog.title,
    author: blog.author,
    content: blog.content,
    mediaUrl: blog.mediaUrl || '',
    mediaType: blog.mediaType || 'image',
  } : emptyForm);
  const [validationError, setValidationError] = useState('');
  const wordCount = getWordCount(form.content);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setValidationError('');
  }

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) {
      setValidationError('Please add a title, your name, and some content.');
      return;
    }
    if (wordCount > 1000) {
      setValidationError('Your post is over the 1,000-word limit. Please edit it before saving.');
      return;
    }
    onSave({
      title: form.title.trim(),
      author: form.author.trim(),
      content: form.content.trim(),
      mediaUrl: form.mediaUrl.trim(),
      mediaType: form.mediaUrl.trim() ? form.mediaType : '',
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="form-heading">
        <div className="modal-heading">
          <div><p className="eyebrow">{blog ? 'MAKE IT YOURS' : 'PUT IT INTO WORDS'}</p><h2 id="form-heading">{blog ? 'Edit your story' : 'Write a new story'}</h2></div>
          <button className="icon-button close-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <label className="field-label">Story title<input name="title" value={form.title} onChange={change} maxLength="120" placeholder="Give your story a name" autoFocus /></label>
          <label className="field-label">Your name<input name="author" value={form.author} onChange={change} maxLength="60" placeholder="How should we credit you?" /></label>
          <label className="field-label">Your story
            <textarea name="content" value={form.content} onChange={change} rows="8" placeholder="Start wherever you are…" />
            <span className={`word-counter ${wordCount > 1000 ? 'over-limit' : ''}`}>{wordCount.toLocaleString()} / 1,000 words</span>
          </label>
          <div className="media-fields">
            <label className="field-label media-url-label">Media URL <span className="optional">(optional)</span><input name="mediaUrl" type="url" value={form.mediaUrl} onChange={change} placeholder="https://…" /></label>
            <label className="field-label media-type-label">Media type<select name="mediaType" value={form.mediaType} onChange={change} disabled={!form.mediaUrl.trim()}><option value="image">Image</option><option value="video">Video</option></select></label>
          </div>
          {validationError && <p className="form-error" role="alert">{validationError}</p>}
          <div className="form-footer"><span className="form-note">Your words are yours. Take your time.</span><button className="primary-button" type="submit" disabled={saving || wordCount > 1000}>{saving ? 'Saving…' : blog ? 'Save changes' : 'Publish story'} <Icon name="arrow" size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

function BlogDetail({ blog, onClose, onEdit }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <article className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-heading">
        <button className="icon-button detail-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        {blog.mediaUrl && blog.mediaType === 'image' && <img className="detail-image" src={blog.mediaUrl} alt="" />}
        {blog.mediaUrl && blog.mediaType === 'video' && (
          <video className="detail-video" src={blog.mediaUrl} controls aria-label={`Video for ${blog.title}`}>
            Your browser does not support embedded videos.
          </video>
        )}
        <div className="detail-copy">
          <p className="eyebrow">A FIELDNOTE</p>
          <h1 id="detail-heading">{blog.title}</h1>
          <div className="detail-byline"><span className="avatar">{(blog.author || 'A').charAt(0).toUpperCase()}</span><span>By <strong>{blog.author || 'Anonymous'}</strong><br /><span className="detail-date">{formatDate(blog.updatedAt || blog.createdAt)} · {getWordCount(blog.content)} words</span></span></div>
          <div className="detail-content">{blog.content}</div>
          <button className="secondary-button" onClick={onEdit}><Icon name="edit" size={16} /> Edit this story</button>
        </div>
      </article>
    </div>
  );
}

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [activeBlog, setActiveBlog] = useState(null);
  const [formBlog, setFormBlog] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadBlogs() {
    setLoading(true);
    setError('');
    try {
      setBlogs(await getBlogs());
    } catch (requestError) {
      setError(`Could not load stories: ${getErrorMessage(requestError)} Make sure JSON Server is running on port 3001.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBlogs(); }, []);

  const filteredBlogs = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase();
    if (!keyword) return blogs;
    return blogs.filter((blog) => [blog.title, blog.author, blog.content].some((value) => value?.toLocaleLowerCase().includes(keyword)));
  }, [blogs, query]);

  function openCreate() {
    setFormBlog(null);
    setFormOpen(true);
  }

  function openEdit(blog) {
    setActiveBlog(null);
    setFormBlog(blog);
    setFormOpen(true);
  }

  async function saveBlog(values) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (formBlog) {
        const updated = await updateBlog(formBlog.id, values);
        setBlogs((current) => current.map((blog) => blog.id === updated.id ? updated : blog));
        if (activeBlog?.id === updated.id) setActiveBlog(updated);
        setNotice('Your story has been updated.');
      } else {
        const created = await createBlog({ ...values, createdAt: new Date().toISOString() });
        setBlogs((current) => [created, ...current]);
        setNotice('Your story is out in the world.');
      }
      setFormOpen(false);
      setFormBlog(null);
    } catch (requestError) {
      setError(`Could not save your story: ${getErrorMessage(requestError)}`);
    } finally {
      setSaving(false);
    }
  }

  async function removeBlog(blog) {
    if (!window.confirm(`Delete “${blog.title}”? This can't be undone.`)) return;
    setError('');
    setNotice('');
    try {
      await deleteBlog(blog.id);
      setBlogs((current) => current.filter((item) => item.id !== blog.id));
      setActiveBlog(null);
      setNotice('Story deleted.');
    } catch (requestError) {
      setError(`Could not delete the story: ${getErrorMessage(requestError)}`);
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setQuery(''); }}>
          <span className="brand-mark">f.</span><span>fieldnotes<span className="brand-period">.</span></span>
        </a>
        <nav className="header-nav"><a href="#stories">Stories</a><a href="#about">Our little corner</a></nav>
        <button className="header-write" onClick={openCreate}><Icon name="plus" size={16} /> Write a story</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A LITTLE SPACE FOR YOUR THOUGHTS</p>
            <h1>Life is made of<br />little <em>stories.</em></h1>
            <p className="hero-description">A quiet corner of the internet for the things you notice, the ideas you can't shake, and the moments worth keeping.</p>
            <button className="hero-cta" onClick={openCreate}>Put a story out there <Icon name="arrow" size={17} /></button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-sun" />
            <div className="hero-arch"><div className="arch-inner" /></div>
            <div className="hero-plant"><span /><i /><b /></div>
            <div className="hero-note">make room<br />for wonder <span>✳</span></div>
            <div className="hero-ground" />
          </div>
          <span className="hero-side-note">ISSUE NO. 01 &nbsp;·&nbsp; EST. TODAY</span>
        </section>

        <section className="stories-section" id="stories">
          <div className="section-heading">
            <div><p className="eyebrow"><span className="eyebrow-line" /> THE COMMUNITY JOURNAL</p><h2>Fresh from the <em>pages.</em></h2></div>
            <div className="search-wrap"><Icon name="search" size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a story…" aria-label="Search stories by keyword" />{query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><Icon name="close" size={15} /></button>}</div>
          </div>
          {notice && <div className="notice-banner" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><Icon name="close" size={15} /></button></div>}
          {error && <div className="error-banner" role="alert"><span>{error}</span><button className="retry-button" onClick={loadBlogs}>Try again</button></div>}
          {loading ? (
            <div className="loading-state"><span className="spinner" /><p>Gathering the stories…</p></div>
          ) : filteredBlogs.length ? (
            <div className="blog-grid">{filteredBlogs.map((blog) => <BlogCard key={blog.id} blog={blog} onOpen={() => setActiveBlog(blog)} onEdit={() => openEdit(blog)} onDelete={() => removeBlog(blog)} />)}</div>
          ) : (
            <div className="empty-state"><span className="empty-sparkle">✳</span><h3>{query ? 'No stories found.' : 'The first page is still blank.'}</h3><p>{query ? 'Try another word, or clear your search to see everything.' : 'Every good journal starts somewhere. Yours could be the first story.'}</p>{query ? <button className="secondary-button" onClick={() => setQuery('')}>Clear search</button> : <button className="primary-button" onClick={openCreate}>Write the first story <Icon name="arrow" size={16} /></button>}</div>
          )}
        </section>

        <section className="closing-note" id="about"><span className="closing-star">✳</span><p>For the stories that make us stop<br />and <em>look a little closer.</em></p><span className="closing-caption">MADE FOR THE MOMENTS IN BETWEEN</span></section>
      </main>
      <footer className="site-footer"><span className="footer-brand">fieldnotes<span className="brand-period">.</span></span><span>A small place for the things worth saying.</span><span>© {new Date().getFullYear()} Fieldnotes</span></footer>

      {formOpen && <BlogForm key={formBlog?.id || 'new'} blog={formBlog} onClose={() => { setFormOpen(false); setFormBlog(null); }} onSave={saveBlog} saving={saving} />}
      {activeBlog && <BlogDetail blog={activeBlog} onClose={() => setActiveBlog(null)} onEdit={() => openEdit(activeBlog)} />}
    </div>
  );
}
