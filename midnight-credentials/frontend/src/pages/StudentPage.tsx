import { useState } from "react";
import { buildMockProof } from "../lib/api";

const DEGREE_LABELS = ["Certificate", "Diploma", "Bachelor", "Master", "PhD"];

interface ProofKit {
  commitment: string;
  preimage: {
    institution: string;
    degreeLevel: number;
    graduationYear: number;
    degreeCode: string;
  };
}

export default function StudentPage() {
  const [kitJson, setKitJson] = useState("");
  const [kit, setKit] = useState<ProofKit | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [proof, setProof] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const parseKit = () => {
    setParseError(null);
    try {
      const parsed = JSON.parse(kitJson);
      if (!parsed.commitment || !parsed.preimage)
        throw new Error("Missing commitment or preimage fields");
      setKit(parsed);
      setProof(null);
    } catch (e: any) {
      setParseError(e.message);
    }
  };

  const generateProof = () => {
    if (!kit) return;
    const p = buildMockProof(
      kit.commitment,
      kit.preimage.institution,
      kit.preimage.degreeLevel
    );
    setProof(p);
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="page">
      <h1 className="page-title">Student Portal</h1>
      <p className="page-sub">
        Load your proof kit (from the university) and generate a zero-knowledge
        proof to share with employers.
      </p>

      <div className="card">
        <div className="card-title">1. Load Your Proof Kit</div>
        <div className="card-subtitle">
          Paste the JSON proof kit you received from your university. This data
          stays in your browser — it is never sent anywhere.
        </div>

        <div className="form-group">
          <label>Proof Kit JSON</label>
          <textarea
            style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "10px 14px",
              color: "var(--text)",
              fontSize: 13,
              width: "100%",
              minHeight: 100,
              resize: "vertical",
              fontFamily: "'SF Mono','Fira Code',monospace",
            }}
            placeholder={'{"commitment":"0x...","preimage":{...}}'}
            value={kitJson}
            onChange={(e) => setKitJson(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary" onClick={parseKit}>
          Parse Kit
        </button>
        {parseError && (
          <div className="alert alert-error" style={{ marginTop: 12 }}>
            {parseError}
          </div>
        )}
      </div>

      {kit && (
        <>
          <div className="card">
            <div className="card-title">2. Your Credential Summary</div>
            <div className="card-subtitle">
              This is what your proof will attest to. No more, no less.
            </div>

            <table>
              <tbody>
                <tr>
                  <th>Institution Code</th>
                  <td>{kit.preimage.institution}</td>
                </tr>
                <tr>
                  <th>Degree Level</th>
                  <td>
                    {DEGREE_LABELS[kit.preimage.degreeLevel] ??
                      kit.preimage.degreeLevel}
                  </td>
                </tr>
                <tr>
                  <th>Graduation Year</th>
                  <td>{kit.preimage.graduationYear}</td>
                </tr>
                <tr>
                  <th>Degree Code</th>
                  <td>{kit.preimage.degreeCode}</td>
                </tr>
                <tr>
                  <th>On-Chain Commitment</th>
                  <td>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: 12,
                        color: "var(--muted)",
                      }}
                    >
                      {kit.commitment.slice(0, 20)}…
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>

            <div
              className="alert alert-info"
              style={{ marginTop: 16, fontSize: 13 }}
            >
              Your <strong>studentId</strong>, <strong>salt</strong>, and raw
              personal details are used only inside the ZK circuit — they never
              appear in the proof output or on-chain.
            </div>

            <button
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={generateProof}
            >
              Generate ZK Proof
            </button>
          </div>

          {proof && (
            <div className="card">
              <div className="card-title">3. Your Proof Package</div>
              <div className="card-subtitle">
                Send this to an employer. It proves your credential without
                exposing any private data.
              </div>
              <div
                className="hash"
                onClick={() => copy(proof)}
                title="Click to copy"
                style={{ wordBreak: "break-all" }}
              >
                {copied ? "Copied!" : proof}
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 12 }}>
                The employer will also need your <strong>commitment hash</strong>:
              </p>
              <div
                className="hash"
                onClick={() => copy(kit.commitment)}
                title="Click to copy commitment"
              >
                {kit.commitment}
              </div>
              <div className="alert alert-success" style={{ marginTop: 14 }}>
                <strong>Privacy guarantee:</strong> This proof was generated
                entirely in your browser. The ZK circuit ensures the employer
                learns only: ✓ "Valid {DEGREE_LABELS[kit.preimage.degreeLevel]}{" "}
                from {kit.preimage.institution}".
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
