import React, { useEffect, useState } from "react";

export default function App() {
  const [repos, setRepos] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const api = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");
    fetch(`${api}/api/sync`, { method: "POST" })
      .then(() => Promise.all([
        fetch(`${api}/api/repositories`).then((r) => r.json()),
        fetch(`${api}/api/organizations`).then((r) => r.json()),
      ]))
      .then(([r, o]) => { setRepos(r); setOrgs(o); })
      .catch((e) => setError(String(e)));
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1>Engineering Intelligence Hub</h1>
      <h2>Organizations ({orgs.length})</h2>
      <ul>{orgs.map((o) => <li key={o.id}>{o.name} ({o.slug})</li>)}</ul>
      <h2>Repositories ({repos.length})</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <table border={1} cellPadding={6}>
        <thead><tr><th>Full Name</th><th>Branch</th><th>Commits</th><th>PRs</th></tr></thead>
        <tbody>
          {repos.map((r) => (
            <tr key={r.id}>
              <td>{r.fullName}</td>
              <td>{r.defaultBranch}</td>
              <td>{r.commits?.length ?? 0}</td>
              <td>{r.pullRequests?.length ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
