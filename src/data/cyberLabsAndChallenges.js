export const CODELAB_EXERCISES = {
  cpp: [
    {
      id: 'ex-cpp-sum',
      title: 'Sum of Positives',
      difficulty: 'Beginner',
      prompt: 'Read integer N followed by N integers from stdin, and print the sum of only the positive (> 0) integers.',
      starterCode: `#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    long long sum = 0;
    // TODO: Read n values and add positive values to sum
    std::cout << sum << "\\n";
    return 0;
}`,
      tests: [
        { name: 'Mixed positives & negatives', stdin: '5\n10 -3 4 0 7', expectedStdout: '21' },
        { name: 'All negative', stdin: '3\n-5 -2 -9', expectedStdout: '0' },
      ],
    },
    {
      id: 'ex-cpp-max',
      title: 'Maximum Element & Count',
      difficulty: 'Intermediate',
      prompt: 'Read N and N integers from stdin, then print "<max> <occurrences_of_max>".',
      starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n <= 0) return 0;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) std::cin >> a[i];
    // TODO: Find maximum and count how many times it appears
    return 0;
}`,
      tests: [
        { name: 'Duplicate max', stdin: '5\n4 9 2 9 1', expectedStdout: '9 2' },
        { name: 'Single element', stdin: '1\n42', expectedStdout: '42 1' },
      ],
    },
  ],
  python: [
    {
      id: 'ex-py-vowels',
      title: 'Vowel Frequency Counter',
      difficulty: 'Beginner',
      prompt: 'Read one line from stdin and print the count of lowercase/uppercase vowels (a,e,i,o,u).',
      starterCode: `import sys

line = sys.stdin.read().strip().lower()
# TODO: Count vowels in line and print integer count
print(0)`,
      tests: [
        { name: 'Academy motto', stdin: 'THE FUTURE', expectedStdout: '4' },
        { name: 'No vowels', stdin: 'rhythm', expectedStdout: '0' },
      ],
    },
    {
      id: 'ex-py-twosum',
      title: 'Sorted Unique Deduplicator',
      difficulty: 'Intermediate',
      prompt: 'Read space-separated integers on one line of stdin and print unique values sorted ascending, separated by single spaces.',
      starterCode: `import sys

nums = [int(x) for x in sys.stdin.read().split()]
# TODO: Print sorted unique numbers joined by spaces
`,
      tests: [
        { name: 'Repeated numbers', stdin: '5 2 8 2 5 1', expectedStdout: '1 2 5 8' },
        { name: 'Already unique', stdin: '9 3 7', expectedStdout: '3 7 9' },
      ],
    },
  ],
  c: [
    {
      id: 'ex-c-even',
      title: 'Even Counter (C11)',
      difficulty: 'Beginner',
      prompt: 'Read N and N integers from stdin and print how many are even.',
      starterCode: `#include <stdio.h>

int main(void) {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    int evens = 0;
    // TODO: Read n ints and count even numbers
    printf("%d\\n", evens);
    return 0;
}`,
      tests: [
        { name: 'Mixed integers', stdin: '5\n2 3 4 7 8', expectedStdout: '3' },
        { name: 'Zero included', stdin: '3\n0 1 2', expectedStdout: '2' },
      ],
    },
  ],
  security: [
    {
      id: 'ex-sec-log',
      title: 'Brute-Force IP Detector',
      difficulty: 'Intermediate',
      prompt: 'Read lines of "<ip> <status>" from stdin. Print in sorted order any IP that has >= 3 failed statuses (401 or 403), one per line.',
      starterCode: `import sys

counts = {}
for line in sys.stdin.read().splitlines():
    parts = line.split()
    if len(parts) != 2:
        continue
    ip, code = parts
    # TODO: Count 401 or 403 per IP

for ip in sorted(counts):
    if counts[ip] >= 3:
        print(ip)`,
      tests: [
        {
          name: 'Auth burst',
          stdin: '203.0.113.9 401\n203.0.113.9 401\n10.0.0.1 200\n203.0.113.9 403',
          expectedStdout: '203.0.113.9',
        },
        {
          name: 'All clean',
          stdin: '10.0.0.1 200\n10.0.0.2 200',
          expectedStdout: '',
        },
      ],
    },
  ],
};

export const CYBER_LAB_SCENARIOS = [
  {
    id: 'lab-phishing',
    category: 'Phishing Awareness',
    title: 'Lookalike Email & Login Link Triage',
    xpReward: 60,
    description: 'Inspect incoming message headers and destination URLs. Select ONLY the genuine safe communications and flag phishing attempts.',
    items: [
      {
        id: 'p1',
        sender: 'IT Helpdesk <support@futuure-academy-verify.net>',
        subject: 'URGENT: Account suspension in 15 minutes — verify password now',
        link: 'http://futuure-academy-verify.net/auth/login',
        isPhishing: true,
        explanation: 'Lookalike misspelled domain ("futuure"), unencrypted http://, and extreme artificial urgency requesting immediate login.',
      },
      {
        id: 'p2',
        sender: 'Academic Office <notices@thefuture.academy>',
        subject: 'Reminder: C++ Chapter 2 Quiz Now Open',
        link: 'https://thefuture.academy/exams',
        isPhishing: false,
        explanation: 'Matches the verified institutional root domain over HTTPS and contains no urgent credential harvesting lure.',
      },
      {
        id: 'p3',
        sender: 'Cloud Security <noreply@g00gle-account-check.com>',
        subject: 'Unusual sign-in — approve MFA push #8841 immediately',
        link: 'https://g00gle-account-check.com/approve',
        isPhishing: true,
        explanation: 'Digit-for-letter typosquatting ("g00gle") combined with MFA fatigue/approval pressure.',
      },
    ],
  },
  {
    id: 'lab-firewall',
    category: 'Network Defense',
    title: 'Default-Deny Firewall Rule Audit',
    xpReward: 70,
    description: 'Review proposed inbound firewall rules for a production web server and classify whether each rule should be ALLOWED or BLOCKED.',
    rules: [
      {
        id: 'fw1',
        rule: 'ALLOW TCP 443 (HTTPS) from 0.0.0.0/0 -> Web Reverse Proxy',
        shouldBlock: false,
        explanation: 'Public HTTPS web traffic on port 443 is expected and encrypted via TLS.',
      },
      {
        id: 'fw2',
        rule: 'ALLOW TCP 23 (Telnet) from 0.0.0.0/0 -> Internal Admin Host',
        shouldBlock: true,
        explanation: 'Telnet transmits credentials in plaintext and must never be exposed.',
      },
      {
        id: 'fw3',
        rule: 'ALLOW TCP 5432 (PostgreSQL) from 0.0.0.0/0 -> Database Server',
        shouldBlock: true,
        explanation: 'Database ports should remain isolated on a private subnet, never open to the public internet.',
      },
      {
        id: 'fw4',
        rule: 'ALLOW TCP 22 (SSH) from Corporate VPN CIDR 10.20.0.0/16 -> Bastion',
        shouldBlock: false,
        explanation: 'Restricting SSH strictly to authenticated internal VPN IP ranges follows least privilege.',
      },
    ],
  },
  {
    id: 'lab-logs',
    category: 'Log Analysis & Incident Response',
    title: 'SIEM Auth Burst & Incident Response Drill',
    xpReward: 80,
    description: 'Inspect captured server logs below and select the primary malicious behavior plus the correct first containment step.',
    logs: [
      '2026-10-12T03:11:02Z 198.51.100.44 POST /api/login 401 user=admin',
      '2026-10-12T03:11:03Z 198.51.100.44 POST /api/login 401 user=root',
      '2026-10-12T03:11:04Z 198.51.100.44 POST /api/login 401 user=deploy',
      '2026-10-12T03:11:05Z 198.51.100.44 POST /api/login 200 user=svc_backup',
      '2026-10-12T03:11:18Z 198.51.100.44 GET  /api/export-keys 200 user=svc_backup',
    ],
    question: 'Which immediate containment action protects the system while preserving forensic evidence?',
    options: [
      'Immediately wipe and reinstall the server OS before inspecting logs',
      'Revoke active tokens for svc_backup, block 198.51.100.44 at the edge/rate-limiter, and snapshot logs with SHA-256',
      'Ignore the 200 response because earlier attempts returned 401',
      'Disable all HTTPS ports permanently',
    ],
    correctIndex: 1,
    explanation: 'Proper NIST IR containment stops ongoing abuse (revoke svc_backup tokens + block offending IP) without erasing forensic logs.',
  },
];

export const DAILY_WEEKLY_CHALLENGES = [
  {
    id: 'chal-daily-1',
    cadence: 'Daily Challenge',
    bookId: 'python',
    language: 'python',
    title: 'Daily Sprint: Filter & Sum Passing Scores',
    xpReward: 75,
    description: 'Read space-separated integer scores from stdin and print the average of scores >= 70 rounded to 1 decimal place (or "0.0" if none pass).',
    starterCode: `import sys
scores = [int(x) for x in sys.stdin.read().split()]
# TODO: Filter >= 70 and print f"{avg:.1f}"
`,
    tests: [
      { name: 'Standard case', stdin: '55 80 90 40 70', expectedStdout: '80.0' },
      { name: 'None passing', stdin: '20 45 69', expectedStdout: '0.0' },
    ],
  },
  {
    id: 'chal-weekly-1',
    cadence: 'Weekly Challenge',
    bookId: 'cpp',
    language: 'cpp',
    title: 'Weekly Duel: Two-Sum Sorted Pairs',
    xpReward: 140,
    description: 'Given target T, N, and N integers on stdin, print 1-based indices "i j" (0-indexed accepted if ordered? No: print 0-based "i j" with i < j) whose sum equals T.',
    starterCode: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int target = 0, n = 0;
    if (!(std::cin >> target >> n)) return 0;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) std::cin >> a[i];
    // TODO: Print "i j" (0-based indices) of the matching pair
    return 0;
}`,
    tests: [
      { name: 'Classic pair', stdin: '9 4\n2 7 11 15', expectedStdout: '0 1' },
      { name: 'Later pair', stdin: '10 4\n1 3 7 8', expectedStdout: '1 2' },
    ],
  },
];

export const TIMED_COMPETITIONS = [
  {
    id: 'comp-algo-sprint',
    title: 'THE FUTURE Weekly Algorithm Sprint',
    language: 'cpp',
    durationMinutes: 15,
    xpReward: 200,
    description: 'Read N and N integers from stdin, remove duplicates, and print the count of unique values followed by the largest unique integer ("<count> <max>").',
    starterCode: `#include <iostream>
#include <set>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n <= 0) return 0;
    // TODO: Insert into std::set<int> and print size + *s.rbegin()
    return 0;
}`,
    tests: [
      { name: 'Repeated scores', stdin: '6\n10 40 20 40 10 30', expectedStdout: '4 40' },
      { name: 'All identical', stdin: '3\n7 7 7', expectedStdout: '1 7' },
    ],
  },
  {
    id: 'comp-sec-triage',
    title: 'Defensive Security Log Triage Arena',
    language: 'security',
    durationMinutes: 12,
    xpReward: 180,
    description: 'Read log lines "<user> <status>" from stdin. Print the number of unique users who experienced status 401.',
    starterCode: `import sys
flagged = set()
for line in sys.stdin.read().splitlines():
    parts = line.split()
    if len(parts) == 2 and parts[1] == "401":
        flagged.add(parts[0])
print(len(flagged))`,
    tests: [
      { name: 'Multiple attempts', stdin: 'ali 401\nali 401\nsara 200\nomar 401', expectedStdout: '2' },
      { name: 'No 401s', stdin: 'sara 200\nnora 200', expectedStdout: '0' },
    ],
  },
];

export const ACHIEVEMENT_BADGES = [
  { id: 'badge-first-step', title: 'First Step', description: 'Complete your very first lesson.', criteria: (s) => (s.completedLessons?.length || 0) >= 1 },
  { id: 'badge-polyglot-5', title: 'Dedicated Scholar', description: 'Complete 5 lessons across academies.', criteria: (s) => (s.completedLessons?.length || 0) >= 5 },
  { id: 'badge-exam-pass', title: 'Exam Qualifier', description: 'Pass your first quiz or exam.', criteria: (_s, exams) => exams.some((e) => e.passed) },
  { id: 'badge-cert-master', title: 'Volume Graduate', description: 'Pass a Final Examination (70%+).', criteria: (_s, exams) => exams.some((e) => e.examType === 'final_exam' && e.passed) },
  { id: 'badge-cyber-defender', title: 'Cyber Defender', description: 'Complete 1+ Cybersecurity Practice Lab.', criteria: (s) => (s.completedLabs?.length || 0) >= 1 },
  { id: 'badge-builder', title: 'Project Builder', description: 'Complete 1+ Hands-on Project.', criteria: (s) => (s.completedProjects?.length || 0) >= 1 },
  { id: 'badge-streak-3', title: 'Consistent Flame', description: 'Reach a 3-day learning streak.', criteria: (s) => (s.streakDays || 0) >= 3 },
  { id: 'badge-competitor', title: 'Arena Contender', description: 'Solve 1+ Challenge or Competition.', criteria: (s) => (s.completedCompetitions?.length || 0) >= 1 },
];

export const DAILY_CHALLENGE_POOL = [
  {
    id: 'cotd-py-clamp',
    bookId: 'python',
    language: 'python',
    title: 'Normalize & Filter Telemetry',
    xpReward: 90,
    description: 'Read space-separated integers from stdin. Print the sum of all numbers strictly between 10 and 100 inclusive.',
    starterCode: `import sys
nums = [int(x) for x in sys.stdin.read().split()]
# TODO: Sum numbers where 10 <= x <= 100 and print result
print(0)`,
    tests: [
      { name: 'Mixed range', stdin: '5 10 25 100 105 -4', expectedStdout: '135' },
      { name: 'Out of bounds', stdin: '1 2 9 101', expectedStdout: '0' },
    ],
  },
  {
    id: 'cotd-cpp-freq',
    bookId: 'cpp',
    language: 'cpp',
    title: 'Second Largest Distinct Value',
    xpReward: 100,
    description: 'Read N followed by N integers from stdin. Print the second largest distinct integer (or -1 if fewer than 2 distinct values exist).',
    starterCode: `#include <iostream>
#include <set>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::set<int> s;
    for (int i = 0; i < n; ++i) {
        int x;
        std::cin >> x;
        s.insert(x);
    }
    // TODO: Print second largest distinct element or -1
    return 0;
}`,
    tests: [
      { name: 'Distinct values', stdin: '5\n4 9 9 2 7', expectedStdout: '7' },
      { name: 'All equal', stdin: '3\n5 5 5', expectedStdout: '-1' },
    ],
  },
  {
    id: 'cotd-c-minmax',
    bookId: 'c',
    language: 'c',
    title: 'Range Span in C11',
    xpReward: 95,
    description: 'Read N and N integers from stdin. Print (max - min) to measure the numeric spread.',
    starterCode: `#include <stdio.h>

int main(void) {
    int n = 0;
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    // TODO: Track min and max and print (max - min)
    printf("0\\n");
    return 0;
}`,
    tests: [
      { name: 'Positive and negative', stdin: '4\n-5 12 3 8', expectedStdout: '17' },
      { name: 'Single value', stdin: '1\n42', expectedStdout: '0' },
    ],
  },
  {
    id: 'cotd-sec-headers',
    bookId: 'cybersecurity',
    language: 'security',
    title: 'Security Header Policy Auditor',
    xpReward: 105,
    description: 'Read HTTP header names (one per line) from stdin. Print how many of the 3 required defensive headers ("strict-transport-security", "content-security-policy", "x-content-type-options") are MISSING (case-insensitive).',
    starterCode: `import sys

required = {
    "strict-transport-security",
    "content-security-policy",
    "x-content-type-options",
}
present = {line.strip().lower() for line in sys.stdin.read().splitlines() if line.strip()}
# TODO: Print number of missing required headers
print(0)`,
    tests: [
      { name: 'One missing', stdin: 'Strict-Transport-Security\nContent-Security-Policy', expectedStdout: '1' },
      { name: 'All present', stdin: 'strict-transport-security\ncontent-security-policy\nx-content-type-options', expectedStdout: '0' },
    ],
  },
];

export function getChallengeOfTheDay(dateStr = new Date().toISOString().slice(0, 10)) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  const idx = hash % DAILY_CHALLENGE_POOL.length;
  return {
    ...DAILY_CHALLENGE_POOL[idx],
    dateKey: dateStr,
  };
}

export const CODE_BATTLE_PRESETS = [
  {
    id: 'battle-palindrome-cpp',
    title: 'Code Battle #1: Clean Palindrome Check (C++)',
    language: 'cpp',
    difficulty: 'Beginner-Intermediate',
    xpReward: 160,
    description: 'Read one string (alphanumeric) from stdin and print "YES" if it reads the same forwards and backwards (case-insensitive), otherwise print "NO".',
    starterCode: `#include <iostream>
#include <string>
#include <cctype>

int main() {
    std::string s;
    if (!(std::cin >> s)) return 0;
    // TODO: Case-insensitive palindrome check -> print YES or NO
    return 0;
}`,
    tests: [
      { name: 'Mixed case palindrome', stdin: 'RaceCar', expectedStdout: 'YES' },
      { name: 'Non-palindrome', stdin: 'Future', expectedStdout: 'NO' },
      { name: 'Single char', stdin: 'A', expectedStdout: 'YES' },
    ],
  },
  {
    id: 'battle-anagram-py',
    title: 'Code Battle #2: Anagram Pair Detector (Python)',
    language: 'python',
    difficulty: 'Intermediate',
    xpReward: 180,
    description: 'Read two whitespace-separated lowercase words from stdin. Print "ANAGRAM" if they contain identical character counts, otherwise "DIFFERENT".',
    starterCode: `import sys
parts = sys.stdin.read().split()
if len(parts) < 2:
    sys.exit(0)
a, b = parts[0], parts[1]
# TODO: Print ANAGRAM or DIFFERENT
`,
    tests: [
      { name: 'Valid anagram', stdin: 'listen silent', expectedStdout: 'ANAGRAM' },
      { name: 'Different counts', stdin: 'hello world', expectedStdout: 'DIFFERENT' },
      { name: 'Repeated letters', stdin: 'aab aba', expectedStdout: 'ANAGRAM' },
    ],
  },
  {
    id: 'battle-cidr-sec',
    title: 'Code Battle #3: Auth Rate-Limit Guard (Defensive Security)',
    language: 'security',
    difficulty: 'Intermediate',
    xpReward: 200,
    description: 'Read lines "<ip> <status>" from stdin. Print in sorted order any IP with strictly more than 2 HTTP 401 responses, or "CLEAN" if none qualify.',
    starterCode: `import sys

fails = {}
for line in sys.stdin.read().splitlines():
    p = line.split()
    if len(p) == 2 and p[1] == "401":
        fails[p[0]] = fails.get(p[0], 0) + 1

flagged = sorted(ip for ip, cnt in fails.items() if cnt > 2)
# TODO: Print each flagged IP on a new line, or CLEAN if empty
`,
    tests: [
      {
        name: 'Single attacker',
        stdin: '192.0.2.5 401\n192.0.2.5 401\n192.0.2.5 401\n10.0.0.4 401',
        expectedStdout: '192.0.2.5',
      },
      {
        name: 'Under threshold',
        stdin: '10.0.0.1 401\n10.0.0.1 200',
        expectedStdout: 'CLEAN',
      },
    ],
  },
];

