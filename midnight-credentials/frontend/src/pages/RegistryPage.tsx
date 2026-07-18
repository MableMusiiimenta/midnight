import { useEffect, useState } from "react";
import { fetchRegistry, revokeCredential, type RegistryRecord } from "../lib/api";

const DEGREE_LABELS = ["Certificate", "Diploma", "Bachelor", "Master", "PhD"];

export default function RegistryPage() {
  const [records, setRecords] = useState<RegistryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchRegistry();
      setRecords(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const revoke = async (commitment: string) => {
    if (!confirm("Revoke this credential? This cannot be undone.")) return;
    setRevoking(commitment);
    try {
      await revokeCredential(commitment);
      await load();
    } catch (e: any) {
      alert("Revoke failed: " + e.message);
    } finally {
      setRevoking(null);
    }
  };

  return (
    <main className="page">
      <h1 className="page-title">Credential Registry</h1>
      <p className="page-sub">
        Public audit log of issued credential commitments. No personally
        identifiable information is stored here — only hashes and metadata.
      </p>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <div>
            <span style={{ fontSize: 14, color: "var(--muted)" }}>
              {records.length} credential{records.length !== 1 ? "s" : ""} issued
            </span>
          </div>
          <button className="btn btn-secondary" onClick={load} style={{ fontSize: 13 }}>
            Refresh
          </button>
        </div>

        {loading && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            Loading…
          </div>
        )}

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {!loading && records.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            No credentials issued yet. Go to{" "}
            <a href="/issue">Issue Credential</a> to get started.
          </div>
        )}

        {!loading && records.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Commitment</th>
                <th>Institution</th>
                <th>Degree</th>
                <th>Year</th>
                <th>Issued</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.commitment}>
                  <td>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: 11,
                        color: "var(--muted)",
                      }}
                      title={r.commitment}
                    >
                      {r.commitment.slice(0, 14)}…
                    </span>
                  </td>
                  <td>{r.institution}</td>
                  <td>{DEGREE_LABELS[r.degreeLevel] ?? r.degreeLevel}</td>
                  <td>{r.graduationYear}</td>
                  <td style={{ fontSize: 12, color: "var(--muted)" }}>
                    {new Date(r.issuedAt).toLocaleDateString()}
                  </td>
                  <td>
                    <span
                      className={`tag ${r.revoked ? "tag-revoked" : "tag-active"}`}
                    >
                      {r.revoked ? "Revoked" : "Active"}
                    </span>
                  </td>
                  <td>
                    {!r.revoked && (
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: 12, padding: "4px 10px" }}
                        disabled={revoking === r.commitment}
                        onClick={() => revoke(r.commitment)}
                      >
                        {revoking === r.commitment ? "…" : "Revoke"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="alert alert-info">
        <strong>Privacy note:</strong> This registry stores only the SHA-256
        commitment hash and non-identifying metadata (institution code, degree
        level, graduation year). Student names, IDs, and personal details are
        never stored on-chain or in this registry.
      </div>
    </main>
  );
}
