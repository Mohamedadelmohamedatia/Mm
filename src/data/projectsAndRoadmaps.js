export const PROJECTS_CATALOG = [
  {
    id: 'proj-cpp-gradebook',
    bookId: 'cpp',
    language: 'cpp',
    difficulty: 'Beginner',
    title: 'CLI Student Grade & GPA Calculator',
    description: 'Build a clean C++ console calculator computing exact averages, passing status, and letter tiers.',
    skills: ['Variables', 'Conditionals', 'Loops', 'static_cast<double>'],
    expectedResult: 'Prints formatted percentages to 2 decimal places along with Pass/Honor classification.',
    xpReward: 100,
    tasks: [
      'Store scores inside a std::vector<int>',
      'Compute floating-point average using static_cast<double>',
      'Classify each score into letter grades A–F',
      'Print summary metrics including highest and lowest scores',
    ],
    starterCode: `#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores{92, 78, 85, 64, 96};
    // TODO: Compute total, exact average, highest score, and pass count (>=70)
    std::cout << std::fixed << std::setprecision(2) << "Ready\\n";
    return 0;
}`,
  },
  {
    id: 'proj-cpp-inventory',
    bookId: 'cpp',
    language: 'cpp',
    difficulty: 'Intermediate',
    title: 'OOP Task & Course Progress Engine',
    description: 'Design encapsulated C++ classes using std::vector and const references to track course milestones.',
    skills: ['Classes & Objects', 'Encapsulation', 'const References', 'STL Map'],
    expectedResult: 'Safely prevents negative or overflowing progress while outputting per-module completion percentages.',
    xpReward: 150,
    tasks: [
      'Create a Track class with private completed/total fields',
      'Guard mutations so completed never exceeds total',
      'Store multiple tracks in std::vector and summarize overall %',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

class Track {
    std::string name_;
    int done_{0};
    int total_;
public:
    Track(std::string name, int total) : name_(std::move(name)), total_(total > 0 ? total : 1) {}
    void finishOne() { if (done_ < total_) ++done_; }
    int percent() const { return (done_ * 100) / total_; }
    const std::string& name() const { return name_; }
};

int main() {
    std::vector<Track> tracks{Track("C++", 20), Track("Python", 20)};
    tracks[0].finishOne();
    for (const auto& t : tracks) {
        std::cout << t.name() << ": " << t.percent() << "%\\n";
    }
    return 0;
}`,
  },
  {
    id: 'proj-cpp-ranker',
    bookId: 'cpp',
    language: 'cpp',
    difficulty: 'Advanced',
    title: 'Template Leaderboard & O(1) Lookup Engine',
    description: 'Use templates, smart pointers, unordered_map, and std::sort to rank competitive problem-solving scores.',
    skills: ['Templates', 'std::unique_ptr', 'std::sort', 'O(n log n) Algorithms'],
    expectedResult: 'Produces deterministic tie-broken rankings and fast score lookups.',
    xpReward: 220,
    tasks: [
      'Model ScholarEntry struct and wrap storage in std::unique_ptr',
      'Sort descending by score, then alphabetically on ties',
      'Implement O(1) lookup by scholar name via std::unordered_map',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Scholar {
    std::string name;
    int points;
};

int main() {
    auto board = std::make_unique<std::vector<Scholar>>(std::initializer_list<Scholar>{
        {"Nora", 240}, {"Tariq", 310}, {"Ali", 310}
    });
    std::sort(board->begin(), board->end(), [](const Scholar& a, const Scholar& b) {
        return a.points != b.points ? a.points > b.points : a.name < b.name;
    });
    for (const auto& s : *board) std::cout << s.name << " -> " << s.points << "\\n";
    return 0;
}`,
  },
  {
    id: 'proj-py-budget',
    bookId: 'python',
    language: 'python',
    difficulty: 'Beginner',
    title: 'Personal Study & Budget Categorizer',
    description: 'Use Python dictionaries, lists, loops, and f-strings to categorize expenses or study hours.',
    skills: ['Dictionaries', 'Lists', 'f-Strings', 'Iteration'],
    expectedResult: 'Prints category subtotals sorted descending with percentage shares.',
    xpReward: 100,
    tasks: [
      'Aggregate (category, value) tuples into a dictionary using .get()',
      'Calculate grand total and percentage breakdown per category',
      'Format a clean aligned console report',
    ],
    starterCode: `sessions = [("C++", 45), ("Python", 60), ("Cybersecurity", 30), ("Python", 40)]
totals = {}
for track, mins in sessions:
    totals[track] = totals.get(track, 0) + mins

grand = sum(totals.values())
for track, mins in sorted(totals.items(), key=lambda x: x[1], reverse=True):
    print(f"{track:15} {mins:3d}m ({(mins/grand)*100:.1f}%)")`,
  },
  {
    id: 'proj-py-logpipeline',
    bookId: 'python',
    language: 'python',
    difficulty: 'Intermediate',
    title: 'JSON & Exception-Safe Data Pipeline',
    description: 'Validate malformed records with try/except and output clean JSON summary reports.',
    skills: ['Exception Handling', 'JSON', 'Comprehensions', 'Functions'],
    expectedResult: 'Skips malformed rows gracefully while summarizing valid records into structured JSON.',
    xpReward: 150,
    tasks: [
      'Parse raw text rows containing mixed valid and invalid numbers',
      'Handle ValueError gracefully without crashing the pipeline',
      'Serialize clean summary metrics with json.dumps()',
    ],
    starterCode: `import json

raw_rows = ["Nora,94", "BadRow", "Ali,not_a_num", "Sara,88"]
valid = []
errors = []

for row in raw_rows:
    try:
        name, raw_score = row.split(",")
        score = int(raw_score)
        valid.append({"name": name, "score": score})
    except ValueError as err:
        errors.append(row)

print(json.dumps({"valid": valid, "skipped": errors}, indent=2))`,
  },
  {
    id: 'proj-py-generator',
    bookId: 'python',
    language: 'python',
    difficulty: 'Advanced',
    title: 'Streaming Analytics Engine with Generators & Decorators',
    description: 'Process high-volume event streams in O(1) memory using Python yield pipelines and timing decorators.',
    skills: ['Generators', 'Decorators', 'OOP', 'Type Hints'],
    expectedResult: 'Streams filtered events lazily and prints metrics without materializing intermediate lists.',
    xpReward: 220,
    tasks: [
      'Write a generator yielding parsed events lazily',
      'Compose a filter generator for high-severity events',
      'Attach a decorator reporting execution call counts',
    ],
    starterCode: `def stream_alerts(events):
    for ev in events:
        if ev.get("severity", 0) >= 7:
            yield ev

sample = [
    {"id": 1, "severity": 3, "msg": "ok"},
    {"id": 2, "severity": 9, "msg": "auth spike"},
    {"id": 3, "severity": 8, "msg": "config drift"},
]
for alert in stream_alerts(sample):
    print("ALERT:", alert["msg"])`,
  },
  {
    id: 'proj-c-bitflags',
    bookId: 'c',
    language: 'c',
    difficulty: 'Beginner',
    title: 'Embedded Bitmask Permission Simulator',
    description: 'Use unsigned fixed-width integers (<stdint.h>) and bitwise operations to manage feature flags.',
    skills: ['C Operators', 'Bitmasks', 'stdint.h', 'Functions'],
    expectedResult: 'Sets, tests, and clears flags accurately in zero extra heap bytes.',
    xpReward: 100,
    tasks: [
      'Define bit constants READ, WRITE, EXECUTE, ADMIN',
      'Implement grant_perm, revoke_perm, and has_perm helpers',
      'Verify flag state transitions cleanly',
    ],
    starterCode: `#include <stdint.h>
#include <stdio.h>

#define PERM_READ  (1u << 0)
#define PERM_WRITE (1u << 1)
#define PERM_EXEC  (1u << 2)

int main(void) {
    uint32_t mask = PERM_READ | PERM_WRITE;
    printf("Has WRITE: %d\\n", (mask & PERM_WRITE) != 0);
    mask &= ~PERM_WRITE;
    printf("After revoke WRITE: %d\\n", (mask & PERM_WRITE) != 0);
    return 0;
}`,
  },
  {
    id: 'proj-c-linkedlist',
    bookId: 'c',
    language: 'c',
    difficulty: 'Intermediate',
    title: 'Leak-Free Dynamic Queue & Linked List',
    description: 'Build a pointer-safe singly linked list supporting push, traversal, and full memory teardown.',
    skills: ['Pointers', 'Structs', 'malloc/free', 'Linked Lists'],
    expectedResult: 'Inserts items dynamically, prints ordered output, and frees every node.',
    xpReward: 160,
    tasks: [
      'Define Node struct and guard malloc returns against NULL',
      'Implement push_front and sum_list',
      'Free all nodes without touching freed pointers',
    ],
    starterCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int val; struct Node *next; } Node;

int main(void) {
    Node *head = malloc(sizeof(Node));
    if (!head) return 1;
    head->val = 42;
    head->next = NULL;
    printf("Head value: %d\\n", head->val);
    free(head);
    head = NULL;
    return 0;
}`,
  },
  {
    id: 'proj-c-mempool',
    bookId: 'c',
    language: 'c',
    difficulty: 'Advanced',
    title: 'Dynamic Buffer & Safe Binary Search Sorter',
    description: 'Combine safe realloc expansion, snprintf formatting, and overflow-safe qsort/bsearch.',
    skills: ['Memory Management', 'qsort/bsearch', 'snprintf Safety'],
    expectedResult: 'Grows dynamic array safely, sorts cleanly without signed overflow, and performs binary lookup.',
    xpReward: 220,
    tasks: [
      'Grow array capacity cleanly using temporary pointer realloc pattern',
      'Write (a > b) - (a < b) overflow-safe comparator',
      'Search target key via bsearch and clean up memory',
    ],
    starterCode: `#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int arr[] = {30, 10, 50, 20, 40};
    qsort(arr, 5, sizeof(int), cmp);
    int key = 20;
    int *found = bsearch(&key, arr, 5, sizeof(int), cmp);
    printf("Found 20? %s\\n", found ? "yes" : "no");
    return 0;
}`,
  },
  {
    id: 'proj-sec-logauditor',
    bookId: 'cybersecurity',
    language: 'security',
    difficulty: 'Beginner',
    title: 'Firewall Policy & Port Compliance Checker',
    description: 'Audit open network ports against an approved default-deny allowlist and flag legacy protocols.',
    skills: ['Networking Security', 'Allowlisting', 'Python Logic'],
    expectedResult: 'Flags unencrypted/unapproved ports and prints actionable hardening steps.',
    xpReward: 110,
    tasks: [
      'Load allowed port map (e.g., 443 HTTPS)',
      'Scan simulated host open ports list',
      'Emit Risk Notice for FTP (21), Telnet (23), or unapproved DB ports',
    ],
    starterCode: `open_ports = [21, 22, 80, 443, 3306]
approved = {443: "HTTPS"}
for p in open_ports:
    if p in approved:
        print(f"OK Port {p}: {approved[p]}")
    else:
        print(f"REVIEW Port {p}: Close or restrict to private VPN")`,
  },
  {
    id: 'proj-sec-hmac',
    bookId: 'cybersecurity',
    language: 'security',
    difficulty: 'Intermediate',
    title: 'Tamper-Evident Audit Chain & Constant-Time Verifier',
    description: 'Protect log integrity with SHA-256 hash chaining and verify tokens with hmac.compare_digest.',
    skills: ['Applied Cryptography', 'Log Integrity', 'HMAC'],
    expectedResult: 'Detects any altered log line and verifies signatures in constant time.',
    xpReward: 165,
    tasks: [
      'Link sequential events with SHA-256(prev_hash + event)',
      'Sign summary report with HMAC-SHA256',
      'Verify integrity and reject a 1-byte tampered record',
    ],
    starterCode: `import hashlib, hmac

logs = ["user=amina action=login", "user=amina action=exam_submit"]
chain = "0" * 64
for entry in logs:
    chain = hashlib.sha256(f"{chain}:{entry}".encode()).hexdigest()
print("Final audit root:", chain[:24] + "...")`,
  },
  {
    id: 'proj-sec-siem',
    bookId: 'cybersecurity',
    language: 'security',
    difficulty: 'Advanced',
    title: 'Defensive SIEM Log Triage & Secret Hygiene Scanner',
    description: 'Build an automated defensive scanner detecting auth brute-force bursts and leaked API secrets.',
    skills: ['Log Analysis', 'Threat Detection', 'Secret Hygiene', 'Incident Response'],
    expectedResult: 'Outputs prioritized alerts, rate-limit blocklists, and masked config findings.',
    xpReward: 230,
    tasks: [
      'Count 401/403 authentication failures per source IP',
      'Detect accidental secrets matching KEY= or TOKEN= prefixes',
      'Generate redacted incident summary without exposing secret values',
    ],
    starterCode: `auth_logs = ["203.0.113.5 401", "203.0.113.5 401", "203.0.113.5 401", "10.0.0.2 200"]
fails = {}
for line in auth_logs:
    ip, code = line.split()
    if code in ("401", "403"):
        fails[ip] = fails.get(ip, 0) + 1
for ip, count in fails.items():
    if count >= 3:
        print(f"BLOCK RECOMMENDED: {ip} ({count} auth failures)")`,
  },
];

export const CAREER_ROADMAPS = [
  {
    id: 'road-software-dev',
    title: 'Software Developer',
    subtitle: 'Problem-solving, clean OOP architecture, testing, and production debugging',
    primaryBooks: ['cpp', 'python'],
    stages: [
      { stage: 'Phase 1 · Core Logic', detail: 'Variables, loops, functions, and modular decomposition', bookId: 'python', targetLessonCount: 10 },
      { stage: 'Phase 2 · Data & OOP', detail: 'Lists, dictionaries, classes, inheritance, and exceptions', bookId: 'python', targetLessonCount: 18 },
      { stage: 'Phase 3 · Systems Depth', detail: 'Strong typing, references, RAII, and STL algorithms in C++', bookId: 'cpp', targetLessonCount: 15 },
      { stage: 'Phase 4 · Portfolio Capstone', detail: 'Complete 3+ Code Lab projects and pass Final Exams', bookId: 'cpp', targetLessonCount: 20 },
    ],
  },
  {
    id: 'road-cpp-dev',
    title: 'C++ Developer',
    subtitle: 'High-performance software, compilers, engines, and competitive algorithms',
    primaryBooks: ['cpp', 'c'],
    stages: [
      { stage: 'Phase 1 · Foundations & Types', detail: 'Brace initialization, I/O, operators, loops, arrays, and strings', bookId: 'cpp', targetLessonCount: 10 },
      { stage: 'Phase 2 · Memory & OOP', detail: 'Pointers, references, classes, inheritance, polymorphism, encapsulation', bookId: 'cpp', targetLessonCount: 18 },
      { stage: 'Phase 3 · Modern C++ & Algorithms', detail: 'RAII smart pointers, templates, STL, and Big-O problem solving', bookId: 'cpp', targetLessonCount: 20 },
      { stage: 'Phase 4 · Low-Level C Mastery', detail: 'Deepen C memory management, structs, unions, and qsort', bookId: 'c', targetLessonCount: 16 },
    ],
  },
  {
    id: 'road-python-dev',
    title: 'Python Developer',
    subtitle: 'Automation, backend services, data pipelines, and clean software testing',
    primaryBooks: ['python'],
    stages: [
      { stage: 'Phase 1 · Syntax & Control Flow', detail: 'Variables, data types, operators, conditions, and loops', bookId: 'python', targetLessonCount: 9 },
      { stage: 'Phase 2 · Core Collections', detail: 'Master lists, tuples, dictionaries, sets, and comprehensions', bookId: 'python', targetLessonCount: 13 },
      { stage: 'Phase 3 · Robust Systems', detail: 'Functions, modules, file handling, exceptions, and OOP', bookId: 'python', targetLessonCount: 18 },
      { stage: 'Phase 4 · Advanced Builder', detail: 'Generators, decorators, caching, and practical automation projects', bookId: 'python', targetLessonCount: 20 },
    ],
  },
  {
    id: 'road-web-dev',
    title: 'Web Developer',
    subtitle: 'Backend API logic, structured JSON, authentication, and web security hygiene',
    primaryBooks: ['python', 'cybersecurity'],
    stages: [
      { stage: 'Phase 1 · Language Fluency', detail: 'Master Python dicts, JSON, functions, and clean exception handling', bookId: 'python', targetLessonCount: 17 },
      { stage: 'Phase 2 · Auth & Access Control', detail: 'Understand sessions, RBAC, password hashing, and cookies', bookId: 'cybersecurity', targetLessonCount: 7 },
      { stage: 'Phase 3 · OWASP Web Hardening', detail: 'Prevent SQLi, XSS, CSRF, and enforce strict input validation', bookId: 'cybersecurity', targetLessonCount: 8 },
      { stage: 'Phase 4 · End-to-End Builders', detail: 'Ship JSON data pipelines and security-audited apps', bookId: 'python', targetLessonCount: 20 },
    ],
  },
  {
    id: 'road-cyber-analyst',
    title: 'Cybersecurity Analyst',
    subtitle: 'Threat monitoring, phishing triage, log analysis, and incident response',
    primaryBooks: ['cybersecurity', 'python'],
    stages: [
      { stage: 'Phase 1 · Defense Foundations', detail: 'CIA Triad, computer architecture, networking, and Linux basics', bookId: 'cybersecurity', targetLessonCount: 5 },
      { stage: 'Phase 2 · Threat & Phishing Triage', detail: 'Spot common threats, phishing URLs, and malware indicators', bookId: 'cybersecurity', targetLessonCount: 11 },
      { stage: 'Phase 3 · Monitoring & Forensics', detail: 'SIEM alerting, log parsing, incident response, and chain of custody', bookId: 'cybersecurity', targetLessonCount: 16 },
      { stage: 'Phase 4 · Automation Scripting', detail: 'Automate log analysis with Python', bookId: 'python', targetLessonCount: 16 },
    ],
  },
  {
    id: 'road-security-eng',
    title: 'Security Engineer',
    subtitle: 'Secure coding in C/C++, applied cryptography, OS hardening, and threat modeling',
    primaryBooks: ['cybersecurity', 'c'],
    stages: [
      { stage: 'Phase 1 · Systems Memory Safety', detail: 'Master C arrays, snprintf bounds, and leak-free malloc/free', bookId: 'c', targetLessonCount: 14 },
      { stage: 'Phase 2 · Crypto & IAM', detail: 'Apply HMAC-SHA256, salted PBKDF2, and least-privilege RBAC', bookId: 'cybersecurity', targetLessonCount: 8 },
      { stage: 'Phase 3 · Hardening & Defense Projects', detail: 'Automate log chains, secret scans, and OS compliance baselines', bookId: 'cybersecurity', targetLessonCount: 17 },
      { stage: 'Phase 4 · C++ Safe Abstractions', detail: 'Adopt RAII and smart pointers to prevent memory vulnerabilities', bookId: 'cpp', targetLessonCount: 19 },
    ],
  },
  {
    id: 'road-ai-ml-beginner',
    title: 'AI & Machine Learning Beginner',
    subtitle: 'Strong Python data structures, clean algorithms, and analytical foundations',
    primaryBooks: ['python', 'cpp'],
    stages: [
      { stage: 'Phase 1 · Python Core', detail: 'Variables, loops, lists, dicts, sets, and functions', bookId: 'python', targetLessonCount: 14 },
      { stage: 'Phase 2 · Data Handling & OOP', detail: 'File handling, JSON pipelines, exceptions, and classes', bookId: 'python', targetLessonCount: 18 },
      { stage: 'Phase 3 · Performance Patterns', detail: 'Generators, caching, and Big-O algorithmic thinking', bookId: 'python', targetLessonCount: 20 },
      { stage: 'Phase 4 · Systems Performance', detail: 'Understand memory layout and fast C++ computation concepts', bookId: 'cpp', targetLessonCount: 12 },
    ],
  },
];

export const ASSIGNMENT_DEADLINES = [
  {
    id: 'due-cpp-1',
    bookId: 'cpp',
    lessonId: 'cpp-1-4',
    title: 'Variables & Precision Grade Printer',
    dueLabel: 'Module 1 Milestone',
    points: 75,
  },
  {
    id: 'due-py-1',
    bookId: 'python',
    lessonId: 'py-3-3',
    title: 'Dictionary Gradebook & Frequency Tally',
    dueLabel: 'Module 3 Milestone',
    points: 75,
  },
  {
    id: 'due-c-1',
    bookId: 'c',
    lessonId: 'c-2-4',
    title: 'Overflow-Safe String Builder (snprintf)',
    dueLabel: 'Systems Safety Milestone',
    points: 85,
  },
  {
    id: 'due-sec-1',
    bookId: 'cybersecurity',
    lessonId: 'sec-2-1',
    title: 'Constant-Time HMAC Integrity Verifier',
    dueLabel: 'Defensive Lab Milestone',
    points: 90,
  },
];
