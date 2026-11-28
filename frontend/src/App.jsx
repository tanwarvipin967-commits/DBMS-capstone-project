
import { useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  useNavigate
} from 'react-router-dom';

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowLeftRight,
  LogOut,
  LibraryBig,
  Search,
  Plus,
  RotateCcw
} from 'lucide-react';

import api from './api';

// -------------------- LOGIN --------------------

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@smartlibrary.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/auth/login', {
        email,
        password
      });

      localStorage.setItem('sl_token', data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-icon">
          <LibraryBig size={30} />
        </div>

        <p className="eyebrow">SMART LIBRARY SYSTEM</p>
        <h1>Welcome back</h1>
        <p className="muted">
          Sign in to access your library workspace.
        </p>

        <label>Email address</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          required
        />

        <label>Password</label>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          required
        />

        {error && <p className="error">{error}</p>}

        <button className="primary full">Sign in</button>
      </form>
    </div>
  );
}

// -------------------- APPLICATION SHELL --------------------

function Shell({ user, onLogout, children }) {
  const role = String(user.role || '').toLowerCase();

  const links = role === 'student'
    ? [
        {
          to: '/',
          label: 'My Dashboard',
          icon: LayoutDashboard
        },
        {
          to: '/books',
          label: 'Book Catalog',
          icon: BookOpen
        }
      ]
    : [
        {
          to: '/',
          label: 'Overview',
          icon: LayoutDashboard
        },
        {
          to: '/books',
          label: 'Books',
          icon: BookOpen
        },
        {
          to: '/members',
          label: 'Members',
          icon: Users
        },
        {
          to: '/circulation',
          label: 'Circulation',
          icon: ArrowLeftRight
        }
      ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon small">
            <LibraryBig />
          </div>

          <div>
            <b>SmartLibrary</b>
            <small>Management Suite</small>
          </div>
        </div>

        <p className="nav-caption">WORKSPACE</p>

        <nav>
          {links.map((x) => (
            <NavLink
              key={x.to}
              to={x.to}
              end={x.to === '/'}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              <x.icon size={18} />
              {x.label}
            </NavLink>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="user-mini">
            <div className="avatar">
              {user.name?.[0] || 'U'}
            </div>

            <div>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>

          <button className="logout" onClick={onLogout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="muted">Library / </span>
            <b>
              {role === 'student'
                ? 'Student Portal'
                : 'Management Portal'}
            </b>
          </div>

          <div className="top-user">
            <span className="status-dot" />
            System Online

            <span className="avatar">
              {user.name?.[0] || 'U'}
            </span>
          </div>
        </header>

        <div className="content">
          {children}
        </div>
      </main>
    </div>
  );
}

// -------------------- PAGE TITLE --------------------

function PageTitle({ eyebrow, title, desc, action }) {
  return (
    <div className="page-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="muted">{desc}</p>
      </div>

      {action}
    </div>
  );
}

// -------------------- ADMIN DASHBOARD --------------------

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then((r) => setData(r.data))
      .catch((e) => {
        setError(
          e.response?.data?.message ||
          'Could not load dashboard'
        );
      });
  }, []);

  const stats = [
    ['Book titles', data?.totalTitles, 'Catalogued titles'],
    ['Physical copies', data?.totalCopies, 'Across all titles'],
    ['Members', data?.members, 'Registered members'],
    ['Active loans', data?.activeLoans, 'Currently issued'],
    ['Overdue books', data?.overdueLoans, 'Require attention'],
    [
      'Outstanding fines',
      `₹${data?.outstandingFines ?? 0}`,
      'Pending collection'
    ]
  ];

  return (
    <>
      <PageTitle
        eyebrow="LIBRARY OVERVIEW"
        title="Dashboard"
        desc="A live snapshot of your library operations."
      />

      <div className="stat-grid">
        {stats.map(([label, value, note], i) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className="stat-symbol">
                {['▤', '▣', '♙', '↗', '!', '₹'][i]}
              </span>
            </div>

            <strong>{value ?? '—'}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Recent circulation</h2>
            <p className="muted">Latest book issue activity</p>
          </div>

          <span className="pill">Live records</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Due date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {data?.recentLoans?.length ? (
                data.recentLoans.map((l) => (
                  <tr key={l._id}>
                    <td>{l.book?.title}</td>
                    <td>{l.member?.user?.name}</td>
                    <td>
                      {new Date(l.dueDate).toLocaleDateString()}
                    </td>
                    <td>
                      <span className={`tag ${l.status}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty">
                    No circulation records yet. Issue your first book
                    from Circulation.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// -------------------- STUDENT DASHBOARD --------------------

function StudentDashboard({ user }) {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [loanError, setLoanError] = useState('');
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    // Load student loans separately so a membership error
    // does not prevent the book catalog from loading.

    api.get('/circulation/my-loans')
      .then((res) => {
        setLoans(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        setLoanError(
          err.response?.data?.message ||
          'Unable to load your borrowing history.'
        );
      });

    api.get('/books')
      .then((res) => {
        setBooks(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        setBookError(
          err.response?.data?.message ||
          'Unable to load the book catalog.'
        );
      });
  }, []);

  const activeLoans = loans.filter(
    (loan) => loan.status !== 'returned'
  );

  return (
    <>
      <PageTitle
        eyebrow="STUDENT PORTAL"
        title={`Welcome, ${user.name || 'Student'}`}
        desc="Manage your library activity and explore books."
      />

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-top">My Active Loans</div>
          <strong>{activeLoans.length}</strong>
          <small>Books currently borrowed</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">Borrowing History</div>
          <strong>{loans.length}</strong>
          <small>Total borrowing records</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">Library Books</div>
          <strong>{books.length}</strong>
          <small>Book titles in catalog</small>
        </div>
      </div>

      {loanError && (
        <div className="notice">
          {loanError}
        </div>
      )}

      {bookError && (
        <p className="error">{bookError}</p>
      )}

      <div className="panel">
        <h2>My Borrowed Books</h2>
        <p className="muted">
          Your personal issue and return history.
        </p>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>ISBN</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loans.map((loan) => (
                <tr key={loan._id}>
                  <td>{loan.book?.title || 'Book unavailable'}</td>
                  <td>{loan.book?.isbn || '—'}</td>
                  <td>
                    {loan.issueDate
                      ? new Date(loan.issueDate).toLocaleDateString()
                      : '—'}
                  </td>
                  <td>
                    {loan.dueDate
                      ? new Date(loan.dueDate).toLocaleDateString()
                      : '—'}
                  </td>
                  <td>
                    <span className={`tag ${loan.status}`}>
                      {loan.status}
                    </span>
                  </td>
                </tr>
              ))}

              {loans.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty">
                    You have not borrowed any books yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Explore Library</h2>
        <p className="muted">
          Total {books.length} book titles in the catalog.
        </p>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book Name</th>
                <th>Author</th>
                <th>Category</th>
                <th>Available Copies</th>
              </tr>
            </thead>

            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.authors?.join(', ') || '—'}</td>
                  <td>{book.category?.name || '—'}</td>
                  <td>
                    {book.availableCopies ?? 0} / {book.totalCopies ?? 0}
                  </td>
                </tr>
              ))}

              {books.length === 0 && (
                <tr>
                  <td colSpan="4" className="empty">
                    No books available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// -------------------- BOOKS --------------------

function Books({ user }) {
  const role = String(user?.role || '').toLowerCase();
  const canManageBooks = ['admin', 'librarian'].includes(role);

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    isbn: '',
    authors: '',
    publisher: '',
    category: '',
    publishedYear: '2024',
    shelfLocation: 'A-01',
    totalCopies: 1,
    description: ''
  });

  const load = () => {
    api.get('/books')
      .then((r) => {
        setBooks(Array.isArray(r.data) ? r.data : []);
      })
      .catch((err) => {
        setMsg(
          err.response?.data?.message ||
          'Could not load books.'
        );
      });
  };

  useEffect(() => {
    load();

    if (canManageBooks) {
      api.get('/books/categories')
        .then((r) => {
          setCategories(r.data);

          if (r.data[0]) {
            setForm((f) => ({
              ...f,
              category: r.data[0]._id
            }));
          }
        })
        .catch(() => {
          setCategories([]);
        });
    }
  }, []);

  const filtered = books.filter((b) =>
    `${b.title} ${b.isbn} ${b.authors?.join(' ')}`
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');

    try {
      await api.post('/books', {
        ...form,
        authors: form.authors
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
        publishedYear: Number(form.publishedYear),
        totalCopies: Number(form.totalCopies)
      });

      setShow(false);

      setForm((f) => ({
        ...f,
        title: '',
        isbn: '',
        authors: '',
        publisher: '',
        description: ''
      }));

      setMsg('Book added successfully.');
      load();
    } catch (err) {
      setMsg(
        err.response?.data?.message ||
        'Could not add book.'
      );
    }
  };

  return (
    <>
      <PageTitle
        eyebrow={canManageBooks ? 'CATALOG MANAGEMENT' : 'LIBRARY CATALOG'}
        title="Books"
        desc={
          canManageBooks
            ? 'Manage your collection, copies and catalog details.'
            : 'Search and explore books available in your library.'
        }
        action={
          canManageBooks ? (
            <button
              className="primary"
              onClick={() => setShow(!show)}
            >
              <Plus size={17} />
              Add book
            </button>
          ) : null
        }
      />

      {msg && <p className="notice">{msg}</p>}

      {canManageBooks && show && (
        <form className="panel form-grid" onSubmit={submit}>
          <h2 className="span-all">Add a new book</h2>

          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
            />
          </label>

          <label>
            ISBN
            <input
              required
              value={form.isbn}
              onChange={(e) =>
                setForm({ ...form, isbn: e.target.value })
              }
            />
          </label>

          <label>
            Authors (comma separated)
            <input
              value={form.authors}
              onChange={(e) =>
                setForm({ ...form, authors: e.target.value })
              }
            />
          </label>

          <label>
            Publisher
            <input
              value={form.publisher}
              onChange={(e) =>
                setForm({ ...form, publisher: e.target.value })
              }
            />
          </label>

          <label>
            Category
            <select
              required
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Published year
            <input
              type="number"
              value={form.publishedYear}
              onChange={(e) =>
                setForm({ ...form, publishedYear: e.target.value })
              }
            />
          </label>

          <label>
            Shelf location
            <input
              value={form.shelfLocation}
              onChange={(e) =>
                setForm({ ...form, shelfLocation: e.target.value })
              }
            />
          </label>

          <label>
            Total copies
            <input
              type="number"
              min="1"
              value={form.totalCopies}
              onChange={(e) =>
                setForm({ ...form, totalCopies: e.target.value })
              }
            />
          </label>

          <div className="span-all form-actions">
            <button className="primary">Save book</button>

            <button
              type="button"
              className="secondary"
              onClick={() => setShow(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        <div className="toolbar">
          <div>
            <h2>Book catalog</h2>
            <p className="muted">
              {filtered.length} titles in collection
            </p>
          </div>

          <div className="search">
            <Search size={17} />
            <input
              placeholder="Search title, ISBN or author..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book title</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Authors</th>
                <th>Copies</th>
                <th>Shelf</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((b) => (
                <tr key={b._id}>
                  <td>
                    <b>{b.title}</b>
                    <small className="cell-sub">
                      {b.publisher}
                    </small>
                  </td>
                  <td>{b.isbn}</td>
                  <td>{b.category?.name || '—'}</td>
                  <td>{b.authors?.join(', ') || '—'}</td>
                  <td>
                    <b>{b.availableCopies ?? 0}</b> / {b.totalCopies ?? 0}
                  </td>
                  <td>{b.shelfLocation || '—'}</td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td colSpan="6" className="empty">
                    No books found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// -------------------- MEMBERS --------------------

function Members() {
  const [members, setMembers] = useState([]);
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'Student@123',
    memberCode: '',
    department: '',
    course: '',
    yearOfStudy: 1,
    phone: ''
  });

  const load = () => {
    api.get('/members')
      .then((r) => setMembers(r.data))
      .catch((err) => {
        setMsg(
          err.response?.data?.message ||
          'Could not load members.'
        );
      });
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');

    try {
      await api.post('/members', {
        ...form,
        yearOfStudy: Number(form.yearOfStudy)
      });

      setShow(false);
      setMsg('Member registered successfully.');
      load();
    } catch (err) {
      setMsg(
        err.response?.data?.message ||
        'Could not register member.'
      );
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="MEMBER DIRECTORY"
        title="Members"
        desc="Register students and manage library membership."
        action={
          <button
            className="primary"
            onClick={() => setShow(!show)}
          >
            <Plus size={17} />
            Add member
          </button>
        }
      />

      {msg && <p className="notice">{msg}</p>}

      {show && (
        <form className="panel form-grid" onSubmit={submit}>
          <h2 className="span-all">Register member</h2>

          {[
            ['name', 'Full name'],
            ['email', 'Email'],
            ['password', 'Temporary password'],
            ['memberCode', 'Member code'],
            ['department', 'Department'],
            ['course', 'Course'],
            ['yearOfStudy', 'Year of study'],
            ['phone', 'Phone']
          ].map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                required={['name', 'email', 'password', 'memberCode'].includes(k)}
                type={
                  k === 'email'
                    ? 'email'
                    : k === 'yearOfStudy'
                      ? 'number'
                      : 'text'
                }
                value={form[k]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    [k]: e.target.value
                  })
                }
              />
            </label>
          ))}

          <div className="span-all form-actions">
            <button className="primary">
              Register member
            </button>

            <button
              type="button"
              className="secondary"
              onClick={() => setShow(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Registered members</h2>
            <p className="muted">
              {members.length} members
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Member code</th>
                <th>Email</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {members.map((m) => (
                <tr key={m._id}>
                  <td><b>{m.user?.name}</b></td>
                  <td>{m.memberCode}</td>
                  <td>{m.user?.email}</td>
                  <td>{m.department}</td>
                  <td>
                    <span className="tag returned">
                      {m.membershipStatus}
                    </span>
                  </td>
                </tr>
              ))}

              {!members.length && (
                <tr>
                  <td colSpan="5" className="empty">
                    No members registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// -------------------- CIRCULATION --------------------

function Circulation() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [msg, setMsg] = useState('');

  const [bookId, setBookId] = useState('');
  const [memberId, setMemberId] = useState('');

  const load = () => {
    Promise.all([
      api.get('/books'),
      api.get('/members'),
      api.get('/circulation/loans')
    ])
      .then(([b, m, l]) => {
        setBooks(b.data);
        setMembers(m.data);
        setLoans(l.data);
      })
      .catch((err) => {
        setMsg(
          err.response?.data?.message ||
          'Could not load circulation records.'
        );
      });
  };

  useEffect(() => {
    load();
  }, []);

  const issue = async (e) => {
    e.preventDefault();
    setMsg('');

    try {
      await api.post('/circulation/issue', {
        bookId,
        memberId
      });

      setMsg('Book issued successfully. Due date is 14 days from today.');
      setBookId('');
      setMemberId('');
      load();
    } catch (err) {
      setMsg(
        err.response?.data?.message ||
        'Issue failed.'
      );
    }
  };

  const returnBook = async (id) => {
    try {
      const { data } = await api.post(
        `/circulation/return/${id}`
      );

      setMsg(`Book returned. Fine: ₹${data.fineAmount}`);
      load();
    } catch (err) {
      setMsg(
        err.response?.data?.message ||
        'Return failed.'
      );
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="BOOK CIRCULATION"
        title="Issue & Return"
        desc="Issue books, process returns and monitor due dates."
      />

      <div className="panel">
        <h2>Issue a book</h2>

        <form className="issue-form" onSubmit={issue}>
          <label>
            Select book

            <select
              required
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
            >
              <option value="">Choose available book</option>

              {books
                .filter((b) => b.availableCopies > 0)
                .map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.title} ({b.availableCopies} available)
                  </option>
                ))}
            </select>
          </label>

          <label>
            Select member

            <select
              required
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
            >
              <option value="">Choose member</option>

              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.user?.name} — {m.memberCode}
                </option>
              ))}
            </select>
          </label>

          <button className="primary">
            Issue book
          </button>
        </form>

        {msg && <p className="notice">{msg}</p>}
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Loan register</h2>
            <p className="muted">
              Recent issue and return transactions
            </p>
          </div>

          <span className="pill">
            {loans.length} records
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Issue date</th>
                <th>Due date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loans.map((l) => (
                <tr key={l._id}>
                  <td><b>{l.book?.title}</b></td>
                  <td>{l.member?.user?.name}</td>
                  <td>
                    {new Date(l.issueDate).toLocaleDateString()}
                  </td>
                  <td>
                    {new Date(l.dueDate).toLocaleDateString()}
                  </td>
                  <td>
                    <span className={`tag ${l.status}`}>
                      {l.status}
                    </span>
                  </td>
                  <td>
                    {l.status !== 'returned' ? (
                      <button
                        className="small-action"
                        onClick={() => returnBook(l._id)}
                      >
                        <RotateCcw size={14} />
                        Return
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}

              {!loans.length && (
                <tr>
                  <td colSpan="6" className="empty">
                    No loans yet. Issue a book to see it here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// -------------------- MAIN APP --------------------

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('sl_token');

    if (!token) {
      setChecking(false);
      return;
    }

    api.get('/auth/me')
      .then((r) => {
        setUser(r.data.user);
      })
      .catch(() => {
        localStorage.removeItem('sl_token');
        setUser(null);
      })
      .finally(() => {
        setChecking(false);
      });
  }, []);

  const logout = () => {
    localStorage.removeItem('sl_token');
    setUser(null);
    nav('/');
  };

  if (checking) {
    return (
      <div className="loading">
        Loading Smart Library...
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const role = String(user.role || '').toLowerCase();
  const isStaff = ['admin', 'librarian'].includes(role);
  const isStudent = role === 'student';

  return (
    <Shell user={user} onLogout={logout}>
      <Routes>
        <Route
          path="/"
          element={
            isStudent
              ? <StudentDashboard user={user} />
              : isStaff
                ? <Dashboard />
                : <Navigate to="/books" replace />
          }
        />

        <Route
          path="/books"
          element={
            <Books user={user} />
          }
        />

        <Route
          path="/members"
          element={
            isStaff
              ? <Members />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/circulation"
          element={
            isStaff
              ? <Circulation />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </Shell>
  );
}