import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Database,
  Folder,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const initialForms = {
  login: { email: '', password: '' },
  account: { first_name: '', email: '', password: '' },
  author: { first_name: '', last_name: '', email: '', phone: '', status: 'active' },
  category: { cat_name: '', cat_desc: '', status: 'active' },
  post: { title: '', description: '', status: 'draft', cat_id: '', auth_id: '' },
  comment: { subject: '', comment: '', status: 'pending', post_id: '' },
};

const resources = {
  authors: '/author/authlist',
  categories: '/category/catlist',
  posts: '/post/posts',
  comments: '/comment/commentsdata',
};

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'posts', label: 'Posts', icon: BookOpen },
  { id: 'comments', label: 'Comments', icon: MessageSquare },
  { id: 'authors', label: 'Authors', icon: Users },
  { id: 'categories', label: 'Categories', icon: Folder },
];

const asArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.users)) return payload.users;
  return [];
};

const itemId = (item) => item?._id || item?.id || '';

const formatDate = (value) => {
  if (!value) return 'No date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No date';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

const compactId = (value) => {
  const id = String(value || '');
  return id.length > 10 ? `${id.slice(0, 6)}...${id.slice(-4)}` : id;
};

const getPostTitle = (post) => post?.title || compactId(post?._id || post) || 'Unknown post';
const getCategoryName = (category) => category?.cat_name || compactId(category?._id || category) || 'Unassigned';
const getAuthorName = (author) =>
  `${author?.first_name || ''} ${author?.last_name || ''}`.trim() ||
  compactId(author?._id || author) ||
  'Unknown author';

const textOf = (values) => values.filter(Boolean).join(' ').toLowerCase();

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('blogger_token') || '');
  const [activeTab, setActiveTab] = useState('overview');
  const [authMode, setAuthMode] = useState('login');
  const [forms, setForms] = useState(initialForms);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [toast, setToast] = useState({
    type: 'info',
    message: 'Login or create an admin account to manage the blog.',
  });
  const [data, setData] = useState({
    authors: [],
    categories: [],
    posts: [],
    comments: [],
  });

  const headers = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token],
  );

  const request = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      credentials: 'include',
      headers: {
        ...headers,
        ...(options.headers || {}),
      },
      ...options,
    });

    const payload = await response.json().catch(() => ({}));

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('blogger_token');
      setToken('');
    }

    if (!response.ok || payload.ok === false) {
      throw new Error(payload.message || 'Request failed.');
    }

    return payload;
  };

  const syncDashboard = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const [authors, categories, posts, comments] = await Promise.all([
        request(resources.authors),
        request(resources.categories),
        request(resources.posts),
        request(resources.comments),
      ]);

      setData({
        authors: asArray(authors),
        categories: asArray(categories),
        posts: asArray(posts),
        comments: asArray(comments),
      });
      setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setToast({ type: 'success', message: 'Dashboard synced successfully.' });
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncDashboard();
  }, [token]);

  const updateForm = (name, field, value) => {
    setForms((current) => ({
      ...current,
      [name]: {
        ...current[name],
        [field]: value,
      },
    }));
  };

  const submitForm = async (event, formName, path, successMessage) => {
    event.preventDefault();
    setLoading(true);

    try {
      await request(path, {
        method: 'POST',
        body: JSON.stringify(forms[formName]),
      });

      setForms((current) => ({ ...current, [formName]: initialForms[formName] }));
      setToast({ type: 'success', message: successMessage });
      await syncDashboard();
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const login = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = await request('/users/login', {
        method: 'POST',
        body: JSON.stringify(forms.login),
      });

      localStorage.setItem('blogger_token', payload.token);
      setToken(payload.token);
      setToast({ type: 'success', message: `Welcome ${payload.user?.first_name || payload.user?.email || 'back'}.` });
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await request('/users/adduser', {
        method: 'POST',
        body: JSON.stringify(forms.account),
      });
      setForms((current) => ({
        ...current,
        account: initialForms.account,
        login: { email: forms.account.email, password: '' },
      }));
      setAuthMode('login');
      setToast({ type: 'success', message: 'Account created. Login with the new credentials.' });
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await request('/users/logout', { method: 'POST' });
    } catch (_error) {
      // Local logout still clears the session.
    }
    localStorage.removeItem('blogger_token');
    setToken('');
    setData({ authors: [], categories: [], posts: [], comments: [] });
    setToast({ type: 'info', message: 'Logged out.' });
  };

  const remove = async (path, label) => {
    if (!window.confirm(`Delete this ${label}?`)) return;

    setLoading(true);
    try {
      await request(path, { method: 'DELETE' });
      setToast({ type: 'success', message: `${label} deleted.` });
      await syncDashboard();
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const updateCommentStatus = async (commentId, status) => {
    setLoading(true);
    try {
      await request(`/comment/updatecomment/${commentId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setToast({ type: 'success', message: 'Comment status updated.' });
      await syncDashboard();
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return data;

    return {
      authors: data.authors.filter((author) =>
        textOf([getAuthorName(author), author.email, author.phone, author.status]).includes(needle),
      ),
      categories: data.categories.filter((category) =>
        textOf([category.cat_name, category.cat_desc, category.status]).includes(needle),
      ),
      posts: data.posts.filter((post) =>
        textOf([post.title, post.description, post.status, getCategoryName(post.cat_id), getAuthorName(post.auth_id)]).includes(
          needle,
        ),
      ),
      comments: data.comments.filter((comment) =>
        textOf([comment.subject, comment.comment, comment.status, getPostTitle(comment.post_id)]).includes(needle),
      ),
    };
  }, [data, query]);

  const pendingComments = data.comments.filter((comment) => comment.status === 'pending').length;
  const publishedPosts = data.posts.filter((post) => ['published', 'active'].includes(post.status)).length;

  const stats = [
    { label: 'Posts', value: data.posts.length, detail: `${publishedPosts} published`, icon: BookOpen },
    { label: 'Comments', value: data.comments.length, detail: `${pendingComments} pending`, icon: MessageSquare },
    { label: 'Authors', value: data.authors.length, detail: 'Contributors', icon: Users },
    { label: 'Categories', value: data.categories.length, detail: 'Sections', icon: Folder },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <BookOpen size={24} />
          </div>
          <div>
            <h1>Blogger</h1>
            <p>Content operations</p>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              className={activeTab === id ? 'active' : ''}
              disabled={!token && id !== 'overview'}
              key={id}
              onClick={() => setActiveTab(id)}
              type="button"
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="system-chip">
            <Database size={17} />
            <span>{token ? 'API connected' : 'Guest mode'}</span>
          </div>
          <button className="secondary-button" disabled={!token} onClick={logout} type="button">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Full-stack blogging platform</p>
            <h2>Editorial dashboard</h2>
            <span className="subtle">{lastSynced ? `Last synced at ${lastSynced}` : 'Ready when your API is running'}</span>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={18} />
              <input
                aria-label="Search records"
                disabled={!token}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search content"
                value={query}
              />
            </div>
            <button disabled={!token || loading} onClick={syncDashboard} type="button">
              <RefreshCw size={18} />
              Refresh
            </button>
          </div>
        </header>

        <StatusMessage loading={loading} toast={toast} />

        {!token ? (
          <AuthView
            authMode={authMode}
            forms={forms}
            loading={loading}
            onCreateAccount={createAccount}
            onLogin={login}
            setAuthMode={setAuthMode}
            updateForm={updateForm}
          />
        ) : (
          <>
            <section className="metrics-grid">
              {stats.map(({ label, value, detail, icon: Icon }) => (
                <article className="metric-card" key={label}>
                  <div>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{detail}</small>
                  </div>
                  <Icon size={22} />
                </article>
              ))}
            </section>

            {activeTab === 'overview' && (
              <Overview
                pendingComments={pendingComments}
                publishedPosts={publishedPosts}
                setActiveTab={setActiveTab}
                stats={stats}
              />
            )}

            {activeTab === 'posts' && (
              <Workspace
                actionLabel="Create post"
                form={
                  <PostForm
                    authors={data.authors}
                    categories={data.categories}
                    form={forms.post}
                    loading={loading}
                    onSubmit={(event) => submitForm(event, 'post', '/post/addpost', 'Post created.')}
                    updateForm={updateForm}
                  />
                }
                icon={BookOpen}
                title="Posts"
              >
                {visible.posts.map((post) => (
                  <RecordRow
                    badge={post.status || 'draft'}
                    body={post.description}
                    key={itemId(post)}
                    meta={[
                      `Category: ${getCategoryName(post.cat_id)}`,
                      `Author: ${getAuthorName(post.auth_id)}`,
                      formatDate(post.createdAt || post.created),
                    ]}
                    onDelete={() => remove(`/post/deletepost/${itemId(post)}`, 'post')}
                    title={post.title}
                  />
                ))}
              </Workspace>
            )}

            {activeTab === 'comments' && (
              <Workspace
                actionLabel="Add comment"
                form={
                  <CommentForm
                    form={forms.comment}
                    loading={loading}
                    onSubmit={(event) => submitForm(event, 'comment', '/comment/addcomment', 'Comment created.')}
                    posts={data.posts}
                    updateForm={updateForm}
                  />
                }
                icon={MessageSquare}
                title="Comments"
              >
                {visible.comments.map((comment) => (
                  <RecordRow
                    actions={
                      <>
                        <button
                          className="small-button"
                          disabled={comment.status === 'active'}
                          onClick={() => updateCommentStatus(itemId(comment), 'active')}
                          type="button"
                        >
                          Approve
                        </button>
                        <button
                          className="small-button danger-soft"
                          disabled={comment.status === 'rejected'}
                          onClick={() => updateCommentStatus(itemId(comment), 'rejected')}
                          type="button"
                        >
                          Reject
                        </button>
                      </>
                    }
                    badge={comment.status || 'pending'}
                    body={comment.comment}
                    key={itemId(comment)}
                    meta={[`Post: ${getPostTitle(comment.post_id)}`, formatDate(comment.createdAt || comment.created)]}
                    onDelete={() => remove(`/comment/deletecomment/${itemId(comment)}`, 'comment')}
                    title={comment.subject}
                  />
                ))}
              </Workspace>
            )}

            {activeTab === 'authors' && (
              <Workspace
                actionLabel="Add author"
                form={
                  <AuthorForm
                    form={forms.author}
                    loading={loading}
                    onSubmit={(event) => submitForm(event, 'author', '/author/addauth', 'Author created.')}
                    updateForm={updateForm}
                  />
                }
                icon={Users}
                title="Authors"
              >
                {visible.authors.map((author) => (
                  <RecordRow
                    badge={author.status || 'active'}
                    body={author.phone ? `Phone: ${author.phone}` : 'No phone number added'}
                    key={itemId(author)}
                    meta={[author.email || 'No email', formatDate(author.createdAt || author.created)]}
                    onDelete={() => remove(`/author/deleteauth/${itemId(author)}`, 'author')}
                    title={getAuthorName(author)}
                  />
                ))}
              </Workspace>
            )}

            {activeTab === 'categories' && (
              <Workspace
                actionLabel="Add category"
                form={
                  <CategoryForm
                    form={forms.category}
                    loading={loading}
                    onSubmit={(event) => submitForm(event, 'category', '/category/addcat', 'Category created.')}
                    updateForm={updateForm}
                  />
                }
                icon={Folder}
                title="Categories"
              >
                {visible.categories.map((category) => (
                  <RecordRow
                    badge={category.status || 'active'}
                    body={category.cat_desc || 'No description added'}
                    key={itemId(category)}
                    meta={[formatDate(category.createdAt || category.created)]}
                    onDelete={() => remove(`/category/deletecat/${itemId(category)}`, 'category')}
                    title={category.cat_name}
                  />
                ))}
              </Workspace>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function AuthView({ authMode, forms, loading, onCreateAccount, onLogin, setAuthMode, updateForm }) {
  const isLogin = authMode === 'login';

  return (
    <section className="auth-screen">
      <div className="auth-copy">
        <div className="hero-icon">
          <ShieldCheck size={30} />
        </div>
        <h3>Secure editorial access for your blogging platform.</h3>
        <p>
          Manage posts, authors, categories, and comment moderation from one focused dashboard connected to
          your MongoDB backend.
        </p>
      </div>

      <form className="form-card auth-card" onSubmit={isLogin ? onLogin : onCreateAccount}>
        <div className="segmented-control" aria-label="Authentication mode">
          <button className={isLogin ? 'selected' : ''} onClick={() => setAuthMode('login')} type="button">
            Login
          </button>
          <button className={!isLogin ? 'selected' : ''} onClick={() => setAuthMode('create')} type="button">
            Create account
          </button>
        </div>

        {!isLogin && (
          <Field
            label="Name"
            onChange={(value) => updateForm('account', 'first_name', value)}
            placeholder="Admin"
            value={forms.account.first_name}
          />
        )}
        <Field
          label="Email"
          onChange={(value) => updateForm(isLogin ? 'login' : 'account', 'email', value)}
          placeholder="admin@example.com"
          type="email"
          value={isLogin ? forms.login.email : forms.account.email}
        />
        <Field
          label="Password"
          onChange={(value) => updateForm(isLogin ? 'login' : 'account', 'password', value)}
          placeholder="Minimum 8 characters"
          type="password"
          value={isLogin ? forms.login.password : forms.account.password}
        />
        <button disabled={loading} type="submit">
          {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
          {isLogin ? 'Login' : 'Create account'}
        </button>
      </form>
    </section>
  );
}

function Overview({ pendingComments, publishedPosts, setActiveTab, stats }) {
  return (
    <section className="overview-grid">
      <article className="insight-panel">
        <h3>Publishing snapshot</h3>
        <p>
          You have {publishedPosts} published posts and {pendingComments} comments waiting for review.
        </p>
        <div className="quick-actions">
          <button onClick={() => setActiveTab('posts')} type="button">
            <Plus size={18} />
            New post
          </button>
          <button className="secondary-button light" onClick={() => setActiveTab('comments')} type="button">
            <MessageSquare size={18} />
            Moderate comments
          </button>
        </div>
      </article>

      <article className="status-table">
        <h3>System modules</h3>
        {stats.map(({ label, value, detail }) => (
          <div className="status-row" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </article>
    </section>
  );
}

function Workspace({ actionLabel, children, form, icon: Icon, title }) {
  const count = React.Children.count(children);

  return (
    <section className="workspace">
      <div className="records-panel">
        <div className="section-heading">
          <div>
            <h3>
              <Icon size={20} />
              {title}
            </h3>
            <p>{count} records found</p>
          </div>
        </div>
        <div className="record-list">{count ? children : <EmptyState label={title} />}</div>
      </div>
      <aside className="form-card">
        <h3>
          <Plus size={19} />
          {actionLabel}
        </h3>
        {form}
      </aside>
    </section>
  );
}

function PostForm({ authors, categories, form, loading, onSubmit, updateForm }) {
  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <Field label="Title" onChange={(value) => updateForm('post', 'title', value)} value={form.title} />
      <Field
        label="Description"
        multiline
        onChange={(value) => updateForm('post', 'description', value)}
        value={form.description}
      />
      <Select
        label="Category"
        onChange={(value) => updateForm('post', 'cat_id', value)}
        options={categories.map((category) => [itemId(category), getCategoryName(category)])}
        value={form.cat_id}
      />
      <Select
        label="Author"
        onChange={(value) => updateForm('post', 'auth_id', value)}
        options={authors.map((author) => [itemId(author), getAuthorName(author)])}
        value={form.auth_id}
      />
      <Select
        label="Status"
        onChange={(value) => updateForm('post', 'status', value)}
        options={[
          ['draft', 'Draft'],
          ['published', 'Published'],
          ['active', 'Active'],
          ['inactive', 'Inactive'],
        ]}
        value={form.status}
      />
      {(!authors.length || !categories.length) && (
        <p className="form-hint">Create at least one author and category before publishing posts.</p>
      )}
      <button disabled={loading || !authors.length || !categories.length} type="submit">
        <Send size={18} />
        Save post
      </button>
    </form>
  );
}

function CommentForm({ form, loading, onSubmit, posts, updateForm }) {
  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <Field label="Subject" onChange={(value) => updateForm('comment', 'subject', value)} value={form.subject} />
      <Field
        label="Comment"
        multiline
        onChange={(value) => updateForm('comment', 'comment', value)}
        value={form.comment}
      />
      <Select
        label="Post"
        onChange={(value) => updateForm('comment', 'post_id', value)}
        options={posts.map((post) => [itemId(post), getPostTitle(post)])}
        value={form.post_id}
      />
      <Select
        label="Status"
        onChange={(value) => updateForm('comment', 'status', value)}
        options={[
          ['pending', 'Pending'],
          ['active', 'Active'],
          ['rejected', 'Rejected'],
        ]}
        value={form.status}
      />
      {!posts.length && <p className="form-hint">Create a post before adding comments.</p>}
      <button disabled={loading || !posts.length} type="submit">
        <Send size={18} />
        Save comment
      </button>
    </form>
  );
}

function AuthorForm({ form, loading, onSubmit, updateForm }) {
  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <Field label="First name" onChange={(value) => updateForm('author', 'first_name', value)} value={form.first_name} />
      <Field label="Last name" onChange={(value) => updateForm('author', 'last_name', value)} value={form.last_name} />
      <Field label="Email" onChange={(value) => updateForm('author', 'email', value)} type="email" value={form.email} />
      <Field label="Phone" onChange={(value) => updateForm('author', 'phone', value)} value={form.phone} />
      <button disabled={loading} type="submit">
        <Send size={18} />
        Save author
      </button>
    </form>
  );
}

function CategoryForm({ form, loading, onSubmit, updateForm }) {
  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <Field label="Name" onChange={(value) => updateForm('category', 'cat_name', value)} value={form.cat_name} />
      <Field
        label="Description"
        multiline
        onChange={(value) => updateForm('category', 'cat_desc', value)}
        value={form.cat_desc}
      />
      <button disabled={loading} type="submit">
        <Send size={18} />
        Save category
      </button>
    </form>
  );
}

function Field({ label, value, onChange, placeholder = '', type = 'text', multiline = false }) {
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows="4" value={value} />
      ) : (
        <input onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type={type} value={value} />
      )}
    </label>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select onChange={(event) => onChange(event.target.value)} value={value}>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function RecordRow({ actions, badge, body, meta, onDelete, title }) {
  return (
    <article className="record-row">
      <div className="record-main">
        <div className="record-title-line">
          <h4>{title || 'Untitled'}</h4>
          <StatusBadge value={badge} />
        </div>
        <div className="record-meta">
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        {body ? <p>{body}</p> : null}
      </div>
      <div className="row-actions">
        {actions}
        <button className="delete-button" onClick={onDelete} title="Delete" type="button">
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

function StatusBadge({ value }) {
  const status = String(value || 'draft').toLowerCase();
  return <span className={`status-badge ${status}`}>{status}</span>;
}

function StatusMessage({ loading, toast }) {
  const Icon = toast.type === 'error' ? AlertTriangle : toast.type === 'success' ? CheckCircle2 : ShieldCheck;
  return (
    <div className={`status-message ${toast.type}`}>
      <Icon size={18} />
      <span>{loading ? 'Working...' : toast.message}</span>
    </div>
  );
}

function EmptyState({ label }) {
  return (
    <div className="empty-state">
      <Search size={22} />
      <h4>No {label.toLowerCase()} yet</h4>
      <p>Create a record with the form on the right, then refresh the dashboard.</p>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
