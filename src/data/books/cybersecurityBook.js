export const CYBERSECURITY_BOOK = {
  id: 'cybersecurity',
  volume: 'Volume IV',
  title: 'Cybersecurity',
  shortTitle: 'Cybersecurity',
  subtitle: 'Defense · Cryptography · Monitoring · Forensics',
  levelRange: 'Beginner to Advanced (Ethical & Defensive)',
  language: 'security',
  coverImage: '/src/assets/images/book_cover_security_1796894722130.jpg',
  accentGradient: 'from-[#1B4332] via-[#132A20] to-[#0B1410]',
  description:
    'Master ethical, defensive cybersecurity from zero: fundamentals, computer & network security, OS/Linux hardening, cryptography, access control, web security, threat/phishing/malware awareness, monitoring, log analysis, incident response, forensics, and defensive projects.',
  estimatedHours: 44,
  chapters: [
    {
      id: 'sec-ch1',
      number: '01',
      title: 'Cybersecurity, Computer & Network Fundamentals',
      level: 'Beginner',
      summary: 'CIA Triad, computer architecture trust boundaries, TCP/IP ports, OS security, and Linux fundamentals.',
      lessons: [
        {
          id: 'sec-1-1',
          title: '1. Introduction to Cybersecurity',
          durationMinutes: 16,
          level: 'Beginner',
          topicTag: 'Cybersecurity Foundations',
          summary: 'Understand the CIA Triad (Confidentiality, Integrity, Availability), risk, and ethical defense.',
          body: `Defensive cybersecurity protects systems, networks, and people from unauthorized disclosure, tampering, or disruption. Every control maps back to the **CIA Triad**:\n- **Confidentiality**: Only authorized identities can read sensitive data (encryption, access control).\n- **Integrity**: Unauthorized edits are prevented or detected (cryptographic hashes, HMAC, audit logs).\n- **Availability**: Legitimate users keep reliable access (backups, redundancy, rate limiting).\n\nEthical cybersecurity focuses strictly on protecting assets with explicit authorization, improving resilience, and helping users stay safe.`,
          codeExample: `cia = {
    "Confidentiality": "AES encryption + least-privilege RBAC",
    "Integrity": "SHA-256 checksums + HMAC verification",
    "Availability": "Backups + rate limiting + health checks",
}
for pillar, control in cia.items():
    print(f"{pillar}: {control}")`,
          practicalExamples: [
            {
              title: 'Mapping Controls to CIA Pillars',
              code: `controls = [("TLS 1.3", "Confidentiality"), ("SHA-256", "Integrity"), ("Daily Backup", "Availability")]
for name, pillar in controls:
    print(f"{name} -> protects {pillar}")`,
            },
          ],
          takeaways: [
            'Confidentiality hides secrets, Integrity proves tampering has not occurred, Availability keeps services reachable.',
            'Security requires defense-in-depth—overlapping controls rather than a single wall.',
          ],
          starterCode: `# TODO: Map "MFA", "Digital Signature", and "Multi-Region Failover" to C, I, or A
controls = {}
print(controls)`,
          assignment: {
            title: 'CIA Triad Control Mapper',
            prompt: 'Write a Python script mapping 6 security controls to Confidentiality, Integrity, and Availability and printing count per pillar.',
          },
        },
        {
          id: 'sec-1-2',
          title: '2. Computer Fundamentals',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'Computer Fundamentals',
          summary: 'Learn CPU privilege rings, RAM vs. disk persistence, processes, and why memory isolation protects systems.',
          body: `Security starts in hardware and operating system architecture. Modern CPUs separate **Kernel Mode (Ring 0)**—which manages hardware, memory page tables, and drivers—from **User Mode (Ring 3)** where normal applications execute.\n\nVirtual memory gives each process its own isolated address space so one buggy or untrusted app cannot read another app's secrets unless shared intentionally.`,
          codeExample: `layers = [
    ("Ring 3", "User Applications (browser, python, editor)"),
    ("Ring 0", "OS Kernel (process isolation, memory virtualizer)"),
    ("Hardware", "CPU NX bit, TPM, Memory MMU"),
]
for ring, desc in layers:
    print(f"[{ring}] {desc}")`,
          practicalExamples: [
            {
              title: 'Privilege Boundary Audit Check',
              code: `processes = [("nginx_worker", "non-root"), ("app_api", "non-root"), ("kernel", "ring0")]
for proc, priv in processes:
    print(f"{proc}: {priv}")`,
            },
          ],
          takeaways: [
            'Least privilege dictates applications run in unprivileged User Mode, never as root/admin unless strictly required.',
            'Virtual memory isolates processes from reading each other’s RAM.',
          ],
          starterCode: `services = [("web", "root"), ("db", "postgres"), ("cache", "redis")]
# TODO: Flag any user-space service accidentally running as "root"`,
          assignment: {
            title: 'Service Privilege Checker',
            prompt: 'Inspect a list of (service, user) tuples and print warnings for any non-system service configured to run as root.',
          },
        },
        {
          id: 'sec-1-3',
          title: '3. Networking Fundamentals',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'Networking Security',
          summary: 'Understand IP addresses, DNS, TCP/UDP ports, HTTPS (443), and default-deny firewalls.',
          body: `Networks move packets across IP addresses and transport ports (e.g., HTTPS on TCP 443, SSH on TCP 22, DNS on UDP 53). Attackers scan exposed ports looking for forgotten services.\n\n**Default-deny allowlisting** permits only explicitly required protocols and ports (such as 443 for public web traffic) while dropping everything else at the firewall boundary.`,
          codeExample: `allowed_ports = {443: "HTTPS", 22: "SSH (Admin VPN Only)"}
inbound = [21, 22, 23, 80, 443, 3389]
for port in inbound:
    decision = f"ALLOW ({allowed_ports[port]})" if port in allowed_ports else "DENY"
    print(f"Port {port:4d}: {decision}")`,
          practicalExamples: [
            {
              title: 'Default-Deny Firewall Policy Check',
              code: `inbound = [22, 23, 443, 3306]
allowlist = {443}
for p in inbound:
    print(p, "->", "ALLOW" if p in allowlist else "DROP")`,
            },
          ],
          takeaways: [
            'Default-deny firewalls allow only documented ports and drop all unapproved traffic.',
            'Disable legacy unencrypted services like Telnet (23) and plain FTP (21).',
          ],
          starterCode: `ports = [21, 23, 80, 443, 3306]
# TODO: Keep only secure web port 443 and flag insecure legacy ports`,
          assignment: {
            title: 'Network Port Hardening Auditor',
            prompt: 'Write a firewall allowlist evaluator flagging insecure ports (21 FTP, 23 Telnet, 80 unencrypted HTTP) and outputting allowed vs. blocked counts.',
          },
        },
        {
          id: 'sec-1-4',
          title: '4. Operating System Security',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'OS Hardening',
          summary: 'Protect endpoints with patch management, disk encryption, Principle of Least Privilege, and sandboxing.',
          body: `Operating system hardening closes unnecessary entry paths: enable automatic security updates, enforce full-disk encryption (BitLocker/FileVault/LUKS), use standard user accounts for daily work instead of Administrator/root, and disable unused background daemons.\n\nPatching known CVEs promptly eliminates the vast majority of commodity exploits.`,
          codeExample: `os_baseline = {
    "auto_updates": True,
    "disk_encryption": True,
    "admin_for_daily_use": False,
    "unused_services_stopped": True,
}
compliant = (
    os_baseline["auto_updates"]
    and os_baseline["disk_encryption"]
    and not os_baseline["admin_for_daily_use"]
)
print("OS Hardening Compliant?", compliant)`,
          practicalExamples: [
            {
              title: 'OS Hardening Baseline Scorer',
              code: `checks = {"firewall": True, "encryption": True, "auto_patch": True, "guest_account": False}
score = sum([checks["firewall"], checks["encryption"], checks["auto_patch"], not checks["guest_account"]])
print(f"Compliance: {score}/4")`,
            },
          ],
          takeaways: [
            'Never browse or read email under an everyday root/administrator account.',
            'Verify patch currency, host firewall, and full-disk encryption on every endpoint.',
          ],
          starterCode: `host = {"patch_days_old": 45, "firewall": True, "encryption": False}
# TODO: Identify failed hardening checks and print remediation steps`,
          assignment: {
            title: 'Endpoint Baseline Inspector',
            prompt: 'Build an OS compliance checker verifying firewall enabled, encryption enabled, guest disabled, and patches <= 14 days old.',
          },
        },
        {
          id: 'sec-1-5',
          title: '5. Linux Fundamentals',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'Linux Security',
          summary: 'Navigate Linux paths, file permissions (chmod 600 vs 755), non-root users, and process inspection.',
          body: `Linux servers power cloud infrastructure and defensive tools. Understanding file ownership and permissions (\`r=4, w=2, x=1\`) is vital: private keys or \`secrets.env\` files must be \`0600\` (owner read/write only), never \`0777\` (world-writable).\n\nAlways run containers and web services under dedicated non-root users with minimal capabilities.`,
          codeExample: `files = [("id_rsa", "0600"), ("public_html", "0755"), ("app.env", "0644")]
for fname, mode in files:
    issue = "WARN: Restrict world/group read on secret" if ("rsa" in fname or "env" in fname) and mode != "0600" else "OK"
    print(f"{fname:12} mode={mode} -> {issue}")`,
          practicalExamples: [
            {
              title: 'chmod Mode Audit Script',
              code: `modes = {"ssh_key": 0o600, "public_doc": 0o644, "bad_script": 0o777}
for name, m in modes.items():
    world_write = bool(m & 0o002)
    print(f"{name} ({oct(m)}): world-writable={world_write}")`,
            },
          ],
          takeaways: [
            'Sensitive files (.env, private keys) require strict 0600 permissions.',
            'Never assign 0777 world-writable permissions to server scripts or configs.',
          ],
          starterCode: `perms = {"db.env": "0644", "deploy.sh": "0777", "tls.key": "0600"}
# TODO: Flag insecure permissions (world-writable or readable secrets)`,
          assignment: {
            title: 'Linux Permission Auditor',
            prompt: 'Inspect file modes in octal/string format, detecting world-writable permissions (0o002) and recommending chmod 0600 for private keys.',
          },
        },
      ],
      quiz: [
        {
          id: 'sec-q1-1',
          type: 'mcq',
          topic: 'Cybersecurity Foundations',
          question: 'Which CIA Triad pillar ensures data has not been altered without authorization?',
          options: ['Confidentiality', 'Integrity', 'Availability', 'Obscurity'],
          correctIndex: 1,
          explanation: 'Integrity ensures accuracy and detects tampering via hashes, HMACs, and signatures.',
        },
        {
          id: 'sec-q1-2',
          type: 'true_false',
          topic: 'Linux Security',
          question: 'Setting `chmod 777` on a Linux private key file is a secure defensive practice.',
          options: ['True', 'False'],
          correctIndex: 1,
          explanation: 'False! 777 allows any local user to read, modify, and execute the file; private keys require 0600.',
        },
        {
          id: 'sec-q1-3',
          type: 'short_answer',
          topic: 'Networking Security',
          question: 'Which standard TCP port serves encrypted HTTPS web traffic?',
          acceptableAnswers: ['443'],
          sampleAnswer: '443',
          explanation: 'HTTPS runs over TLS on TCP port 443.',
        },
      ],
    },
    {
      id: 'sec-ch2',
      number: '02',
      title: 'Cryptography, Auth & Web Security',
      level: 'Intermediate',
      summary: 'Hashing/HMAC, authentication & RBAC, OWASP web security fundamentals, and input protection.',
      lessons: [
        {
          id: 'sec-2-1',
          title: '6. Cryptography',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'Applied Cryptography',
          summary: 'Distinguish encryption, hashing, and HMAC; use constant-time comparison and strong CSPRNGs.',
          body: `Cryptography protects data confidentiality and authenticity:\n- **One-way Hashing (SHA-256)** maps arbitrary input to a fixed fingerprint; cannot be reversed.\n- **HMAC-SHA256** proves message authenticity and integrity using a shared secret key—always verify with \`hmac.compare_digest()\` to defeat timing side-channel attacks.\n- **Authenticated Encryption (AES-GCM)** encrypts and authenticates payloads simultaneously.\n\nNever invent custom ciphers; always rely on vetted algorithms and \`secrets\` CSPRNGs.`,
          codeExample: `import hashlib
import hmac

secret = b"defensive-hmac-key"
payload = b"role=student&exam=final"
tag = hmac.new(secret, payload, hashlib.sha256).hexdigest()
print("HMAC:", tag[:24] + "...")
print("Verified:", hmac.compare_digest(tag, hmac.new(secret, payload, hashlib.sha256).hexdigest()))`,
          practicalExamples: [
            {
              title: 'Salted Password Hash Verification (PBKDF2)',
              code: `import hashlib, os
salt = os.urandom(16)
dk = hashlib.pbkdf2_hmac("sha256", b"StrongPass!2026", salt, 100_000)
print("Salt hex len:", len(salt.hex()), "| Key hex len:", len(dk.hex()))`,
            },
          ],
          takeaways: [
            'Use hmac.compare_digest instead of == when checking tokens or HMAC tags.',
            'Hash passwords with slow key-stretching (Argon2id/PBKDF2/bcrypt) plus unique random salts—never plain SHA-256.',
          ],
          starterCode: `import hashlib, hmac
key = b"my-key"
msg = b"lesson=crypto"
# TODO: Compute HMAC-SHA256 and test verify against valid and tampered message`,
          assignment: {
            title: 'HMAC Integrity Verifier',
            prompt: 'Write a Python script signing a payload with HMAC-SHA256 and verifying both an authentic message and a 1-character tampered message via hmac.compare_digest.',
          },
        },
        {
          id: 'sec-2-2',
          title: '7. Authentication and Access Control',
          durationMinutes: 22,
          level: 'Intermediate',
          topicTag: 'Authentication & RBAC',
          summary: 'Enforce MFA, password entropy, RBAC authorization rules, and server-side ownership checks.',
          body: `**Authentication** proves *who you are* (password + MFA / WebAuthn passkey), while **Authorization** enforces *what you may access* (RBAC & ownership rules).\n\nNever trust client-supplied role flags or user IDs alone—always verify the authenticated token server-side and reject unauthorized requests by default (fail-closed).`,
          codeExample: `def can_access_admin(user):
    return bool(user.get("email_verified")) and user.get("role") == "admin"

print("Student:", can_access_admin({"role": "student", "email_verified": True}))
print("Admin:", can_access_admin({"role": "admin", "email_verified": True}))`,
          practicalExamples: [
            {
              title: 'Password Policy & Entropy Scorer',
              code: `def check_password(pw):
    checks = [len(pw) >= 12, any(c.isupper() for c in pw), any(c.isdigit() for c in pw)]
    return all(checks)

print("Weak:", check_password("pass123"), "| Strong:", check_password("FutureAcademy2026!"))`,
            },
          ],
          takeaways: [
            'Authentication checks identity; Authorization enforces permissions per resource.',
            'Enforce RBAC and ownership checks on the server or database rules—never rely solely on hiding UI buttons.',
          ],
          starterCode: `def check_doc_access(user_uid, doc_owner_uid, user_role):
    # TODO: Return True only if owner or verified admin`,
          assignment: {
            title: 'RBAC Policy Decision Engine',
            prompt: 'Implement an authorization evaluator checking ownership, email verification, and admin privilege rules across 4 test cases.',
          },
        },
        {
          id: 'sec-2-3',
          title: '8. Web Security Fundamentals',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'Web Security',
          summary: 'Prevent SQL Injection, XSS, CSRF, and broken access control with safe frameworks & HttpOnly cookies.',
          body: `The top web vulnerabilities remain **Broken Access Control**, **Injection (SQLi)**, **XSS**, and **CSRF**:\n- Prevent SQL Injection with **parameterized queries** (never string concatenation).\n- Prevent XSS by using **auto-escaping bindings** (never injecting untrusted raw HTML) and Content Security Policy (CSP).\n- Protect session cookies with \`HttpOnly\`, \`Secure\`, and \`SameSite=Lax\`/\`Strict\` plus CSRF tokens.`,
          codeExample: `import html

untrusted = "<script>steal()</script>"
escaped = html.escape(untrusted, quote=True)
print("Safe output:", escaped)`,
          practicalExamples: [
            {
              title: 'SQLi Safe Input Validation',
              code: `import re

def is_safe_identifier(val):
    return bool(re.fullmatch(r"[A-Za-z0-9_-]{1,32}", val))

print("Normal:", is_safe_identifier("cpp_ch1"), "| Payload:", is_safe_identifier("1 OR 1=1; --"))`,
            },
          ],
          takeaways: [
            'Always parameterize database queries instead of interpolating strings.',
            'Escape untrusted text cleanly and mark session cookies HttpOnly + Secure + SameSite.',
          ],
          starterCode: `import html
comment = '<img src=x onerror="alert(1)">'
# TODO: Sanitize comment with html.escape and verify "<" is absent`,
          assignment: {
            title: 'Web Input Validator & Escaper',
            prompt: 'Write a script checking strict identifier allowlists and HTML-escaping untrusted strings safely.',
          },
        },
      ],
      quiz: [
        {
          id: 'sec-q2-1',
          type: 'mcq',
          topic: 'Applied Cryptography',
          question: 'Why should HMAC signatures and secret tokens be compared with `hmac.compare_digest()` instead of `==`?',
          options: [
            '== compares strings alphabetically',
            'hmac.compare_digest executes in constant time, mitigating timing attacks',
            '== ignores uppercase letters',
            'compare_digest encrypts the result',
          ],
          correctIndex: 1,
          explanation: 'Constant-time comparison prevents attackers from guessing bytes one at a time via timing differences.',
        },
        {
          id: 'sec-q2-2',
          type: 'true_false',
          topic: 'Web Security',
          question: 'Parameterized SQL queries prevent attackers from altering query structure through input fields.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Parameterized placeholders separate SQL syntax from user-supplied data values.',
        },
        {
          id: 'sec-q2-3',
          type: 'short_answer',
          topic: 'Authentication & RBAC',
          question: 'Which security principle grants users and services only the minimum permissions needed to perform their task?',
          acceptableAnswers: ['least privilege', 'principle of least privilege'],
          sampleAnswer: 'Principle of Least Privilege',
          explanation: 'Least privilege limits blast radius if an account or service is compromised.',
        },
      ],
    },
    {
      id: 'sec-ch3',
      number: '03',
      title: 'Threats, Phishing, Malware & Ethical Security',
      level: 'Intermediate',
      summary: 'Recognize cyber threats, spot phishing red flags, defend against malware, and understand ethical security.',
      lessons: [
        {
          id: 'sec-3-1',
          title: '9. Common Cyber Threats',
          durationMinutes: 20,
          level: 'Intermediate',
          topicTag: 'Threat Landscape',
          summary: 'Understand credential stuffing, ransomware, supply-chain risks, social engineering, and DDoS defenses.',
          body: `Modern attackers favor reliable human and misconfiguration weaknesses over movie-style hacks: **credential stuffing** (reusing leaked passwords across sites), **social engineering**, **unpatched public services**, and **supply-chain tampering**.\n\nEffective mitigations include phishing-resistant MFA, unique passwords per site, dependency pinning, backups, and rate limiting.`,
          codeExample: `threats = [
    ("Credential Stuffing", "Unique passwords + MFA + rate limiting"),
    ("Ransomware", "Offline immutable backups + least privilege + patching"),
    ("Brute Force Login", "Account throttling + exponential backoff"),
]
for threat, defense in threats:
    print(f"{threat:22} -> {defense}")`,
          practicalExamples: [
            {
              title: 'Rate-Limit Brute-Force Detector',
              code: `attempts = ["203.0.113.5"] * 6 + ["198.51.100.2"]
counts = {}
for ip in attempts: counts[ip] = counts.get(ip, 0) + 1
flagged = [ip for ip, c in counts.items() if c >= 5]
print("Rate-limit triggers:", flagged)`,
            },
          ],
          takeaways: [
            'Most breaches start with stolen credentials, phishing, or unpatched exposures.',
            'Offline immutable backups are the ultimate recovery shield against ransomware.',
          ],
          starterCode: `failures = ["192.0.2.10", "192.0.2.10", "192.0.2.10", "192.0.2.10", "192.0.2.10", "198.51.100.9"]
# TODO: Identify IPs exceeding 3 failed logins`,
          assignment: {
            title: 'Threat & Rate-Limit Detector',
            prompt: 'Analyze a list of login failure IPs and flag any IP with >= 4 failed attempts.',
          },
        },
        {
          id: 'sec-3-2',
          title: '10. Phishing Awareness',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'Phishing Defense',
          summary: 'Inspect sender domains, lookalike URLs (typosquatting), urgency lures, and SPF/DKIM verification.',
          body: `Phishing tricks victims into revealing credentials or approving MFA prompts using urgent pretexts ("Account suspended!"). Defenders always inspect:\n1. **Lookalike / Typosquatted domains** (\`micr0soft-support.com\` instead of \`microsoft.com\`).\n2. **Mismatched Reply-To vs. visible From address**.\n3. **Executable or macro attachments** (\`.exe\`, \`.xlsm\`, \`.html\` login forms).\n\nWhen unsure, navigate independently via an official bookmark rather than clicking email links.`,
          codeExample: `urls = [
    "https://accounts.google.com/signin",
    "http://g00gle-security-verify.example.net/login",
]
for u in urls:
    suspicious = (not u.startswith("https://")) or ("g00gle" in u)
    print(f"{u} -> {'SUSPICIOUS' if suspicious else 'TRUSTED'}")`,
          practicalExamples: [
            {
              title: 'Domain Allowlist Verifier',
              code: `official = {"github.com", "google.com"}
sender_domain = "github-security-check.com"
print("Matches official?", sender_domain in official)`,
            },
          ],
          takeaways: [
            'Check the exact registered root domain from right to left before entering credentials.',
            'Treat artificial urgency and requests to bypass normal verification as high-risk red flags.',
          ],
          starterCode: `samples = ["https://login.academy.edu", "http://paypa1-verify.org", "https://docs.python.org"]
# TODO: Flag HTTP or digit-for-letter lookalike URLs`,
          assignment: {
            title: 'Phishing Link Heuristic Checker',
            prompt: 'Write a defensive URL scanner checking HTTPS usage, lookalike substitutions (0 for o, 1 for l), and unexpected IP-literal hosts.',
          },
        },
        {
          id: 'sec-3-3',
          title: '11. Malware Awareness',
          durationMinutes: 20,
          level: 'Intermediate',
          topicTag: 'Malware Defense',
          summary: 'Classify ransomware, trojans, spyware, and worms, and harden endpoints using allowlisting & SHA-256 verification.',
          body: `Malware families pursue different goals: **Ransomware** encrypts files for extortion, **Trojans** disguise malicious payloads inside appealing software, **Info-stealers/Spyware** harvest browser tokens, and **Worms** self-propagate across unpatched networks.\n\nDefenders block execution via cryptographic **SHA-256 file verification**, application allowlisting, EDR telemetry, and restricting macros/scripts.`,
          codeExample: `import hashlib

trusted_installer = hashlib.sha256(b"official-release-v2.1").hexdigest()
downloaded = hashlib.sha256(b"tampered-release-v2.1").hexdigest()
print("Checksum match?", trusted_installer == downloaded)`,
          practicalExamples: [
            {
              title: 'Verify File Integrity Before Running',
              code: `import hashlib
known = hashlib.sha256(b"clean-binary").hexdigest()
actual = hashlib.sha256(b"clean-binary").hexdigest()
print("Safe to deploy:", known == actual)`,
            },
          ],
          takeaways: [
            'Verify SHA-256 checksums on downloaded tools and packages.',
            'Disable Office macros and untrusted browser extensions.',
          ],
          starterCode: `import hashlib
expected = hashlib.sha256(b"verified-tool").hexdigest()
# TODO: Verify a candidate payload hash and refuse execution on mismatch`,
          assignment: {
            title: 'Software Supply-Chain Integrity Check',
            prompt: 'Simulate verifying SHA-256 hashes of 3 binaries against a trusted manifest dict and flagging corrupted/tampered artifacts.',
          },
        },
        {
          id: 'sec-3-4',
          title: '12. Ethical Hacking Fundamentals',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'Ethical Defense',
          summary: 'Learn authorized rules of engagement, responsible disclosure, defensive risk prioritization, and audit methodology.',
          body: `**Authorization is the bright line**: ethical security testing only ever occurs inside your own sandbox or against systems with explicit written permission defining scope, timing, and boundaries.\n\nGood defenders adopt a structured methodology: (1) Asset & scope inventory, (2) Configuration & dependency review, (3) Authorized vulnerability verification, and (4) Clear remediation reporting ranked by real risk.`,
          codeExample: `engagement = {
    "written_authorization": True,
    "scope": ["staging.example.internal"],
    "out_of_scope": ["production-db"],
}
target = "staging.example.internal"
authorized = engagement["written_authorization"] and (target in engagement["scope"])
print("Authorized to audit target?", authorized)`,
          practicalExamples: [
            {
              title: 'Scope Gate Check Before Audit',
              code: `scope = {"app.staging.local"}
def may_test(host, signed_auth):
    return signed_auth and host in scope

print(may_test("app.staging.local", True), may_test("external.site", True))`,
            },
          ],
          takeaways: [
            'Never scan or test any system without explicit written authorization and clear scope.',
            'Report findings constructively with reproduction steps and concrete fixes.',
          ],
          starterCode: `scope = ["lab-web-01"]
# TODO: Write a gate function requiring both written_permission=True and host in scope`,
          assignment: {
            title: 'Authorized Audit Checklist',
            prompt: 'Write a script sorting discovered defensive findings by CVSS severity (Critical/High/Medium/Low) and generating a remediation plan.',
          },
        },
      ],
      quiz: [
        {
          id: 'sec-q3-1',
          type: 'mcq',
          topic: 'Phishing Defense',
          question: 'Which domain indicator is a classic phishing red flag?',
          options: [
            'HTTPS certificate issued to exact brand domain',
            'Digit substitution lookalike domain such as `g00gle-verify.net`',
            'Using your own saved bookmark',
            'MFA push blocked by user',
          ],
          correctIndex: 1,
          explanation: 'Typosquatting replaces letters with digits (0 for o, 1 for l) to deceive users.',
        },
        {
          id: 'sec-q3-2',
          type: 'true_false',
          topic: 'Ethical Defense',
          question: 'Authorized ethical security testing requires explicit written permission and strictly respects defined scope.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Testing without written authorization is illegal and unethical.',
        },
        {
          id: 'sec-q3-3',
          type: 'short_answer',
          topic: 'Threat Landscape',
          question: 'Which backup property ensures ransomware cannot encrypt or erase recovery copies?',
          acceptableAnswers: ['offline', 'immutable', 'offline immutable', 'air-gapped'],
          sampleAnswer: 'Offline or immutable backups',
          explanation: 'Immutable/offline backups cannot be modified or encrypted even if primary servers are compromised.',
        },
      ],
    },
    {
      id: 'sec-ch4',
      number: '04',
      title: 'Monitoring, Log Analysis, Incident Response & Forensics',
      level: 'Advanced',
      summary: 'Detect anomalies with telemetry, analyze logs, execute Incident Response, preserve forensics, and build defensive projects.',
      lessons: [
        {
          id: 'sec-4-1',
          title: '13. Security Monitoring',
          durationMinutes: 24,
          level: 'Intermediate-Advanced',
          topicTag: 'Security Monitoring',
          summary: 'Collect centralized telemetry, reduce alert fatigue, and define high-signal detection rules.',
          body: `Security Monitoring turns noisy infrastructure streams into actionable alerts. Good detections focus on **high-signal anomalies**: impossible travel logins, privilege escalations, sudden outbound data spikes, or changes to critical system files.\n\nAlways ship logs off endpoints to a centralized, append-only SIEM so attackers cannot silence alerts locally.`,
          codeExample: `events = [
    {"user": "amina", "action": "grant_admin", "approved": False},
    {"user": "omar", "action": "login_ok", "approved": True},
]
alerts = [e for e in events if e["action"] == "grant_admin" and not e["approved"]]
print("High-priority alerts:", alerts)`,
          practicalExamples: [
            {
              title: 'Tamper-Evident Audit Log Hash Chain',
              code: `import hashlib
logs = ["login:amina", "update:settings"]
prev = "0" * 16
for entry in logs:
    prev = hashlib.sha256(f"{prev}|{entry}".encode()).hexdigest()[:16]
    print(entry, "-> chain:", prev)`,
            },
          ],
          takeaways: [
            'Centralize logs away from endpoints so tampering is immediately detectable.',
            'Chain hashes or sign audit logs to guarantee log integrity.',
          ],
          starterCode: `events = [{"type": "sudo_fail", "count": 4}, {"type": "login", "count": 1}]
# TODO: Emit alert strings for any failure count >= 3`,
          assignment: {
            title: 'Hash-Chained Audit Log',
            prompt: 'Write a Python script linking 4 audit events in a SHA-256 hash chain and proving tampered log detection.',
          },
        },
        {
          id: 'sec-4-2',
          title: '14. Log Analysis',
          durationMinutes: 26,
          level: 'Advanced',
          topicTag: 'Log Analysis',
          summary: 'Parse structured auth/HTTP logs, aggregate status codes, and surface suspicious bursts.',
          body: `Log analysis reconstructs *who*, *what*, *when*, and *from where* during daily operations and triage. Using Python dictionaries and regular expressions, analysts parse timestamps, source IPs, HTTP statuses (\`401\`, \`403\`, \`500\`), and user IDs to spot brute-force bursts or scanning sweeps in seconds.`,
          codeExample: `raw_logs = [
    "203.0.113.8 POST /login 401",
    "203.0.113.8 POST /login 401",
    "203.0.113.8 POST /login 401",
    "198.51.100.4 GET /home 200",
]
fails = {}
for row in raw_logs:
    ip, _, _, code = row.split()
    if code == "401":
        fails[ip] = fails.get(ip, 0) + 1
print("Brute-force candidates:", fails)`,
          practicalExamples: [
            {
              title: 'HTTP Status & IP Anomaly Summary',
              code: `logs = ["10.0.0.2 404", "10.0.0.2 404", "10.0.0.5 200"]
errors = [line for line in logs if line.endswith("404")]
print("404 count:", len(errors))`,
            },
          ],
          takeaways: [
            'Log timestamps in UTC ISO-8601 format so timelines across servers align accurately.',
            'Never log plaintext passwords, API keys, or session tokens inside log messages.',
          ],
          starterCode: `lines = ["1.2.3.4 401", "1.2.3.4 401", "5.6.7.8 200", "1.2.3.4 403"]
# TODO: Count non-200 events per IP and print sorted alert summary`,
          assignment: {
            title: 'Structured Security Log Triage',
            prompt: 'Parse a list of auth/web log entries, count 401/403 events per IP, and flag any IP exceeding 2 auth failures.',
          },
        },
        {
          id: 'sec-4-3',
          title: '15. Incident Response',
          durationMinutes: 26,
          level: 'Advanced',
          topicTag: 'Incident Response',
          summary: 'Follow the NIST IR lifecycle: Preparation, Detection & Analysis, Containment, Eradication, Recovery, Lessons Learned.',
          body: `Under stress, responders rely on disciplined checklists—never ad-hoc guesswork:\n1. **Preparation**: Backups, contact trees, playbooks, centralized logs.\n2. **Detection & Analysis**: Confirm true positive, scope affected hosts/accounts.\n3. **Containment**: Isolate network segment, revoke active tokens/sessions—*without destroying forensic evidence*.\n4. **Eradication & Recovery**: Patch root cause, rotate secrets, restore from verified clean images.\n5. **Post-Incident Review**: Document timeline and update detections.`,
          codeExample: `ir_phases = [
    "1. Preparation",
    "2. Detection & Analysis",
    "3. Containment (isolate host, revoke tokens)",
    "4. Eradication & Recovery (patch, rotate keys)",
    "5. Lessons Learned",
]
for phase in ir_phases:
    print(phase)`,
          practicalExamples: [
            {
              title: 'Containment Playbook Decision Check',
              code: `incident = {"compromised_user": "svc-bot", "tokens_revoked": True, "isolated": True}
ready_for_eradication = incident["tokens_revoked"] and incident["isolated"]
print("Contained safely?", ready_for_eradication)`,
            },
          ],
          takeaways: [
            'Revoke compromised credentials and isolate affected hosts before wiping anything.',
            'Every incident ends with a blameless post-mortem improving automated detections.',
          ],
          starterCode: `steps = ["Recovery", "Preparation", "Containment", "Detection"]
# TODO: Sort or verify the correct NIST IR sequence`,
          assignment: {
            title: 'Incident Containment Simulator',
            prompt: 'Model an Incident object transitioning cleanly from Detected -> Contained -> Eradicated -> Recovered with prerequisite guards at each step.',
          },
        },
        {
          id: 'sec-4-4',
          title: '16. Digital Forensics Fundamentals',
          durationMinutes: 26,
          level: 'Advanced',
          topicTag: 'Digital Forensics',
          summary: 'Preserve chain of custody, verify SHA-256 evidence hashes, respect Order of Volatility, and build timelines.',
          body: `Digital forensics investigates incidents scientifically so evidence remains accurate and trustworthy:\n- **Order of Volatility**: Capture fragile RAM and live network connections *before* powering down disk storage.\n- **Work only on bit-for-bit copies**: Never analyze original evidence directly; compute a cryptographic **SHA-256 hash** immediately upon acquisition and re-verify at every handoff (**Chain of Custody**).`,
          codeExample: `import hashlib

evidence_bytes = b"captured-auth-log-image-2026"
acq_hash = hashlib.sha256(evidence_bytes).hexdigest()
working_copy_hash = hashlib.sha256(evidence_bytes).hexdigest()
print("Chain of custody intact?", acq_hash == working_copy_hash)`,
          practicalExamples: [
            {
              title: 'Timeline Correlation Helper',
              code: `timeline = [
    ("2026-10-01T08:02Z", "Phishing email delivered"),
    ("2026-10-01T08:05Z", "Alert triggered & session revoked"),
]
for ts, desc in sorted(timeline):
    print(f"[{ts}] {desc}")`,
            },
          ],
          takeaways: [
            'Never modify original evidence; hash and duplicate it first.',
            'Capture volatile RAM/network state before disk imaging.',
          ],
          starterCode: `import hashlib
orig = b"disk-snapshot-01"
# TODO: Record acquisition hash and verify two working copies match`,
          assignment: {
            title: 'Forensic Evidence Hasher & Timeline',
            prompt: 'Write a chain-of-custody validator verifying SHA-256 evidence hashes and sorting forensic events chronologically.',
          },
        },
        {
          id: 'sec-4-5',
          title: '17. Defensive Security Projects',
          durationMinutes: 30,
          level: 'Advanced',
          topicTag: 'Defensive Projects',
          summary: 'Build a complete Security Audit & Log Triage Pipeline combining hashing, RBAC, and anomaly alerts.',
          body: `Defensive security engineers automate repeatable checks instead of reviewing logs manually. In this capstone, combine **log parsing**, **brute-force detection**, **secret leak scanning** (spotting accidental API keys in commits), and **tamper-evident SHA-256 report signing** into one clean Python security tool.`,
          codeExample: `import hashlib

logs = ["198.51.100.7 401", "198.51.100.7 401", "198.51.100.7 401", "10.0.0.4 200"]
fails = {}
for row in logs:
    ip, code = row.split()
    if code in ("401", "403"):
        fails[ip] = fails.get(ip, 0) + 1

flagged = {ip: cnt for ip, cnt in fails.items() if cnt >= 3}
digest = hashlib.sha256(str(sorted(flagged.items())).encode()).hexdigest()[:16]
print("Flagged IPs:", flagged, "| Report SHA256:", digest)`,
          practicalExamples: [
            {
              title: 'Automated Secret Pattern Hygiene Scanner',
              code: `snippets = ["PORT=3000", "API_KEY=sk_test_1234567890", "DEBUG=false"]
for line in snippets:
    if "KEY=" in line or "SECRET=" in line:
        print("ALERT potential hardcoded secret:", line.split("=")[0])`,
            },
          ],
          takeaways: [
            'Automate security checks (secret scanning, log alerts, permission checks) inside CI/CD.',
            'Explore hands-on interactive scenarios in the Cybersecurity Practice Lab.',
          ],
          starterCode: `config_lines = ["TLS_MIN=1.3", "COOKIE_HTTPONLY=false", "DEBUG_MODE=true"]
# TODO: Flag insecure config flags and print a security audit report`,
          assignment: {
            title: 'Capstone: Defensive Configuration & Log Auditor',
            prompt: 'Build a Python security auditor scanning config lines for insecure defaults + auth logs for brute-force IPs, signing the summary with SHA-256.',
          },
        },
      ],
      quiz: [
        {
          id: 'sec-q4-1',
          type: 'mcq',
          topic: 'Digital Forensics',
          question: 'Why must digital forensic analysts acquire volatile memory (RAM) before shutting down a live server?',
          options: [
            'RAM data disappears once power is removed (Order of Volatility)',
            'Disks erase automatically on reboot',
            'SHA-256 only works on RAM',
            'Firewalls require rebooting first',
          ],
          correctIndex: 0,
          explanation: 'Active processes, network sockets, and memory-only artifacts vanish on power-off.',
        },
        {
          id: 'sec-q4-2',
          type: 'true_false',
          topic: 'Log Analysis',
          question: 'Storing plaintext user passwords or API secrets inside application log files violates secret hygiene.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Logs must redact sensitive credentials and tokens.',
        },
        {
          id: 'sec-q4-3',
          type: 'short_answer',
          topic: 'Incident Response',
          question: 'Which IR phase focuses on isolating affected systems and revoking compromised tokens immediately after confirming an incident?',
          acceptableAnswers: ['containment'],
          sampleAnswer: 'Containment',
          explanation: 'Containment limits spread and blast radius while preserving forensic artifacts.',
        },
      ],
    },
  ],
  finalExam: {
    title: 'Cybersecurity Academy — Final Examination',
    durationMinutes: 25,
    passPercentage: 70,
    questions: [
      {
        id: 'sec-f-1',
        type: 'mcq',
        topic: 'Applied Cryptography',
        question: 'Which technique properly verifies an HMAC tag without leaking bytes via timing side channels?',
        options: ['== string comparison', 'hmac.compare_digest()', 'strlen comparison', 'Base64 decode only'],
        correctIndex: 1,
        explanation: 'hmac.compare_digest() executes in constant time.',
      },
      {
        id: 'sec-f-2',
        type: 'true_false',
        topic: 'Digital Forensics',
        question: 'Forensic examiners should analyze original disk media directly instead of making a hashed copy.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False! Always hash and clone original evidence and analyze only verified copies.',
      },
      {
        id: 'sec-f-3',
        type: 'mcq',
        topic: 'Web Security',
        question: 'Which cookie attribute prevents client-side JavaScript (`document.cookie`) from reading a session cookie?',
        options: ['Max-Age', 'HttpOnly', 'Path', 'Domain'],
        correctIndex: 1,
        explanation: 'HttpOnly blocks browser JS access to sensitive cookies, limiting XSS impact.',
      },
      {
        id: 'sec-f-4',
        type: 'short_answer',
        topic: 'Cybersecurity Foundations',
        question: 'Name the three pillars represented by the acronym CIA in cybersecurity.',
        acceptableAnswers: [
          'confidentiality integrity availability',
          'confidentiality, integrity, availability',
          'confidentiality, integrity, and availability',
        ],
        sampleAnswer: 'Confidentiality, Integrity, Availability',
        explanation: 'CIA stands for Confidentiality, Integrity, and Availability.',
      },
      {
        id: 'sec-f-5',
        type: 'mcq',
        topic: 'Networking Security',
        question: 'What policy permits only documented required ports (e.g., 443) and drops everything else?',
        options: ['Default-allow', 'Default-deny allowlisting', 'Open relay', 'Port mirroring'],
        correctIndex: 1,
        explanation: 'Default-deny allowlisting drops any unapproved inbound or outbound traffic.',
      },
    ],
    codingChallenge: {
      title: 'Practical Defensive Challenge: Auth Log Anomaly Detector',
      language: 'security',
      topic: 'Log Analysis',
      prompt:
        'Analyze entries = [("198.51.100.5", 401), ("198.51.100.5", 401), ("198.51.100.5", 401), ("10.0.0.2", 200), ("203.0.113.9", 403)] and print any IP with >= 3 failed auth statuses (401 or 403) as "ALERT 198.51.100.5: 3".',
      starterCode: `entries = [
    ("198.51.100.5", 401),
    ("198.51.100.5", 401),
    ("198.51.100.5", 401),
    ("10.0.0.2", 200),
    ("203.0.113.9", 403),
]
# TODO: Count 401/403 per IP and print "ALERT <ip>: <count>" for count >= 3
`,
      expectedOutputHint: 'ALERT 198.51.100.5: 3',
      solutionOutline:
        'Track fail_counts = {} for status in (401, 403), then iterate sorted items where count >= 3.',
    },
  },
};
