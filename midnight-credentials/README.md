# VerifyMe — Private Academic Credentials on Midnight

> Prove you graduated from Makerere University — without revealing your name, ID, or any personal data.

---

## The Problem

Every year, millions of graduates share sensitive PDF certificates to prove their qualifications. These documents:

- Can be forged
- Reveal unnecessary personal data (name, ID, DOB, GPA)
- Are impossible to revoke once sent
- Require expensive, slow registrar verification

## The Solution

**VerifyMe** uses **Midnight's zero-knowledge proof infrastructure** to let:

| Actor | What they do |
|---|---|
| 🏛️ University | Issues a *commitment hash* of the credential on-chain (no raw data) |
| 🎓 Student | Generates a ZK proof that they know the preimage (their private data) |
| 🏢 Employer | Verifies the proof — learns only ✓/✗, nothing personal |

### Privacy guarantees

| Revealed to employer | Kept private (ZK-protected) |
|---|---|
| Institution attended (e.g. "MAKU") | Full name |
| Degree level (e.g. "Bachelor or higher") | Student ID number |
| Credential is unrevoked & on-chain | GPA / transcript |
| | Date of birth |
| | Exact graduation date |

---

## Architecture

```
midnight-credentials/
├── contract/
│   └── src/
│       └── credential.compact      ← Midnight Compact smart contract
│
├── api/                             ← Node.js / Express issuer API
│   └── src/
│       ├── index.ts                 ← Server entry point
│       ├── crypto.ts                ← Off-chain SHA-256 helpers (mirrors Compact circuits)
│       ├── midnight.ts              ← Midnight SDK integration layer
│       ├── store.ts                 ← In-memory credential registry
│       ├── types.ts                 ← Shared TypeScript types
│       └── routes/
│           └── credentials.ts      ← REST API routes
│
└── frontend/                        ← React + TypeScript SPA
    └── src/
        ├── App.tsx                  ← Router shell
        ├── pages/
        │   ├── HomePage.tsx         ← Landing page + how-it-works
        │   ├── IssuerPage.tsx       ← University registrar portal
        │   ├── StudentPage.tsx      ← Student proof generation portal
        │   ├── VerifierPage.tsx     ← Employer verification portal
        │   └── RegistryPage.tsx     ← Public audit log
        └── lib/
            └── api.ts               ← API client
```

---

## Smart Contract (`credential.compact`)

The Compact contract defines **4 circuits**:

### `registerIssuer(issuerPubKey)`
Bootstrap an authorised institution. Only registered issuers can publish credentials.

### `issueCredential(commitment)`
University publishes `sha256(studentId ∥ degreeCode ∥ year ∥ institution ∥ level ∥ salt)` on-chain. No raw data ever touches the ledger.

### `verifyCredential(requiredInstitution, minDegreeLevel)`
The student's ZK proof asserts:
1. They know private witnesses whose commitment **exists on-chain**
2. `institution == requiredInstitution` *(private → public comparison)*
3. `degreeLevel >= minDegreeLevel`
4. A nullifier marks the proof as used (prevents replay)

### `revokeCredential(commitment)`
Issuer removes a commitment (e.g. fraudulent degree). Future proofs against it fail.

---

## Quick Start

### Prerequisites
- Node.js ≥ 20
- npm ≥ 10

### 1. Install dependencies

```bash
cd midnight-credentials
npm install
```

### 2. Configure the API

```bash
cd api
cp .env.example .env
# Set MIDNIGHT_MOCK=true for local dev (no real node needed)
```

### 3. Start the API

```bash
npm run dev -w api
# Running on http://localhost:3001
```

### 4. Start the frontend

```bash
npm run dev -w frontend
# Running on http://localhost:5173
```

### 5. Compile the contract (requires Midnight toolchain)

```bash
npm run compile-contract
```

---

## API Reference

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/credentials/issue` | Issue a credential (university) |
| `POST` | `/api/credentials/verify` | Verify a ZK proof (employer) |
| `GET` | `/api/credentials` | List all issued records (no PII) |
| `DELETE` | `/api/credentials/:commitment` | Revoke a credential (issuer) |

### Issue request body

```json
{
  "preimage": {
    "studentId": "20230001",
    "degreeCode": "BSCS2024",
    "graduationYear": 2024,
    "institution": "MAKU",
    "degreeLevel": 2
  }
}
```

Returns: `{ ok, commitment, txHash }`

### Verify request body

```json
{
  "commitment": "0xabc...",
  "proofPackage": "<base64 ZK proof>",
  "requiredInstitution": "MAKU",
  "minDegreeLevel": 2
}
```

Returns: `{ ok, verified, message }`

---

## Midnight Compact — ZK Proof Flow

```
Student's device (private)          Midnight Blockchain (public)
────────────────────────────         ───────────────────────────────
studentId    ─┐
degreeCode    │   ZK Circuit         issuedCredentials (Set of hashes)
gradYear      ├──────────────────►   spentNullifiers   (Set of hashes)
institution   │   verifyCredential
degreeLevel   │
salt         ─┘

What the blockchain stores:   { commitment_hash }
What the employer learns:     ✓ Valid Bachelor from MAKU
What stays private:           Everything else
```

---

## Demo Flow (Makerere University Example)

1. **Registrar** opens **Issue Credential**, enters student ID `20230001`, degree `BSCS2024`, institution `MAKU`, level `Bachelor`
2. API hashes the student ID → publishes commitment on-chain → returns proof kit JSON
3. **Student** opens **Student Portal**, pastes the proof kit, clicks **Generate ZK Proof**
4. Browser generates the proof package (base64) from private witnesses
5. **Employer** opens **Verify**, pastes commitment + proof package, selects `MAKU / Bachelor`
6. Result: **✓ Valid credential from MAKU (level ≥ 2)**. No personal data seen.

---

## Built With

- **Midnight** — privacy-preserving blockchain
- **Compact** — ZK smart contract language
- **React 18 + TypeScript** — frontend
- **Express + Node.js** — issuer API
- **Vite** — frontend build tool

---

## Track

**AI Track** — demonstrating that powerful, privacy-respecting verification applications can be built on Midnight without sacrificing usability or trust.

---

