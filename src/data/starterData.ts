import type {
  MockInterviewRecord,
  PracticeQuestion,
  ResumeAnalysis,
  StudentProfile,
  StudyTask,
} from '../types/planner';

export const TARGET_ROLES = [
  'Python Developer',
  'Java Developer',
  'Web Developer',
  'Data Analyst',
  'Software Engineer',
] as const;

export const DIFFICULTIES = ['Fresher', 'Intermediate'] as const;

export const ROUND_TYPES = ['Technical', 'HR Behavioral'] as const;

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  id: 'student-demo-1',
  fullName: 'Aarav Kulkarni',
  email: 'aarav.kulkarni@mca.edu',
  degreeTrack: 'MCA',
  college: 'Department of Computer Applications, Pune',
  graduationYear: '2026',
  targetRole: 'Software Engineer',
  difficulty: 'Fresher',
  weeklyHoursGoal: 12,
};

export const SAMPLE_MCA_RESUME_TEXT = `AARAV KULKARNI
MCA Final-Year Student | Pune, India | aarav.kulkarni@mca.edu | github.com/aarav-dev

EDUCATION
Master of Computer Applications (MCA) — Savitribai Phule Pune University (2024–2026) | CGPA: 8.6/10
Bachelor of Computer Applications (BCA) — Fergusson College, Pune (2021–2024) | CGPA: 8.3/10

TECHNICAL SKILLS
Languages: Python, Java, JavaScript, TypeScript, SQL
Web & Frameworks: React, Node.js, Express.js, Tailwind CSS, FastAPI
Databases & Tools: PostgreSQL, MongoDB, Git, Docker, Linux, REST APIs

ACADEMIC PROJECTS
1. Smart Campus Placement Tracker (React, Express, PostgreSQL)
   - Built a role-based placement portal serving 240+ final-year students with automated drive eligibility checks and interview scheduling.
2. AI Resume Keyword Matcher (Python, FastAPI, scikit-learn)
   - Implemented TF-IDF skill extraction and role-matching pipelines achieving 88% classification agreement across 50 sample resumes.

CERTIFICATIONS & ACHIEVEMENTS
- Solved 220+ Data Structures & Algorithms problems on LeetCode and GeeksforGeeks.
- Winner, Inter-Collegiate Hackathon 2025 (Backend Architecture Track).`;

export const STARTER_RESUME_ANALYSIS: ResumeAnalysis = {
  fileName: 'Aarav_Kulkarni_MCA_2026.pdf',
  analyzedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  candidateName: 'Aarav Kulkarni',
  educationSummary: 'MCA (2024–2026, CGPA 8.6/10) & BCA (CGPA 8.3/10) — Verified Academic Progression',
  educationVerified: true,
  overallReadiness: 82,
  summaryFeedback:
    'Strong academic foundation and practical full-stack project ownership. Adding quantified latency/throughput metrics to your FastAPI and placement portal projects and highlighting unit testing experience will elevate shortlist conversion for fresher Software Engineer drives.',
  extractedSkills: [
    { category: 'Programming Languages', items: ['Python', 'Java', 'TypeScript', 'JavaScript', 'SQL'] },
    { category: 'Frameworks & Web', items: ['React', 'Node.js', 'Express.js', 'FastAPI', 'Tailwind CSS'] },
    { category: 'Data & Infrastructure', items: ['PostgreSQL', 'MongoDB', 'Git', 'Docker', 'REST APIs'] },
  ],
  recommendedRoles: [
    {
      role: 'Software Engineer',
      matchPercent: 89,
      rationale: 'Balanced DSA practice (220+ problems), full-stack project delivery, and multi-language fluency.',
    },
    {
      role: 'Web Developer',
      matchPercent: 86,
      rationale: 'Direct production experience with React, Express.js, REST APIs, and PostgreSQL.',
    },
    {
      role: 'Python Developer',
      matchPercent: 81,
      rationale: 'Proven Python and FastAPI usage in NLP keyword matching pipelines.',
    },
  ],
  strengths: [
    'Consistent 8.3+ CGPA across BCA and MCA coursework.',
    'Concrete full-stack and Python projects rather than toy tutorials.',
    'Documented problem-solving consistency with 220+ solved DSA problems.',
  ],
  improvementAreas: [
    'Include automated testing tools (PyTest, Jest) and CI workflows.',
    'Quantify API response time or database query improvements in project bullets.',
    'Add a brief Core CS Subjects line (OS, DBMS, Computer Networks, OOP).',
  ],
};

export const STARTER_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q-py-1',
    role: 'Python Developer',
    difficulty: 'Fresher',
    roundType: 'Technical',
    topic: 'Memory & Mutability',
    prompt: 'Explain the difference between mutable and immutable objects in Python. Why are dictionary keys required to be immutable?',
    hints: [
      'Compare lists/dicts against tuples/strings/ints.',
      'Think about how hash tables compute bucket locations.',
    ],
    modelAnswer:
      'Mutable objects (like list, dict, set) can be modified in-place after creation, keeping the same memory identity (id). Immutable objects (int, str, tuple, float) cannot change in-place; any modification creates a new object. Dictionary keys must be hashable—and therefore immutable—because Python stores keys in a hash table. If a key mutated after insertion, its hash value would change and the dictionary lookup would fail to locate the stored bucket.',
    keyPoints: [
      'Clearly name examples of mutable vs immutable built-ins.',
      'Connect immutability to __hash__() stability.',
      'Mention tuple caveats when containing mutable elements.',
    ],
  },
  {
    id: 'q-py-2',
    role: 'Python Developer',
    difficulty: 'Intermediate',
    roundType: 'Technical',
    topic: 'Concurrency & Generators',
    prompt: 'How do Python generators improve memory efficiency when processing large log files, and how do they differ from regular functions?',
    hints: [
      'Focus on yield vs return and lazy evaluation.',
      'Contrast O(N) list storage with O(1) iterator state.',
    ],
    modelAnswer:
      'A regular function computes and returns an entire result collection in memory at once. A generator function uses the yield keyword to return a generator iterator that pauses execution and preserves its local stack frame between next() calls. When streaming multi-gigabyte log files line by line, a generator keeps only one line in memory at a time (O(1) space) instead of loading the entire file into a list (O(N) space).',
    keyPoints: [
      'Explain yield suspending execution state.',
      'Highlight lazy evaluation and O(1) memory footprint.',
      'Give a concrete streaming or pipeline example.',
    ],
  },
  {
    id: 'q-java-1',
    role: 'Java Developer',
    difficulty: 'Fresher',
    roundType: 'Technical',
    topic: 'OOP & Collections',
    prompt: 'Compare ArrayList and LinkedList in Java. In which scenarios would you choose one over the other in a backend service?',
    hints: [
      'Consider contiguous array indexing vs doubly-linked node pointers.',
      'Think about CPU cache locality and middle insertions.',
    ],
    modelAnswer:
      'ArrayList is backed by a dynamic array, offering O(1) random access by index and superior CPU cache locality, while insertions/deletions in the middle cost O(N) due to shifting elements. LinkedList is a doubly-linked list providing O(1) insertion/deletion when holding a node reference (or at head/tail) but O(N) random access and higher memory overhead per element (prev/next pointers). For most backend services doing iteration and indexed reads, ArrayList is preferred; LinkedList or ArrayDeque fits frequent queue/deque operations.',
    keyPoints: [
      'State Big-O time complexities for get, add, and remove.',
      'Mention memory overhead of node references in LinkedList.',
      'Note ArrayDeque as a modern alternative for stack/queue use.',
    ],
  },
  {
    id: 'q-java-2',
    role: 'Java Developer',
    difficulty: 'Intermediate',
    roundType: 'Technical',
    topic: 'JVM & Concurrency',
    prompt: 'What problem does the volatile keyword solve in Java multithreading, and why is it not sufficient for compound operations like count++?',
    hints: [
      'Distinguish visibility across CPU caches from atomicity.',
      'Explain the read-modify-write cycle of count++.',
    ],
    modelAnswer:
      'The volatile keyword guarantees visibility and ordering: writes to a volatile variable are immediately flushed to main memory and subsequent reads fetch the latest value rather than a thread-local CPU cache copy. However, volatile does not provide atomicity. A compound operation like count++ performs three separate steps—read, increment, and write—allowing two threads to interleave and lose updates. Use AtomicInteger or synchronized blocks for atomic updates.',
    keyPoints: [
      'Explain visibility vs atomicity clearly.',
      'Break down read-modify-write race condition in count++.',
      'Recommend AtomicInteger or synchronized as the fix.',
    ],
  },
  {
    id: 'q-web-1',
    role: 'Web Developer',
    difficulty: 'Fresher',
    roundType: 'Technical',
    topic: 'React & State Management',
    prompt: 'Why is mutating React state directly discouraged, and what happens when you pass a new object reference to setState?',
    hints: [
      'Think about Object.is shallow reference comparison.',
      'Connect immutability to React reconciliation.',
    ],
    modelAnswer:
      'React determines whether to re-render a component by performing a shallow reference comparison (Object.is) between the previous and next state values. If you mutate an existing array or object in-place and pass the same reference back, React assumes nothing changed and skips the re-render, causing stale UI bugs. Creating a new copy (using spread syntax or map/filter) produces a new reference, reliably triggering reconciliation and predictable state transitions.',
    keyPoints: [
      'Reference Object.is shallow equality check.',
      'Explain why in-place mutation causes skipped renders.',
      'Show clean immutable update pattern.',
    ],
  },
  {
    id: 'q-web-2',
    role: 'Web Developer',
    difficulty: 'Intermediate',
    roundType: 'Technical',
    topic: 'HTTP & Security',
    prompt: 'Explain CORS (Cross-Origin Resource Sharing) and describe the difference between a simple request and a preflight OPTIONS request.',
    hints: [
      'Mention browser same-origin policy enforcement.',
      'Discuss custom headers like Authorization or Content-Type: application/json.',
    ],
    modelAnswer:
      'CORS is a browser-enforced security mechanism that controls whether a web page at one origin (scheme + domain + port) can read responses from another origin. Simple GET/POST requests with standard headers proceed directly with an Origin header, and the browser checks Access-Control-Allow-Origin on the response. Requests using methods like PUT/DELETE or custom headers (e.g., Authorization, application/json) trigger a preflight HTTP OPTIONS request first so the server can explicitly approve the method and headers before sending the actual payload.',
    keyPoints: [
      'Clarify that CORS is enforced by the browser, not curl/Postman.',
      'Explain when preflight OPTIONS is triggered.',
      'Name Access-Control-Allow-Origin and Access-Control-Allow-Headers.',
    ],
  },
  {
    id: 'q-da-1',
    role: 'Data Analyst',
    difficulty: 'Fresher',
    roundType: 'Technical',
    topic: 'SQL Queries',
    prompt: 'Explain the execution difference between WHERE and HAVING clauses in SQL, and write an example query finding departments with more than 5 students.',
    hints: [
      'Recall SQL logical execution order: FROM -> WHERE -> GROUP BY -> HAVING.',
      'WHERE filters rows before aggregation; HAVING filters groups after.',
    ],
    modelAnswer:
      'WHERE filters individual rows before any grouping or aggregation occurs and cannot reference aggregate functions like COUNT() or AVG(). HAVING filters grouped buckets after GROUP BY has run. Example:\nSELECT department, COUNT(*) AS student_count\nFROM students\nWHERE graduation_year = 2026\nGROUP BY department\nHAVING COUNT(*) > 5;',
    keyPoints: [
      'State row-level filtering vs group-level filtering.',
      'Provide syntactically correct SQL with both WHERE and HAVING.',
      'Mention performance benefit of filtering early with WHERE.',
    ],
  },
  {
    id: 'q-da-2',
    role: 'Data Analyst',
    difficulty: 'Intermediate',
    roundType: 'Technical',
    topic: 'SQL Window Functions',
    prompt: 'How do RANK(), DENSE_RANK(), and ROW_NUMBER() behave differently when two candidates share the same interview score?',
    hints: [
      'Test with scores [95, 90, 90, 84].',
      'Look at gap skipping vs consecutive numbering.',
    ],
    modelAnswer:
      'Given descending scores [95, 90, 90, 84]: ROW_NUMBER() assigns unique sequential integers (1, 2, 3, 4) arbitrarily breaking ties. RANK() assigns the same rank to ties and skips the next number (1, 2, 2, 4). DENSE_RANK() assigns the same rank to ties without leaving gaps (1, 2, 2, 3). Use DENSE_RANK() when finding "top N distinct score tiers" and ROW_NUMBER() for deduplication.',
    keyPoints: [
      'Give exact numeric outputs on a tie dataset.',
      'Highlight gap behavior between RANK and DENSE_RANK.',
      'Mention a practical analytics use case for each.',
    ],
  },
  {
    id: 'q-swe-1',
    role: 'Software Engineer',
    difficulty: 'Fresher',
    roundType: 'Technical',
    topic: 'Data Structures & Complexity',
    prompt: 'How would you detect a cycle in a singly linked list in O(1) extra space, and why does the two-pointer approach work?',
    hints: [
      'Think of Floyd’s Tortoise and Hare algorithm.',
      'Consider relative speed between slow (1 step) and fast (2 steps).',
    ],
    modelAnswer:
      'Use Floyd’s cycle detection with a slow pointer advancing 1 node per step and a fast pointer advancing 2 nodes per step. If there is no cycle, fast reaches null in O(N) time. If a cycle exists, once both pointers enter the loop, fast closes the gap to slow by 1 node every iteration—guaranteeing they meet inside the cycle rather than skipping past each other—using only O(1) extra memory.',
    keyPoints: [
      'State O(N) time and O(1) space complexity.',
      'Explain why fast cannot jump over slow without colliding.',
      'Check null termination conditions on fast and fast.next.',
    ],
  },
  {
    id: 'q-swe-2',
    role: 'Software Engineer',
    difficulty: 'Intermediate',
    roundType: 'Technical',
    topic: 'Database Indexing',
    prompt: 'What is a B-Tree index in a relational database, and why can adding too many indexes slow down write-heavy workloads?',
    hints: [
      'Think about balanced logarithmic search vs maintaining index structures on INSERT/UPDATE.',
      'Consider both read speedup and write amplification.',
    ],
    modelAnswer:
      'A B-Tree index stores sorted key pointers in a balanced multi-way tree so lookups, range scans, and ORDER BY queries execute in O(log N) instead of full table scans. However, every INSERT, UPDATE on indexed columns, or DELETE must update both the table heap and every affected B-Tree index, increasing disk I/O, lock contention, and storage footprint.',
    keyPoints: [
      'Explain O(log N) lookup and range-scan benefits.',
      'Identify write amplification on INSERT/UPDATE/DELETE.',
      'Mention indexing columns used frequently in WHERE/JOIN clauses.',
    ],
  },
  {
    id: 'q-hr-1',
    role: 'Software Engineer',
    difficulty: 'Fresher',
    roundType: 'HR Behavioral',
    topic: 'Project Ownership (STAR)',
    prompt: 'Tell me about a time your academic or hackathon project hit a major technical blocker close to the deadline. How did you resolve it?',
    hints: [
      'Structure clearly with Situation, Task, Action, and Result.',
      'Focus on your specific debugging decision and collaboration.',
    ],
    modelAnswer:
      'Situation: Two days before our MCA project demo, our campus portal API timed out under concurrent student logins. Task: I needed to isolate the bottleneck and stabilize response times under 300ms. Action: I profiled our PostgreSQL queries, noticed an unindexed join on the eligibility table, added a composite index, and introduced lightweight in-memory caching for static drive rules. Result: Average latency dropped from 2.4s to 110ms, and 240 students completed registration without a single timeout.',
    keyPoints: [
      'Follow STAR (Situation, Task, Action, Result) cleanly.',
      'Highlight personal ownership rather than vague team generalities.',
      'End with a concrete, measurable outcome.',
    ],
  },
  {
    id: 'q-hr-2',
    role: 'Python Developer',
    difficulty: 'Fresher',
    roundType: 'HR Behavioral',
    topic: 'Learning & Adaptability',
    prompt: 'As a fresher entering your first full-time engineering team, how do you approach learning an unfamiliar codebase or tech stack quickly?',
    hints: [
      'Describe a repeatable workflow: architecture docs, running locally, small PRs, asking targeted questions.',
      'Show humility combined with self-sufficiency.',
    ],
    modelAnswer:
      'I start by setting up the project locally, reading architecture notes and tests to understand core data flows, and tracing one end-to-end request from UI to database. Next, I pick up a small bug or documentation task to learn the team’s Git workflow and coding conventions. When I get blocked after 20–30 minutes of investigation, I ask concise, well-researched questions showing what I have already verified.',
    keyPoints: [
      'Show a structured onboarding workflow.',
      'Balance independent debugging with timely communication.',
      'Connect to reading existing tests as living documentation.',
    ],
  },
];

export const STARTER_MOCK_HISTORY: MockInterviewRecord[] = [
  {
    id: 'mock-seed-1',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    role: 'Software Engineer',
    difficulty: 'Fresher',
    roundType: 'Technical',
    durationSeconds: 420,
    overallScore: 74,
    technicalAccuracy: 76,
    clarityStructure: 72,
    completeness: 74,
    weakTopics: ['Database Indexing', 'Time Complexity Trade-offs'],
    summaryFeedback:
      'Solid grasp of core data structures and REST fundamentals. Practice articulating Big-O space trade-offs upfront before diving into code details.',
    perQuestionFeedback: [
      {
        question: 'How does a HashMap handle key collisions internally?',
        topic: 'Data Structures',
        score: 79,
        feedback: 'Correctly explained separate chaining and hash bucket indexing.',
        clarityTip: 'Mention Java 8+ treeification threshold (balanced tree conversion) for completeness.',
        modelAnswer:
          'HashMaps compute the key hash, map it to a bucket index, and resolve collisions via linked lists (or balanced red-black trees when bucket size exceeds the treeify threshold).',
      },
      {
        question: 'Explain clustered vs non-clustered database indexes.',
        topic: 'Database Indexing',
        score: 69,
        feedback: 'Identified faster lookups but confused physical row ordering.',
        clarityTip: 'State clearly that a table can have only one clustered index because it dictates physical storage order.',
        modelAnswer:
          'A clustered index determines the physical order of data rows in a table (one per table), while a non-clustered index maintains a separate B-Tree structure pointing back to row locators.',
      },
    ],
  },
  {
    id: 'mock-seed-2',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    role: 'Software Engineer',
    difficulty: 'Fresher',
    roundType: 'HR Behavioral',
    durationSeconds: 340,
    overallScore: 84,
    technicalAccuracy: 82,
    clarityStructure: 88,
    completeness: 82,
    weakTopics: ['Conflict Resolution Examples'],
    summaryFeedback:
      'Clear STAR structure and strong ownership in project stories. Keep answers concise around 90 seconds and highlight measurable results.',
    perQuestionFeedback: [
      {
        question: 'Describe a disagreement with a teammate during a project and how you resolved it.',
        topic: 'Conflict Resolution Examples',
        score: 84,
        feedback: 'Constructive attitude and focus on objective trade-offs.',
        clarityTip: 'Quantify the impact of the chosen architecture in the Result sentence.',
        modelAnswer:
          'Frame the disagreement around shared goals, benchmark both options objectively, and explain the measurable outcome after aligning with your teammate.',
      },
    ],
  },
];

export const STARTER_STUDY_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    day: 'Monday',
    title: 'Revise Arrays, Hashing & Two-Pointer Patterns',
    topic: 'Data Structures & Complexity',
    category: 'Technical',
    durationMinutes: 90,
    priority: 'High',
    completed: true,
  },
  {
    id: 'task-2',
    day: 'Tuesday',
    title: 'Practice B-Tree Indexing & SQL Joins',
    topic: 'Database Indexing',
    category: 'Technical',
    durationMinutes: 60,
    priority: 'High',
    completed: true,
  },
  {
    id: 'task-3',
    day: 'Wednesday',
    title: 'Solve 5 Role-Based Python & OOP Prompts',
    topic: 'Memory & OOP',
    category: 'Practice',
    durationMinutes: 60,
    priority: 'Medium',
    completed: false,
  },
  {
    id: 'task-4',
    day: 'Thursday',
    title: 'Draft 3 STAR Stories from MCA Capstone Project',
    topic: 'Conflict Resolution Examples',
    category: 'HR',
    durationMinutes: 45,
    priority: 'Medium',
    completed: false,
  },
  {
    id: 'task-5',
    day: 'Friday',
    title: 'Complete Timed 3-Question Technical Mock Round',
    topic: 'Mock Interview',
    category: 'Mock',
    durationMinutes: 60,
    priority: 'High',
    completed: false,
  },
  {
    id: 'task-6',
    day: 'Saturday',
    title: 'Update Resume Project Bullets with Latency Metrics',
    topic: 'Resume Polish',
    category: 'Practice',
    durationMinutes: 45,
    priority: 'Low',
    completed: false,
  },
  {
    id: 'task-7',
    day: 'Sunday',
    title: 'Review Weak Topics & Weekly Score Report',
    topic: 'Weekly Review',
    category: 'Technical',
    durationMinutes: 60,
    priority: 'Medium',
    completed: false,
  },
];
