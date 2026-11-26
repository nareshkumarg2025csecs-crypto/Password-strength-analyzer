# Password Strength Analyzer & Security Awareness Tool

**Wyntrix Innovation OPC Private Limited** — Cyber Security Internship Project  
**Developer:** Naresh Kumar G

An enterprise-grade, privacy-first web application that evaluates password strength, checks against common leaked patterns and leetspeak variants, delivers actionable recommendations, educates users with categorized security awareness guidance, and generates auditable `.txt` and print-ready PDF reports—all completely locally inside the browser.

---

## Project Structure

```text
/
├── index.html               # Semantic application markup (Login, Analyzer, Recommendations, Tips, Reports)
├── styles.css               # Design system tokens (CSS variables), components, responsive & print styles
├── assets/                  # Corporate imagery and Wyntrix brand logo
│   ├── company.png
│   ├── HEADER-IMAGE.png
│   └── wyntrix_logo.jpg
├── js/
│   ├── analyzer.js          # Pure scoring, entropy, complexity, sequence/walk & leetspeak engine
│   ├── commonPasswords.js   # Built-in 550+ common password & keyboard walk dictionary
│   ├── auth.js              # Mock authentication module with clear real-auth integration hook
│   ├── report.js            # Plain-text (.txt) & print-to-PDF report generator (excludes raw password)
│   └── ui.js                # DOM controller, navigation, live analyzer updates, memory wipe handlers
├── tests/
│   └── analyzer.test.js     # Unit tests (Node built-in test runner)
└── README.md
```

---

## How to Run

Because the application uses native ES modules (`<script type="module">`), serve the directory over a local HTTP server (opening `index.html` directly via `file://` may block ES module imports in modern browsers).

### Option 1: Python Built-in Server
```bash
python -m http.server 5500
```
Open `http://localhost:5500` in your browser.

### Option 2: Node.js (`serve`)
```bash
npx serve -l 5500 .
```
Open `http://localhost:5500` in your browser.

### Demo Sign-In Credentials
- **Email:** `intern@wyntrix.com`
- **Password:** `Wyntrix@2026`

You can also click the **Fill** helper button on the Sign-In screen.

### Running Unit Tests
Requires Node.js 20+ (verified with Node v24):
```bash
node tests/analyzer.test.js
```

---

## Scoring Methodology

All evaluation runs inside the pure `analyzePassword(password)` function in [`js/analyzer.js`](js/analyzer.js):

1. **Character Pool & Entropy Estimation**
   - Computes character class diversity across lowercase (`26`), uppercase (`26`), digits (`10`), and symbols (`32`), deriving raw entropy $H = L \times \log_2(\text{poolSize})$.
   - Adjusts raw entropy downward into **effective entropy** based on unique character ratio and structural predictability (common matches, keyboard walks, repeats, sequences, and dates).
2. **Base Score (0–100)**
   - **Length contribution (up to 38 pts):** Progressive scaling rewarding 12+ and 16–20+ character credentials.
   - **Character-class variety (up to 24 pts):** Rewards mixing uppercase, lowercase, digits, and symbols.
   - **Effective entropy (up to 38 pts):** Saturates near 90 effective bits.
3. **Pattern Detection & Penalties**
   - **Common Password Dictionary:** Screens against 550+ entries in [`js/commonPasswords.js`](js/commonPasswords.js).
   - **Leetspeak Normalization:** Maps common substitutions (`@→a`, `4→a`, `3→e`, `1/!→i/l`, `0→o`, `5/$→s`, `7/+→t`, etc.) and strips trivial suffixes so variants like `P@ssw0rd!` or `Adm1n@2025` are caught.
   - **Keyboard Walks:** Detects forward and reverse QWERTY/AZERTY/QWERTZ adjacent sequences (`qwerty`, `asdfgh`, `1qaz2wsx`, `12345`).
   - **Sequences & Repeats:** Penalizes ascending/descending alphanumeric runs (`abc`, `123`, `987`) and repeated characters or blocks (`aaa`, `abcabc`).
   - **Year / Date Patterns:** Flags embedded years (`1950–2039`) and full calendar dates.
   - **Common Password Ceiling:** Any matched common password (exact or leetspeak variant) is capped at a maximum score of **20/100**.
4. **Strength Rating Tiers**
   - `0–19`: **Very Weak**
   - `20–39`: **Weak**
   - `40–59`: **Fair**
   - `60–79`: **Strong**
   - `80–100`: **Very Strong**
5. **Crack-Time Modeling**
   - Clearly labeled as a model-based offline GPU attack estimate assuming $10^{10}$ guesses/second against fast unsalted hashes.

---

## Privacy Design

- **100% Client-Side Execution:** Zero backend calls, zero analytics, and zero external APIs are used for password evaluation.
- **Zero Credential Persistence:** Passwords are never saved to `localStorage`, `sessionStorage`, cookies, or `console.log`. Only non-sensitive user profile metadata (`name`, `email`, `initials`, `role`) is stored when signed in.
- **Automatic Memory Wipe:** Clicking **Clear**, signing out (**Logout**), or closing/refreshing the tab (`beforeunload` and `pagehide`) immediately clears the password input, resets visibility to masked (`type="password"`), and wipes the in-memory analysis state.
- **Password-Free Reports:** Both `.txt` downloads and print/PDF reports record only the password length, score, checks passed/failed, findings, and timestamp—never the password string itself.

---

## Customizing Company Copy & Authentication

### Replacing Company Text & Imagery
- **About & Tagline Copy:** Edit the `<!-- EDITABLE COMPANY ABOUT TEXT -->` block inside [`index.html`](index.html).
- **Branding Assets:** Replace `assets/company.png` (login backdrop) or `assets/wyntrix_logo.jpg` (logo) while keeping the filenames or updating references in [`index.html`](index.html) and [`styles.css`](styles.css).
- **Brand Colors:** Adjust the CSS variables at the top of [`styles.css`](styles.css) under `:root`.

### Plugging In Real Authentication
Open [`js/auth.js`](js/auth.js) and locate the `INTEGRATION POINT — REAL AUTHENTICATION` block inside `authenticate()`. Replace the demo credential comparison with a `fetch()` request to your OIDC, SAML SSO, or corporate identity endpoint returning `{ ok: true, user: { name, email, initials, role } }`.
