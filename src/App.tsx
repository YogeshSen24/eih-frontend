import React, { useEffect, useState } from "react";

const styles: any = {
  page: { minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "Inter, system-ui, sans-serif", margin: 0 },
  header: { padding: "20px 32px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 20, fontWeight: 700, margin: 0 },
  main: { padding: 32, maxWidth: 1200, margin: "0 auto" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 32 },
  card: { background: "#1e293b", borderRadius: 12, padding: 20, border: "1px solid #334155" },
  cardLabel: { fontSize: 12, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  cardValue: { fontSize: 28, fontWeight: 700 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: 600, marginBottom: 12, color: "#f1f5f9" },
  table: { width: "100%", borderCollapse: "collapse", background: "#1e293b", borderRadius: 12, overflow: "hidden" },
  th: { textAlign: "left", padding: "12px 16px", fontSize: 12, color: "#94a3b8", borderBottom: "1px solid #334155", textTransform: "uppercase" },
  td: { padding: "12px 16px", borderBottom: "1px solid #0f172a", fontSize: 14 },
  member: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0" },
  avatar: { width: 32, height: 32, borderRadius: "50%" },
  loading: { color: "#94a3b8", padding: 40, textAlign: "center" },
  error: { color: "#f87171", padding: 16, background: "#450a0a", borderRadius: 8, marginBottom: 16 },
};

export default function App() {
  const [repos, setRepos] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const api = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");
    fetch(`${api}/api/sync`, { method: "POST" })
      .then(() => Promise.all([
        fetch(`${api}/api/repositories`).then((r) => r.json()),
        fetch(`${api}/api/organizations`).then((r) => r.json()),
        fetch(`${api}/api/members`).then((r) => r.json()),
      ]))
      .then(([r, o, m]) => { setRepos(r); setOrgs(o); setMembers(m); setLoading(false); })
      .catch((e) => { setError(String(e)); setLoading(false); });
  }, []);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Engineering Intelligence Hub</h1>
        <span style={{ color: "#94a3b8", fontSize: 13 }}>GitHub Overview</span>
      </header>
      <main style={styles.main}>
        {error && <div style={styles.error}>{error}</div>}
        {loading ? <div style={styles.loading}>Syncing data...</div> : (
          <>
            <div style={styles.grid}>
              <div style={styles.card}><div style={styles.cardLabel}>Organizations</div><div style={styles.cardValue}>{orgs.length}</div></div>
              <div style={styles.card}><div style={styles.cardLabel}>Repositories</div><div style={styles.cardValue}>{repos.length}</div></div>
              <div style={styles.card}><div style={styles.cardLabel}>Members</div><div style={styles.cardValue}>{members.length}</div></div>
              <div style={styles.card}><div style={styles.cardLabel}>Total PRs</div><div style={styles.cardValue}>{repos.reduce((a, r) => a + (r.pullRequests?.length || 0), 0)}</div></div>
            </div>

            <section style={styles.section}>
              <div style={styles.sectionTitle}>Organizations</div>
              <div style={styles.card}>
                {orgs.length === 0 ? <div style={{ color: "#94a3b8" }}>No organizations found.</div> : orgs.map((o) => (
                  <div key={o.id} style={{ padding: "8px 0", borderBottom: "1px solid #334155" }}>
                    <strong>{o.name}</strong> <span style={{ color: "#94a3b8", fontSize: 13 }}>({o.login})</span>
                  </div>
                ))}
              </div>
            </section>

            <section style={styles.section}>
              <div style={styles.sectionTitle}>Members</div>
              <div style={styles.card}>
                {members.length === 0 ? <div style={{ color: "#94a3b8" }}>No members found.</div> : members.map((m) => (
                  <div key={m.id} style={styles.member}>
                    {m.avatar && <img src={m.avatar} alt={m.login} style={styles.avatar} />}
                    <span>{m.login}</span>
                    <span style={{ color: "#64748b", fontSize: 12 }}>({m.org})</span>
                  </div>
                ))}
              </div>
            </section>

            <section style={styles.section}>
              <div style={styles.sectionTitle}>Repositories</div>
              <table style={styles.table}>
                <thead><tr><th style={styles.th}>Full Name</th><th style={styles.th}>Owner</th><th style={styles.th}>Branch</th><th style={styles.th}>PRs</th></tr></thead>
                <tbody>
                  {repos.length === 0 ? <tr><td colSpan={4} style={{ ...styles.td, textAlign: "center", color: "#94a3b8" }}>No repositories found.</td></tr> : repos.map((r) => (
                    <tr key={r.id}>
                      <td style={styles.td}>{r.fullName}</td>
                      <td style={styles.td}>{r.owner}</td>
                      <td style={styles.td}>{r.defaultBranch}</td>
                      <td style={styles.td}>{r.pullRequests?.length ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
