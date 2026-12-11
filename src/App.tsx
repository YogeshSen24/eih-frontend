import React, { useEffect, useState } from "react";

const styles: any = {
  layout: { display: "flex", minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "Inter, system-ui, sans-serif", margin: 0 },
  sidebar: { width: 220, background: "#111827", borderRight: "1px solid #1f2937", padding: "20px 12px", display: "flex", flexDirection: "column", gap: 4 },
  logo: { fontSize: 16, fontWeight: 700, marginBottom: 20, paddingLeft: 8 },
  navItem: { padding: "10px 12px", borderRadius: 8, cursor: "pointer", fontSize: 14, color: "#9ca3af" },
  navActive: { background: "#1f2937", color: "#f9fafb", fontWeight: 600 },
  main: { flex: 1, padding: 32, overflow: "auto" },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 20 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 },
  card: { background: "#1f2937", borderRadius: 12, padding: 20, border: "1px solid #374151" },
  cardLabel: { fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 },
  cardValue: { fontSize: 26, fontWeight: 700 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 15, fontWeight: 600, marginBottom: 10 },
  table: { width: "100%", borderCollapse: "collapse", background: "#1f2937", borderRadius: 10, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", fontSize: 11, color: "#9ca3af", borderBottom: "1px solid #374151", textTransform: "uppercase" },
  td: { padding: "10px 14px", borderBottom: "1px solid #111827", fontSize: 13 },
  link: { color: "#60a5fa", textDecoration: "none" },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #374151", background: "#111827", color: "#e2e8f0", marginRight: 8 },
  btn: { padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer", fontWeight: 600 },
  log: { padding: "8px 0", borderBottom: "1px solid #1f2937", fontSize: 13, color: "#d1d5db" },
};

const NAV = ["Dashboard", "Repositories", "Members", "Projects", "Activity", "Roadmap"];

export default function App() {
  const [view, setView] = useState("Dashboard");
  const [repos, setRepos] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem("projects") || "[]"); } catch { return []; }
  });
  const [newProject, setNewProject] = useState("");
  const [roadmapProject, setRoadmapProject] = useState<string | null>(null);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    const api = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");
    fetch(`${api}/api/sync`, { method: "POST" })
      .then(() => Promise.all([
        fetch(`${api}/api/repositories`).then((r) => r.json()),
        fetch(`${api}/api/organizations`).then((r) => r.json()),
        fetch(`${api}/api/members`).then((r) => r.json()),
        fetch(`${api}/api/events`).then((r) => r.json()),
      ]))
      .then(([r, o, m, e]) => { setRepos(r); setOrgs(o); setMembers(m); setEvents(e); setLoading(false); })
      .catch((e) => { setError(String(e)); setLoading(false); });
  }, []);

  const saveProjects = (p: any[]) => { setProjects(p); localStorage.setItem("projects", JSON.stringify(p)); };

  const createProject = () => {
    if (!newProject.trim()) return;
    saveProjects([...projects, { id: Date.now().toString(), name: newProject.trim(), repos: [], members: [], tasks: [] }]);
    setNewProject("");
  };

  const addTask = () => {
    if (!roadmapProject || !newTask.trim()) return;
    const updated = projects.map((p) => p.id === roadmapProject ? { ...p, tasks: [...p.tasks, { id: Date.now().toString(), title: newTask.trim(), done: false }] } : p);
    saveProjects(updated);
    setNewTask("");
  };

  const toggleTask = (pid: string, tid: string) => {
    const updated = projects.map((p) => p.id === pid ? { ...p, tasks: p.tasks.map((t: any) => t.id === tid ? { ...t, done: !t.done } : t) } : p);
    saveProjects(updated);
  };

  const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>EIH Dashboard</div>
        {NAV.map((n) => (
          <div key={n} style={{ ...styles.navItem, ...(view === n ? styles.navActive : {}) }} onClick={() => setView(n)}>{n}</div>
        ))}
      </aside>
      <main style={styles.main}>
        <h1 style={styles.title}>{view}</h1>
        {error && <div style={{ color: "#f87171", marginBottom: 16 }}>{error}</div>}
        {loading ? <div style={{ color: "#9ca3af" }}>Syncing...</div> : (
          <>
            {view === "Dashboard" && (
              <>
                <div style={styles.grid}>
                  <div style={styles.card}><div style={styles.cardLabel}>Organizations</div><div style={styles.cardValue}>{orgs.length}</div></div>
                  <div style={styles.card}><div style={styles.cardLabel}>Repositories</div><div style={styles.cardValue}>{repos.length}</div></div>
                  <div style={styles.card}><div style={styles.cardLabel}>Members</div><div style={styles.cardValue}>{members.length}</div></div>
                  <div style={styles.card}><div style={styles.cardLabel}>Projects</div><div style={styles.cardValue}>{projects.length}</div></div>
                </div>
                <section style={styles.section}>
                  <div style={styles.sectionTitle}>Organizations</div>
                  <div style={styles.card}>
                    {orgs.map((o) => <div key={o.id} style={{ padding: "6px 0" }}><a style={styles.link} href={`https://github.com/${o.login}`} target="_blank" rel="noreferrer">{o.name}</a></div>)}
                  </div>
                </section>
              </>
            )}

            {view === "Repositories" && (
              <table style={styles.table}>
                <thead><tr><th style={styles.th}>Name</th><th style={styles.th}>Owner</th><th style={styles.th}>Branch</th><th style={styles.th}>PRs</th></tr></thead>
                <tbody>
                  {repos.map((r) => (
                    <tr key={r.id}>
                      <td style={styles.td}><a style={styles.link} href={`https://github.com/${r.fullName}`} target="_blank" rel="noreferrer">{r.fullName}</a></td>
                      <td style={styles.td}>{r.owner && <a style={styles.link} href={`https://github.com/${r.owner}`} target="_blank" rel="noreferrer">{r.owner}</a>}</td>
                      <td style={styles.td}>{r.defaultBranch}</td>
                      <td style={styles.td}>{r.pullRequests?.length ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {view === "Members" && (
              <div style={styles.card}>
                {members.map((m) => (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid #374151" }}>
                    {m.avatar && <img src={m.avatar} alt={m.login} style={{ width: 32, height: 32, borderRadius: "50%" }} />}
                    <a style={styles.link} href={`https://github.com/${m.login}`} target="_blank" rel="noreferrer">{m.login}</a>
                    <span style={{ color: "#6b7280", fontSize: 12 }}>({m.org})</span>
                  </div>
                ))}
              </div>
            )}

            {view === "Projects" && (
              <>
                <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
                  <input style={styles.input} placeholder="New project name" value={newProject} onChange={(e) => setNewProject(e.target.value)} />
                  <button style={styles.btn} onClick={createProject}>Create</button>
                </div>
                <div style={styles.grid}>
                  {projects.map((p) => (
                    <div key={p.id} style={styles.card}>
                      <div style={{ fontWeight: 600, marginBottom: 8 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>{p.repos.length} repos · {p.members.length} members · {p.tasks.length} tasks</div>
                      <button style={{ ...styles.btn, background: "#374151", fontSize: 12 }} onClick={() => { setRoadmapProject(p.id); setView("Roadmap"); }}>Open Roadmap</button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {view === "Activity" && (
              <div style={styles.card}>
                {events.length === 0 ? <div style={{ color: "#9ca3af" }}>No activity yet.</div> : events.slice().reverse().map((e, i) => (
                  <div key={i} style={styles.log}>
                    <strong>{e.eventType}</strong> {e.action && `· ${e.action}`} <span style={{ color: "#6b7280", fontSize: 11 }}> {e.createdAt}</span>
                  </div>
                ))}
              </div>
            )}

            {view === "Roadmap" && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <select style={styles.input} value={roadmapProject || ""} onChange={(e) => setRoadmapProject(e.target.value)}>
                    <option value="">Select project</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                {roadmapProject && (
                  <>
                    <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                      <input style={styles.input} placeholder="New task" value={newTask} onChange={(e) => setNewTask(e.target.value)} />
                      <button style={styles.btn} onClick={addTask}>Add Task</button>
                    </div>
                    <div style={styles.card}>
                      {(projects.find((p) => p.id === roadmapProject)?.tasks || []).map((t: any) => (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #374151" }}>
                          <input type="checkbox" checked={t.done} onChange={() => toggleTask(roadmapProject, t.id)} />
                          <span style={{ textDecoration: t.done ? "line-through" : "none", color: t.done ? "#6b7280" : "#e2e8f0" }}>{t.title}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
