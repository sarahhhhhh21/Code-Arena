
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Code2,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  UserRound,
  X,
  Clock3,
  Target,
  Zap,
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("codearena_token");

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
      result.errors?.[0]?.message ||
      "Something went wrong. Please try again."
    );
  }

  return result.data;
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(value = "User") {
  return value.slice(0, 2).toUpperCase();
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("codearena_user")) || null;
    } catch {
      return null;
    }
  });

  function logout() {
    localStorage.removeItem("codearena_token");
    localStorage.removeItem("codearena_user");
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <AuthPage mode="login" onAuth={setUser} />
          }
        />

        <Route
          path="/register"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <AuthPage mode="register" onAuth={setUser} />
          }
        />

        <Route
          path="/*"
          element={
            user
              ? <AppLayout user={user} onLogout={logout} />
              : <Navigate to="/login" replace />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

function AuthPage({ mode, onAuth }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await request(
        `/auth/${isRegister ? "register" : "login"}`,
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );

      localStorage.setItem("codearena_token", data.accessToken);
      localStorage.setItem("codearena_user", JSON.stringify(data.user));

      onAuth(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration decoration-one" />
      <div className="auth-decoration decoration-two" />

      <Link to="/login" className="brand auth-brand">
        <span className="brand-icon"><Code2 size={22} /></span>
        <span>code<span className="brand-accent">arena</span></span>
      </Link>

      <section className="auth-card">
        <div className="auth-icon"><ShieldCheck size={25} /></div>
        <p className="eyebrow">WELCOME TO CODE ARENA</p>

        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>

        <p className="auth-subtitle">
          {isRegister
            ? "Start your coding journey and track your progress."
            : "Sign in to continue your coding journey."}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <label>
              Username
              <input
                required
                minLength={3}
                maxLength={30}
                placeholder="Your username"
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value })
                }
              />
            </label>
          )}

          <label>
            Email address
            <input
              required
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </label>

          <label>
            Password
            <input
              required
              minLength={6}
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </label>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-button auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}

            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "New to Code Arena?"}
          {" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>

      <p className="auth-footer">
        Built for people who love to solve problems.
      </p>
    </main>
  );
}

const navigation = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Problems", path: "/problems", icon: BookOpen },
  { label: "Submissions", path: "/submissions", icon: Activity },
  { label: "Leaderboard", path: "/leaderboard", icon: Trophy },
];

function AppLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Link to="/dashboard" className="brand sidebar-brand">
          <span className="brand-icon"><Code2 size={22} /></span>
          <span>code<span className="brand-accent">arena</span></span>
        </Link>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Leaderboard" && (
                <span className="nav-new">LIVE</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-label">ACCOUNT</div>

          <NavLink
            to={`/profile/${encodeURIComponent(user.username)}`}
            className="nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <UserRound size={19} />
            <span>My profile</span>
          </NavLink>

          <NavLink
              to="/admin"
              className={({ isActive }) =>
                `nav-link admin-label ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
               <Settings size={19} />
               <span>Administrator</span>
            </NavLink>

          <div className="sidebar-user">
            <div className="avatar">{initials(user.username)}</div>

            <div className="sidebar-user-info">
              <strong>{user.username}</strong>
              <span>{user.email}</span>
            </div>

            <button
              className="icon-button logout-button"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> Code Arena
          </div>

          <div className="topbar-right">
            <span className="status-indicator">
              <span /> All systems operational
            </span>
            <div className="avatar top-avatar">
              {initials(user.username)}
            </div>
          </div>
        </header>

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/problems" element={<Problems />} />
            <Route path="/problems/:slug" element={<ProblemWorkspace />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route
              path="/admin"
              element={
                user.role === "ADMIN"
                  ? <AdminPanel />
                  : <Navigate to="/dashboard" replace />
              }
           />
            <Route path="/submissions" element={<Submissions />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="loading-state">
      <span className="loader" />
      Loading your data...
    </div>
  );
}

function ErrorState({ message, retry }) {
  return (
    <div className="empty-state">
      <CircleHelp size={30} />
      <h3>Couldn't load this data</h3>
      <p>{message}</p>
      {retry && (
        <button className="secondary-button" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note, tone = "purple" }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <p>{label}</p>
      <div className="stat-value">{value ?? "—"}</div>
      <span className="stat-note">{note}</span>
    </div>
  );
}

function DifficultyBar({ label, count, total, color }) {
  const percent = total ? (count / total) * 100 : 0;

  return (
    <div className="difficulty-row">
      <div className="difficulty-label">
        <span>
          <i style={{ background: color }} />
          {label}
        </span>
        <strong>{count}</strong>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percent}%`, background: color }}
        />
      </div>
    </div>
  );
}

function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [activeDay, setActiveDay] = useState(null);

  async function load() {
    setError("");

    try {
      setData(await request("/analytics/dashboard"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <LoadingState />;

  const difficulty = data.difficulty || {};
  const activity = data.activity || [];
  const solved = data.solvedProblems || 0;
  const total = data.totalProblems || 0;
  const submissions = data.totalSubmissions || 0;
  const recent = data.recentSubmissions || [];

  const maxActivity = Math.max(
    1,
    ...activity.map((day) => day.count || 0)
  );

  return (
    <div className="command-dashboard">

      {/* TOP HEADER */}
      <div className="command-header">
        <div>
          <span className="command-eyebrow">
            <span className="live-dot" />
            DEVELOPER COMMAND CENTER
          </span>

          <h1>
            Welcome back, <span>{user.username}</span>
          </h1>

          <p>
            Your coding journey, all in one place. Keep building.
          </p>
        </div>

        <Link to="/problems" className="command-action">
          <Code2 size={17} />
          Start coding
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* HERO */}
      <section className="command-hero">
        <div className="hero-grid-pattern" />

        <div className="hero-content">
          <span className="hero-kicker">
            <Zap size={14} /> YOUR PROGRESS SO FAR
          </span>

          <h2>
            Think. Code.
            <br />
            <span>Conquer.</span>
          </h2>

          <p>
            Every accepted solution is another step forward.
            Keep challenging yourself.
          </p>

          <div className="hero-progress">
            <div className="hero-progress-label">
              <span>Problem library progress</span>
              <strong>
                {total ? Math.round((solved / total) * 100) : 0}%
              </strong>
            </div>

            <div className="hero-progress-track">
              <div
                className="hero-progress-fill"
                style={{
                  width: `${total ? Math.min((solved / total) * 100, 100) : 0}%`,
                }}
              />
            </div>

            <span className="hero-progress-note">
              {solved} solved out of {total} available problems
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />

          <div className="hero-code-icon">
            <Code2 size={75} strokeWidth={1.2} />
          </div>

          <div className="hero-floating-tag tag-one">
            <CheckCircle2 size={14} />
            <span>Keep going</span>
          </div>

          <div className="hero-floating-tag tag-two">
            <Activity size={14} />
            <span>Stay consistent</span>
          </div>
        </div>
      </section>

      {/* STAT CARDS */}
      <section className="command-stats">
        <div className="command-stat">
          <div className="command-stat-top">
            <span>PROBLEMS SOLVED</span>
            <div className="command-stat-icon purple">
              <CheckCircle2 size={19} />
            </div>
          </div>
          <strong>{solved}</strong>
          <small>Unique accepted problems</small>
          <div className="stat-decoration purple-decoration" />
        </div>

        <div className="command-stat">
          <div className="command-stat-top">
            <span>TOTAL SUBMISSIONS</span>
            <div className="command-stat-icon blue">
              <Activity size={19} />
            </div>
          </div>
          <strong>{submissions}</strong>
          <small>All coding attempts</small>
          <div className="stat-decoration blue-decoration" />
        </div>

        <div className="command-stat">
          <div className="command-stat-top">
            <span>ACCEPTANCE RATE</span>
            <div className="command-stat-icon green">
              <Target size={19} />
            </div>
          </div>
          <strong>{data.acceptanceRate ?? 0}%</strong>
          <small>Accepted submissions</small>
          <div className="stat-decoration green-decoration" />
        </div>

        <div className="command-stat">
          <div className="command-stat-top">
            <span>PROBLEM LIBRARY</span>
            <div className="command-stat-icon orange">
              <BookOpen size={19} />
            </div>
          </div>
          <strong>{total}</strong>
          <small>Available challenges</small>
          <div className="stat-decoration orange-decoration" />
        </div>
      </section>

      {/* ACTIVITY + DIFFICULTY */}
      <section className="command-middle">

        <div className="command-panel contribution-panel">
          <div className="command-panel-heading">
            <div>
              <span className="section-kicker">CONSISTENCY TRACKER</span>
              <h3>Contribution activity</h3>
              <p>Your coding activity over the last 7 days</p>
            </div>

            <div className="terminal-badge">
              <span className="live-dot" /> LIVE DATA
            </div>
          </div>

          <div className="contribution-summary">
            <strong>
              {activity.reduce((sum, day) => sum + (day.count || 0), 0)}
            </strong>
            <span>submissions this week</span>
          </div>

          <div className="contribution-grid">
            {activity.map((day) => {
              const intensity = day.count
                ? Math.max(1, Math.ceil((day.count / maxActivity) * 4))
                : 0;

              const label = new Date(
                `${day.date}T00:00:00`
              ).toLocaleDateString("en", {
                weekday: "short",
                month: "short",
                day: "numeric",
              });

              return (
                <button
                  type="button"
                  key={day.date}
                  className={`contribution-cell level-${intensity} ${
                    activeDay === day.date ? "selected" : ""
                  }`}
                  onClick={() =>
                    setActiveDay(activeDay === day.date ? null : day.date)
                  }
                  title={`${day.count} submissions on ${label}`}
                >
                  <span>{day.count}</span>
                  <small>
                    {new Date(`${day.date}T00:00:00`).toLocaleDateString(
                      "en",
                      { weekday: "short" }
                    )}
                  </small>
                </button>
              );
            })}
          </div>

          {activeDay ? (
            <div className="activity-selection">
              <span>
                {new Date(`${activeDay}T00:00:00`).toLocaleDateString(
                  "en",
                  { weekday: "long", month: "short", day: "numeric" }
                )}
              </span>
              <strong>
                {activity.find((day) => day.date === activeDay)?.count || 0}
                {" "}submissions
              </strong>
            </div>
          ) : (
            <div className="contribution-legend">
              <span>Less</span>
              <i className="level-0" />
              <i className="level-1" />
              <i className="level-2" />
              <i className="level-3" />
              <i className="level-4" />
              <span>More</span>
              <span className="legend-hint">Click a day to inspect</span>
            </div>
          )}
        </div>

        <div className="command-panel difficulty-command">
          <div className="command-panel-heading">
            <div>
              <span className="section-kicker">SKILL BREAKDOWN</span>
              <h3>Difficulty mastery</h3>
              <p>Accepted problems by difficulty</p>
            </div>
            <div className="mastery-icon">
              <Target size={19} />
            </div>
          </div>

          <div className="mastery-total">
            <strong>{solved}</strong>
            <span>problems conquered</span>
          </div>

          <div className="mastery-list">
            {[
              {
                label: "Easy",
                count: difficulty.EASY || 0,
                color: "#39c99a",
              },
              {
                label: "Medium",
                count: difficulty.MEDIUM || 0,
                color: "#e9b45c",
              },
              {
                label: "Hard",
                count: difficulty.HARD || 0,
                color: "#f07891",
              },
            ].map((item) => {
              const percent = solved
                ? (item.count / solved) * 100
                : 0;

              return (
                <div className="mastery-item" key={item.label}>
                  <div className="mastery-label">
                    <span>
                      <i style={{ background: item.color }} />
                      {item.label}
                    </span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="mastery-track">
                    <div
                      className="mastery-fill"
                      style={{
                        width: `${percent}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TERMINAL ACTIVITY */}
      <section className="command-terminal">
        <div className="terminal-header">
          <div className="terminal-dots">
            <i />
            <i />
            <i />
          </div>

          <span>code-arena — activity.log</span>

          <span className="terminal-status">
            <span className="live-dot" /> SYSTEM ONLINE
          </span>
        </div>

        <div className="terminal-body">
          <p>
            <span className="terminal-prompt">➜</span>
            <span className="terminal-command"> user.status</span>
          </p>

          <p className="terminal-output">
            Logged in as <strong>{user.username}</strong>
          </p>

          <p>
            <span className="terminal-prompt">➜</span>
            <span className="terminal-command"> problems.solved</span>
          </p>

          <p className="terminal-output">
            <strong>{solved}</strong> accepted problems recorded.
          </p>

          <p>
            <span className="terminal-prompt">➜</span>
            <span className="terminal-command"> submissions.total</span>
          </p>

          <p className="terminal-output">
            <strong>{submissions}</strong> submissions recorded.
          </p>

          <p className="terminal-ready">
            <span className="terminal-prompt">➜</span>
            Ready for your next challenge<span className="terminal-cursor">_</span>
          </p>
        </div>
      </section>

      {/* RECENT SUBMISSIONS */}
      <section className="command-panel command-recent">
        <div className="command-panel-heading">
          <div>
            <span className="section-kicker">YOUR CODING HISTORY</span>
            <h3>Recent submissions</h3>
            <p>Your latest coding attempts</p>
          </div>

          <Link to="/submissions" className="command-view-all">
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <SubmissionTable submissions={recent} />
      </section>
    </div>
  );
}

function DifficultyBadge({ difficulty }) {
  const value = (difficulty || "UNKNOWN").toLowerCase();

  return (
    <span className={`difficulty-badge ${value}`}>
      {value}
    </span>
  );
}

function VerdictBadge({ status }) {
  const value = (status || "PENDING").toLowerCase();

  return (
    <span className={`verdict-badge ${value}`}>
      {(status || "PENDING").replaceAll("_", " ")}
    </span>
  );
}


function SubmissionTable({ submissions }) {
  if (!submissions.length) {
    return (
      <div className="table-empty">
        No submissions yet. Solve your first problem to see your activity here.
      </div>
    );
  }

  return (
    <div className="table-scroll command-submissions">
      <table>
        <thead>
          <tr>
            <th>PROBLEM</th>
            <th>LANGUAGE</th>
            <th>VERDICT</th>
            <th>DATE</th>
          </tr>
        </thead>

        <tbody>
          {submissions.map((item) => (
            <tr key={item.id}>
              <td className="submission-problem">
                <strong>{item.problem?.title || "Problem"}</strong>
              </td>

              <td className="submission-language">
                {item.language}
              </td>

              <td className="submission-verdict">
                <span className={
                  item.status === "ACCEPTED"
                    ? "verdict-accepted"
                    : "verdict-failed"
                }>
                  {item.status.replaceAll("_", " ")}
                </span>
              </td>

              <td className="submission-date">
                {formatDate(item.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function load() {
    setLoading(true);
    setError("");

    try {
      setProblems(await request("/problems"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = problems.filter((problem) => {
    const matchesSearch =
      `${problem.title} ${problem.description}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesSearch &&
      (filter === "ALL" || problem.difficulty === filter);
  });

  return (
    <>
      <PageHeading
        eyebrow="PRACTICE"
        title="Problem library"
        description="Explore challenges and sharpen your problem-solving skills."
      />

      <div className="panel problem-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={load} />
      ) : (
        <div className="panel problem-list">
          <div className="problem-list-heading">
            <span>{filtered.length} problems</span>
            <span>DIFFICULTY</span>
          </div>

          {filtered.map((problem, index) => (
            <Link
              to={`/problems/${problem.slug}`}
              className="problem-row"
              key={problem.id}
            >
              <div className="problem-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="problem-info">
                <strong>{problem.title}</strong>
                <p>{problem.description}</p>
              </div>

              <DifficultyBadge difficulty={problem.difficulty} />

              <span className="problem-arrow">
                <ArrowRight size={17} />
              </span>
            </Link>
          ))}

          {!filtered.length && (
            <div className="table-empty">
              No problems match your search.
            </div>
          )}
        </div>
      )}

      <p className="info-note">
        Select a problem to open its interactive coding workspace.
      </p>
    </>
  );
}


function renderAIAnalysis(content) {
  if (!content) return null;

  const cleaned = content.replace(/\\([#`*_])/g, "$1");
  const lines = cleaned.split("\n");
  const elements = [];
  let codeLines = [];
  let insideCode = false;

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (insideCode) {
        elements.push(
          <pre className="ai-code-block" key={`code-${index}`}>
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
        codeLines = [];
      }

      insideCode = !insideCode;
      return;
    }

    if (insideCode) {
      codeLines.push(line);
      return;
    }

    const heading = line.match(/^###\s+(.+)/);

    if (heading) {
      elements.push(
        <h5 className="ai-section-heading" key={index}>
          {heading[1]}
        </h5>
      );
    } else if (line.trim().startsWith("- ")) {
      elements.push(
        <div className="ai-list-item" key={index}>
          <span>•</span> {line.trim().slice(2)}
        </div>
      );
    } else if (line.trim()) {
      elements.push(
        <p className="ai-paragraph" key={index}>
          {line.replace(/`([^`]+)`/g, "$1")}
        </p>
      );
    }
  });

  if (insideCode && codeLines.length) {
    elements.push(
      <pre className="ai-code-block" key="unfinished-code">
        <code>{codeLines.join("\n")}</code>
      </pre>
    );
  }

  return elements;
}

function ProblemWorkspace() {
  const { slug } = useParams();

  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState("CPP");
  const [code, setCode] = useState(
    '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}'
  );
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [analysingAI, setAnalysingAI] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    async function loadProblem() {
      setLoading(true);
      setError("");

      try {
        const data = await request(`/problems/${slug}`);
        setProblem(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProblem();
  }, [slug]);

  useEffect(() => {
    if (
      !submission ||
      !["PENDING", "RUNNING"].includes(submission.status)
    ) {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const data = await request(`/submissions/${submission.id}`);
        setSubmission(data);
      } catch (err) {
        setError(err.message);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [submission?.id, submission?.status]);

  function changeLanguage(value) {
    setLanguage(value);
    setOutput("");
    setSubmission(null);

   const templates = {
  CPP: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}',

  JAVASCRIPT: 'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\n// Write your solution here\nconsole.log(input);',

  PYTHON: 'def main():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    main()',
};

    setCode(templates[value]);
  }

  async function runCode() {
    setRunning(true);
    setOutput("Running your code...");
    setError("");
    setSubmission(null);

    try {
      const result = await request("/run", {
        method: "POST",
        body: JSON.stringify({ language, code, input }),
      });

      setOutput(
        result.output ||
        result.error ||
        "Program executed successfully with no output."
      );
    } catch (err) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  }

  async function submitCode() {
    if (!problem) return;

    setSubmitting(true);
    setError("");
    setOutput("");
    setSubmission(null);
    setAiAnalysis("");
    setAiError("");

    try {
      const data = await request("/submissions", {
        method: "POST",
        body: JSON.stringify({
          problemId: problem.id,
          language,
          code,
        }),
      });

      setSubmission(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

async function analyseWithAI() {
  if (!submission?.id) return;

  setAnalysingAI(true);
  setAiError("");
  setAiAnalysis("");

  try {
    const data = await request(
      `/submissions/${submission.id}/analyse`,
      { method: "POST" }
    );

    setAiAnalysis(data.analysis);
  } catch (err) {
    setAiError(err.message);
  } finally {
    setAnalysingAI(false);
  }
}

  if (loading) return <LoadingState />;
  if (error && !problem) return <ErrorState message={error} />;
  if (!problem) return <NotFound />;

  return (
    <div className="workspace-page">
      <Link to="/problems" className="text-link" style={{ color: "#c4b5fd" }}>
        <ArrowDownRight size={16} /> Back to problems
      </Link>

      <div className="workspace-heading">
        <div>
          <p className="eyebrow" style={{ color: "#a78bfa" }}>CODING CHALLENGE</p>
          <h1 style={{ color: "#f5f3ff" }}>{problem.title}</h1>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        <span className="workspace-limit">
          <Clock3 size={15} /> {problem.timeLimit} ms
        </span>
      </div>

      <div className="workspace-grid">
        <section className="panel problem-description">
          <h2>Problem description</h2>
          <p>{problem.description}</p>

          {problem.constraints && (
            <>
              <h3>Constraints</h3>
              <pre>{problem.constraints}</pre>
            </>
          )}

          {problem.inputFormat && (
            <>
              <h3>Input format</h3>
              <p>{problem.inputFormat}</p>
            </>
          )}

          {problem.outputFormat && (
            <>
              <h3>Output format</h3>
              <p>{problem.outputFormat}</p>
            </>
          )}

          {problem.explanation && (
            <>
              <h3>Explanation</h3>
              <p>{problem.explanation}</p>
            </>
          )}

          {problem.sampleInput && (
            <>
              <h3>Sample input</h3>
              <pre>{problem.sampleInput}</pre>
            </>
          )}

          {problem.sampleOutput && (
            <>
              <h3>Sample output</h3>
              <pre>{problem.sampleOutput}</pre>
            </>
          )}
        </section>

        <section className="panel editor-panel">
          <div className="editor-toolbar">
            <strong>
              <Code2 size={17} /> Code editor
            </strong>

            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
            >
              <option value="CPP">C++17</option>
              <option value="JAVASCRIPT">JavaScript (Node.js)</option>
              <option value="PYTHON">Python 3.12</option>
            </select>
          </div>

          <textarea
            className="code-editor"
            spellCheck="false"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Write your solution here..."
          />

          <div className="custom-input">
            <h3>Custom input (stdin)</h3>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter input for your program..."
            />
          </div>

          <div className="editor-actions">
            <button
              className="secondary-button"
              onClick={runCode}
              disabled={running || submitting}
            >
              {running ? "Running..." : "Run Code"}
            </button>

            <button
              className="primary-button"
              onClick={submitCode}
              disabled={submitting || running}
            >
              {submitting ? "Submitting..." : "Submit solution"}
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {(output || submission) && (
  <div className="execution-result">
    <h3>
      {submission ? "Submission verdict" : "Execution output"}
    </h3>

    {submission && (
      <VerdictBadge status={submission.status} />
    )}

    {output && <pre>{output}</pre>}

    {submission?.status === "ACCEPTED" && (
      <p>Congratulations! All test cases passed.</p>
    )}

    {submission && [
      "WRONG_ANSWER",
      "COMPILATION_ERROR",
      "RUNTIME_ERROR",
      "TIME_LIMIT_EXCEEDED",
    ].includes(submission.status) && (
      <p>
        Your submission did not pass. Check your code and try again.
      </p>
    )}

    {submission && !["PENDING", "RUNNING"].includes(submission.status) && (
      <div className="ai-analysis-section">
        <button
          className="secondary-button"
          onClick={analyseWithAI}
          disabled={analysingAI}
        >
          {analysingAI ? "Analysing with AI..." : "Analyse with AI"}
        </button>

        {aiError && (
          <div className="error-message">{aiError}</div>
        )}

        {analysingAI && (
          <p className="ai-loading">
            Code Arena Intelligence is reviewing your submission...
          </p>
        )}

        {aiAnalysis && (
          <div className="ai-analysis-panel">
            <h4>Code Arena Intelligence</h4>
            <div className="ai-analysis-content">
  {renderAIAnalysis(aiAnalysis)}
</div>
          </div>
        )}
      </div>
    )}
  </div>
)}
        </section>
      </div>
    </div>
  );
}

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      setUsers(await request("/analytics/leaderboard"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="COMMUNITY"
        title="Leaderboard"
        description="See how your problem-solving progress compares with the community."
      />

      <div className="leaderboard-banner">
        <div className="leaderboard-trophy">
          <Trophy size={34} />
        </div>
        <div>
          <span>THE CODE ARENA RANKINGS</span>
          <h2>Consistency earns its place.</h2>
          <p>Rankings are calculated from unique accepted problems.</p>
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={load} />
      ) : (
        <div className="panel leaderboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Global rankings</h3>
              <p>{users.length} registered participants</p>
            </div>
            <span className="live-label"><span /> LIVE DATA</span>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>USER</th>
                  <th>SOLVED</th>
                  <th>SUBMISSIONS</th>
                  <th>ACCEPTANCE</th>
                </tr>
              </thead>

              <tbody>
                {users.map((person) => (
                  <tr key={person.id}>
                    <td>
                      <span className={`rank-number ${
                        person.rank <= 3 ? `rank-${person.rank}` : ""
                      }`}>
                        {person.rank <= 3
                          ? ["🥇", "🥈", "🥉"][person.rank - 1]
                          : `#${person.rank}`}
                      </span>
                    </td>

                    <td>
                      <Link
                        className="leader-user"
                        to={`/profile/${encodeURIComponent(person.username)}`}
                      >
                        <span className="avatar small-avatar">
                          {initials(person.username)}
                        </span>
                        <strong>{person.username}</strong>
                      </Link>
                    </td>

                    <td><strong>{person.solvedProblems}</strong></td>
                    <td>{person.totalSubmissions}</td>
                    <td>{person.acceptanceRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!users.length && (
            <div className="table-empty">
              No leaderboard data available yet.
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Profile() {
  const { username } = useParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setError("");

    try {
      setData(
        await request(`/analytics/profile/${encodeURIComponent(username)}`)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [username]);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <LoadingState />;

  const { user, stats } = data;

  return (
    <>
      <PageHeading
        eyebrow="COMMUNITY MEMBER"
        title="Developer profile"
        description="A snapshot of this developer's Code Arena journey."
      />

      <section className="panel profile-header">
        <div className="profile-avatar">{initials(user.username)}</div>

        <div className="profile-identity">
          <h2>{user.username}</h2>
          <p>Member since {formatDate(user.createdAt)}</p>
          <span className="profile-member">
            <ShieldCheck size={14} /> Code Arena member
          </span>
        </div>

        <div className="profile-solved">
          <strong>{stats.solvedProblems}</strong>
          <span>Problems solved</span>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          icon={CheckCircle2}
          label="Solved"
          value={stats.solvedProblems}
          note="Unique accepted problems"
          tone="green"
        />
        <StatCard
          icon={Activity}
          label="Submissions"
          value={stats.totalSubmissions}
          note="Total attempts"
          tone="purple"
        />
        <StatCard
          icon={Target}
          label="Acceptance rate"
          value={`${stats.acceptanceRate}%`}
          note="Overall success rate"
          tone="blue"
        />
        <StatCard
          icon={Award}
          label="Accepted"
          value={stats.acceptedSubmissions}
          note="Accepted submissions"
          tone="orange"
        />
      </section>

      <div className="panel profile-breakdown">
        <div className="panel-heading">
          <div>
            <h3>Difficulty breakdown</h3>
            <p>Problems solved by difficulty</p>
          </div>
        </div>

        <DifficultyBar
          label="Easy"
          count={stats.difficulty?.EASY || 0}
          total={stats.solvedProblems}
          color="#20a779"
        />
        <DifficultyBar
          label="Medium"
          count={stats.difficulty?.MEDIUM || 0}
          total={stats.solvedProblems}
          color="#e5a33b"
        />
        <DifficultyBar
          label="Hard"
          count={stats.difficulty?.HARD || 0}
          total={stats.solvedProblems}
          color="#e46b75"
        />
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent submissions</h3>
            <p>Latest attempts by {user.username}</p>
          </div>
        </div>

        <SubmissionTable
          submissions={stats.recentSubmissions || []}
        />
      </section>
    </>
  );
}

function Submissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      setSubmissions(await request("/submissions"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="YOUR ACTIVITY"
        title="Submissions"
        description="Review your recent code submissions and verdicts."
      />

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>All submissions</h3>
            <p>{submissions.length} recorded attempts</p>
          </div>

          <button className="secondary-button" onClick={load}>
            Refresh
          </button>
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} retry={load} />
        ) : (
          <SubmissionTable submissions={submissions} />
        )}
      </section>
    </>
  );
}


function AdminPanel() {
  const emptyForm = {
    title: "",
    slug: "",
    description: "",
    difficulty: "EASY",
  };

  const [problems, setProblems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedProblem, setSelectedProblem] = useState(null);
const [testCases, setTestCases] = useState([]);
const [testCaseForm, setTestCaseForm] = useState({
  input: "",
  expectedOutput: "",
  isHidden: false,
});
const [testCaseLoading, setTestCaseLoading] = useState(false);
const [testCaseSaving, setTestCaseSaving] = useState(false);
const [testCaseError, setTestCaseError] = useState("");
const [testCaseMessage, setTestCaseMessage] = useState("");

  async function loadProblems() {
    setLoading(true);
    setError("");

    try {
      const data = await request("/problems");
      setProblems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProblems();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function startEdit(problem) {
    setEditingId(problem.id);
    setForm({
      title: problem.title || "",
      slug: problem.slug || "",
      description: problem.description || "",
      difficulty: problem.difficulty || "EASY",
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        difficulty: form.difficulty,
      };

      if (editingId) {
        await request(`/problems/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setMessage("Problem updated successfully!");
      } else {
        await request("/problems", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setMessage("Problem created successfully!");
      }

      setEditingId(null);
      setForm(emptyForm);
      await loadProblems();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(problem) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${problem.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await request(`/problems/${problem.id}`, {
        method: "DELETE",
      });

      setProblems((previous) =>
        previous.filter((item) => item.id !== problem.id)
      );

      if (editingId === problem.id) {
        resetForm();
      }

      setMessage("Problem deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

    async function openTestCases(problem) {
    setSelectedProblem(problem);
    setTestCases([]);
    setTestCaseError("");
    setTestCaseMessage("");
    setTestCaseForm({
      input: "",
      expectedOutput: "",
      isHidden: false,
    });

    setTestCaseLoading(true);

    try {
      const data = await request(`/testcases/${problem.id}`);
      setTestCases(Array.isArray(data) ? data : []);
    } catch (err) {
      setTestCaseError(err.message);
    } finally {
      setTestCaseLoading(false);
    }
  }

  async function handleTestCaseSubmit(e) {
    e.preventDefault();

    if (!selectedProblem) return;

    setTestCaseSaving(true);
    setTestCaseError("");
    setTestCaseMessage("");

    try {
      await request(`/testcases/${selectedProblem.id}`, {
        method: "POST",
        body: JSON.stringify(testCaseForm),
      });

      setTestCaseMessage("Test case added successfully!");
      setTestCaseForm({
        input: "",
        expectedOutput: "",
        isHidden: false,
      });

      const data = await request(`/testcases/${selectedProblem.id}`);
      setTestCases(Array.isArray(data) ? data : []);
    } catch (err) {
      setTestCaseError(err.message);
    } finally {
      setTestCaseSaving(false);
    }
  }

  async function handleTestCaseDelete(testCase) {
    if (!window.confirm("Delete this test case?")) return;

    setTestCaseError("");
    setTestCaseMessage("");

    try {
      await request(`/testcases/${testCase.id}`, {
        method: "DELETE",
      });

      setTestCases((previous) =>
        previous.filter((item) => item.id !== testCase.id)
      );

      setTestCaseMessage("Test case deleted successfully!");
    } catch (err) {
      setTestCaseError(err.message);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="ADMINISTRATION"
        title="Admin Panel"
        description="Create, edit and manage coding challenges on Code Arena."
      />

      <section className="stats-grid admin-stats">
        <StatCard
          icon={BookOpen}
          label="Total problems"
          value={problems.length}
          note="Coding challenges"
        />

        <StatCard
          icon={ShieldCheck}
          label="Access level"
          value="ADMIN"
          note="Administrator privileges"
          tone="green"
        />
      </section>

      <section className="panel admin-form-panel">
        <div className="panel-heading">
          <div>
            <h3>{editingId ? "Edit Problem" : "Create New Problem"}</h3>
            <p>
              {editingId
                ? "Update the selected coding challenge."
                : "Add a new coding challenge to Code Arena."}
            </p>
          </div>
        </div>

        {message && <div className="admin-success">{message}</div>}
        {error && <div className="admin-error">{error}</div>}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-grid">
            <label>
              Problem Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Two Sum"
                minLength={3}
                required
              />
            </label>

            <label>
              Problem Slug
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="e.g. two-sum"
                minLength={3}
                required
              />
            </label>
          </div>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Explain the problem statement..."
              minLength={20}
              rows={6}
              required
            />
          </label>

          <label>
            Difficulty
            <select
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </label>

          <div className="admin-form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Problem"
                  : "Create Problem"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Problem Management</h3>
            <p>Manage all available coding challenges.</p>
          </div>

          <button
            className="secondary-button"
            onClick={loadProblems}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <LoadingState />
        ) : error && problems.length === 0 ? (
          <ErrorState message={error} retry={loadProblems} />
        ) : problems.length === 0 ? (
          <p className="empty-state">No problems have been created yet.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>PROBLEM</th>
                  <th>SLUG</th>
                  <th>DIFFICULTY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {problems.map((problem) => (
                  <tr key={problem.id}>
                    <td><strong>{problem.title}</strong></td>
                    <td>{problem.slug}</td>
                    <td>
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
  className="secondary-button"
  onClick={() => openTestCases(problem)}
>
  Test Cases
</button>
                        <button
                          className="secondary-button"
                          onClick={() => startEdit(problem)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-delete-button"
                          onClick={() => handleDelete(problem)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
               {selectedProblem && (
        <section className="panel admin-form-panel">
          <div className="panel-heading">
            <div>
              <h3>Test Cases: {selectedProblem.title}</h3>
              <p>Add and manage input/output test cases.</p>
            </div>

            <button
              className="secondary-button"
              onClick={() => setSelectedProblem(null)}
            >
              Close
            </button>
          </div>

          {testCaseMessage && (
            <div className="admin-success">{testCaseMessage}</div>
          )}

          {testCaseError && (
            <div className="admin-error">{testCaseError}</div>
          )}

          <form
            onSubmit={handleTestCaseSubmit}
            className="admin-form"
          >
            <label>
              Input
              <textarea
                value={testCaseForm.input}
                onChange={(e) =>
                  setTestCaseForm((previous) => ({
                    ...previous,
                    input: e.target.value,
                  }))
                }
                placeholder="Enter program input..."
                rows={4}
                required
              />
            </label>

            <label>
              Expected Output
              <textarea
                value={testCaseForm.expectedOutput}
                onChange={(e) =>
                  setTestCaseForm((previous) => ({
                    ...previous,
                    expectedOutput: e.target.value,
                  }))
                }
                placeholder="Enter expected output..."
                rows={4}
                required
              />
            </label>

            <label>
              <input
                type="checkbox"
                checked={testCaseForm.isHidden}
                onChange={(e) =>
                  setTestCaseForm((previous) => ({
                    ...previous,
                    isHidden: e.target.checked,
                  }))
                }
              />
              Hidden test case
            </label>

            <button
              type="submit"
              className="primary-button"
              disabled={testCaseSaving}
            >
              {testCaseSaving ? "Adding..." : "Add Test Case"}
            </button>
          </form>

          <div className="panel-heading">
            <div>
              <h3>Saved Test Cases ({testCases.length})</h3>
            </div>
          </div>

          {testCaseLoading ? (
            <LoadingState />
          ) : testCases.length === 0 ? (
            <p className="empty-state">No test cases added yet.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>INPUT</th>
                    <th>EXPECTED OUTPUT</th>
                    <th>VISIBILITY</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {testCases.map((testCase) => (
                    <tr key={testCase.id}>
                      <td>
                        <pre>{testCase.input}</pre>
                      </td>
                      <td>
                        <pre>{testCase.expectedOutput}</pre>
                      </td>
                      <td>
                        {testCase.isHidden ? "Hidden" : "Public"}
                      </td>
                      <td>
                        <button
                          className="admin-delete-button"
                          onClick={() => handleTestCaseDelete(testCase)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
       )}
    </>
  );
}

function NotFound() {
  return (
    <div className="empty-state">
      <h2>Page not found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <Link className="primary-button" to="/dashboard">
        Back to dashboard
      </Link>
    </div>
  );
}

export default App;
