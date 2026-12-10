export const PYTHON_BOOK = {
  id: 'python',
  volume: 'Volume II',
  title: 'Python Programming',
  shortTitle: 'Python',
  subtitle: 'Fundamentals · Data Structures · OOP · Projects',
  levelRange: 'Beginner to Advanced',
  language: 'python',
  coverImage: '/src/assets/images/book_cover_python_1796894718281.jpg',
  accentGradient: 'from-[#1B4332] via-[#132A20] to-[#0B1410]',
  description:
    'Learn Python 3 from absolute beginner to builder: installation, variables, control flow, loops, lists, tuples, dictionaries, sets, functions, modules, file & exception handling, OOP, and practical projects.',
  estimatedHours: 42,
  chapters: [
    {
      id: 'py-ch1',
      number: '01',
      title: 'Getting Started & Python Core Foundations',
      level: 'Beginner',
      summary: 'Intro to Python, setup, variables, built-in types, console I/O, and operators.',
      lessons: [
        {
          id: 'py-1-1',
          title: '1. Introduction to Python',
          durationMinutes: 15,
          level: 'Beginner',
          topicTag: 'Python Basics',
          summary: 'Understand why Python is ideal for beginners, automation, web backends, cybersecurity, and AI.',
          body: `Python prioritizes human readability, clean indentation, and rapid problem solving. Instead of curly braces and semicolons, Python structures blocks with consistent indentation (4 spaces per level).\n\nBecause Python ships with a huge standard library ("batteries included"), the same language excels at scripting, data analysis, web APIs, and defensive security automation.`,
          codeExample: `print("Hello from Python on THE FUTURE!")
print("Clean syntax, readable blocks, rapid results.")`,
          practicalExamples: [
            {
              title: 'First Python Statements',
              code: `print("Hello from Python on THE FUTURE!")
print("2 + 3 * 4 =", 2 + 3 * 4)`,
            },
          ],
          takeaways: [
            'Python uses indentation (4 spaces) rather than curly braces to group code blocks.',
            'print() outputs values to the console cleanly.',
          ],
          starterCode: `# TODO: Print a welcome banner for your Python journey
print("Hello Python")`,
          assignment: {
            title: 'Python Welcome Banner',
            prompt: 'Write a 3-line Python script printing your name, your chosen goal, and the product 7 * 12.',
          },
        },
        {
          id: 'py-1-2',
          title: '2. Installing Python',
          durationMinutes: 15,
          level: 'Beginner',
          topicTag: 'Python Environment',
          summary: 'Verify Python 3 versions, virtual environments (venv), and running .py scripts.',
          body: `Modern projects always use **Python 3** (3.10+). On your computer, install Python from python.org, check \`python3 --version\`, and isolate project packages using a virtual environment (\`python3 -m venv .venv\`).\n\nIn THE FUTURE Code Lab, Python 3 runs securely inside an isolated server sandbox so you can test scripts immediately without setup friction.`,
          codeExample: `import sys
print("Python major version:", sys.version_info.major)
print("Platform:", sys.platform)`,
          practicalExamples: [
            {
              title: 'Inspecting Runtime Environment',
              code: `import sys
print("Python major:", sys.version_info.major)
print("Executable check passed")`,
            },
          ],
          takeaways: [
            'Always target Python 3 and inspect sys.version_info when checking compatibility.',
            'Use python3 -m venv to keep project dependencies isolated.',
          ],
          starterCode: `import sys
# TODO: Print Python major.minor version neatly using an f-string`,
          assignment: {
            title: 'Environment Inspector',
            prompt: 'Import sys and print the formatted Python version (major.minor) and a confirmation message.',
          },
        },
        {
          id: 'py-1-3',
          title: '3. Variables',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'Python Variables',
          summary: 'Bind meaningful snake_case names to values and understand dynamic references.',
          body: `In Python, creating a variable binds a descriptive name (always \`snake_case\`, like \`lessons_done = 0\`) to an object in memory using \`=\`.\n\nNames cannot start with digits or match reserved keywords (\`if\`, \`for\`, \`class\`). Rebinding a variable simply points the name to a new value.`,
          codeExample: `student_name = "Tariq"
lessons_done = 3
xp_earned = lessons_done * 50
print(f"{student_name}: {lessons_done} lessons -> {xp_earned} XP")`,
          practicalExamples: [
            {
              title: 'f-Strings & Variable Rebinding',
              code: `points = 0
points += 50
points += 90
print(f"Total XP: {points}")`,
            },
          ],
          takeaways: [
            'Use clear snake_case names for Python variables.',
            'f-strings (f"Value: {x}") interpolate variables cleanly inside strings.',
          ],
          starterCode: `course = "Python"
# TODO: Create variables for completed (int) and hours (float) and print an f-string`,
          assignment: {
            title: 'Variable Tracker Script',
            prompt: 'Create variables for student_name, lessons_completed, and xp_per_lesson, compute total XP, and print an f-string summary.',
          },
        },
        {
          id: 'py-1-4',
          title: '4. Data Types',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'Python Data Types',
          summary: 'Inspect int, float, str, bool, and NoneType using type() and safe type conversions.',
          body: `Every value in Python has a concrete type: \`int\` (arbitrary-precision integers), \`float\` (decimals), \`str\` (immutable Unicode text), \`bool\` (\`True\`/\`False\`), and \`None\` (representing absence of a value).\n\nConvert explicitly with \`int()\`, \`float()\`, and \`str()\`—and check \`isinstance(x, int)\` rather than comparing type names loosely.`,
          codeExample: `items = [42, 3.14, "Python", True, None]
for item in items:
    print(f"{repr(item):10} -> {type(item).__name__}")`,
          practicalExamples: [
            {
              title: 'Type Conversion & Inspection',
              code: `raw_score = "88"
score = int(raw_score)
print("Next score:", score + 12, "is int?", isinstance(score, int))`,
            },
          ],
          takeaways: [
            'Python ints never overflow—they grow arbitrarily large.',
            'Use type(val).__name__ or isinstance(val, cls) to inspect runtime types.',
          ],
          starterCode: `text_num = "25"
# TODO: Convert text_num to int and float, multiply by 2, and print types`,
          assignment: {
            title: 'Type Inspector & Converter',
            prompt: 'Convert string values "15" and "4.5" to numeric types, add them, and print both the sum and its type name.',
          },
        },
        {
          id: 'py-1-5',
          title: '5. Input and Output',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'Python I/O',
          summary: 'Use print() formatting, input() parsing, and clean number formatting.',
          body: `\`print(..., sep=" | ", end="\\n")\` formats console output cleanly. \`input(prompt)\` always returns a \`str\`, so remember to trim whitespace (\`.strip()\`) and convert numeric input with \`int()\` or \`float()\`.\n\nFormat decimals cleanly using \`f"{value:.2f}"\`.`,
          codeExample: `name = "Amina".strip()
ratio = 7 / 3
print("Student", name, sep=": ")
print(f"Formatted ratio: {ratio:.2f}")`,
          practicalExamples: [
            {
              title: 'Aligned Output & Precision Formatting',
              code: `for label, val in [("Quiz 1", 92.5), ("Quiz 2", 87.333)]:
    print(f"{label:<8} -> {val:5.1f}%")`,
            },
          ],
          takeaways: [
            'input() always returns a string; convert with int() or float() for math.',
            'Use f"{val:.2f}" for fixed decimal display.',
          ],
          starterCode: `score_sum = 265
count = 3
# TODO: Print exact percentage rounded to 2 decimals with a % sign`,
          assignment: {
            title: 'Grade Report Formatter',
            prompt: 'Given three numeric quiz scores, compute the average and print a neat aligned summary rounded to 2 decimal places.',
          },
        },
        {
          id: 'py-1-6',
          title: '6. Operators',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'Python Operators',
          summary: 'Use /, // (floor division), %, ** (power), comparison chaining, and logical and/or/not.',
          body: `Python separates true float division \`/\` (\`7 / 2 == 3.5\`) from floor integer division \`//\` (\`7 // 2 == 3\`), and uses \`**\` for exponentiation (\`2 ** 5 == 32\`).\n\nPython even allows clean mathematical comparison chaining like \`0 <= score <= 100\` alongside readable logical keywords \`and\`, \`or\`, and \`not\`.`,
          codeExample: `print("Float / :", 7 / 2)
print("Floor //:", 7 // 2)
print("Modulo %:", 7 % 2)
print("Power **:", 2 ** 8)
score = 85
print("Valid score?", 0 <= score <= 100)`,
          practicalExamples: [
            {
              title: 'Chained Bounds & Modulo Checks',
              code: `n = 18
print("Even & between 10..20:", (n % 2 == 0) and (10 <= n <= 20))`,
            },
          ],
          takeaways: [
            'Use // when you explicitly need whole-number integer division.',
            'Use and / or / not instead of && / || / ! in Python.',
          ],
          starterCode: `total_minutes = 145
# TODO: Compute hours and remaining minutes using // and %`,
          assignment: {
            title: 'Duration Split Calculator',
            prompt: 'Split 145 minutes into hours and remaining minutes using // and %, and verify 0 <= mins < 60 with chained comparison.',
          },
        },
      ],
      quiz: [
        {
          id: 'py-q1-1',
          type: 'mcq',
          topic: 'Python Operators',
          question: 'What is the output of `9 // 2` in Python 3?',
          options: ['4.5', '4', '5', '1'],
          correctIndex: 1,
          explanation: '// performs floor division, returning 4.',
        },
        {
          id: 'py-q1-2',
          type: 'true_false',
          topic: 'Python I/O',
          question: 'The built-in `input()` function always returns a `str` value.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Even if the user types digits, input() returns a string that must be cast with int() or float().',
        },
        {
          id: 'py-q1-3',
          type: 'short_answer',
          topic: 'Python Data Types',
          question: 'Which Python keyword represents the absence of a value (empty/null object)?',
          acceptableAnswers: ['None'],
          sampleAnswer: 'None',
          explanation: 'None is Python’s singleton value for representing absence of data.',
        },
      ],
    },
    {
      id: 'py-ch2',
      number: '02',
      title: 'Control Flow & Repetition',
      level: 'Beginner',
      summary: 'Master if/elif/else conditions, while loops, and for loops with range() and enumerate().',
      lessons: [
        {
          id: 'py-2-1',
          title: '7. Conditions',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'Python Conditions',
          summary: 'Build clear decision branches with if, elif, else, and truthy/falsy evaluation.',
          body: `Conditional branching in Python uses \`if\`, \`elif\`, and \`else\`. Empty containers (\`[]\`, \`""\`, \`{}\`) and \`0\` evaluate as falsy, so \`if items:\` cleanly checks non-empty data.\n\nKeep branches flat with early returns when possible so logic stays easy to follow.`,
          codeExample: `score = 84
if score >= 90:
    tier = "Distinction"
elif score >= 70:
    tier = "Pass"
else:
    tier = "Review Needed"
print(f"Score {score}: {tier}")`,
          practicalExamples: [
            {
              title: 'Truthy Non-Empty Check',
              code: `topics = ["loops", "lists"]
if topics:
    print("Next topic:", topics[0])`,
            },
          ],
          takeaways: [
            'Python uses elif (not else if) for chained conditions.',
            'Empty strings, lists, dicts, 0, and None evaluate as False in boolean contexts.',
          ],
          starterCode: `score = 73
# TODO: Print A (>=90), B (>=80), C (>=70), or Review (<70)`,
          assignment: {
            title: 'Conditional Access & Grading',
            prompt: 'Write a script validating that a score is within 0..100 and printing its letter grade using if/elif/else.',
          },
        },
        {
          id: 'py-2-2',
          title: '8. While Loops',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'While Loops',
          summary: 'Repeat conditionally with while, sentinel termination, break, and continue.',
          body: `A \`while\` loop runs as long as its condition stays true. Always guarantee progress toward stopping inside the loop body.\n\nUse \`while\` when iteration count is unknown in advance—for example, reducing a balance, reading input until "quit", or bisecting a search range.`,
          codeExample: `countdown = 3
while countdown > 0:
    print("T-minus", countdown)
    countdown -= 1
print("Launch!")`,
          practicalExamples: [
            {
              title: 'Doubling Until Threshold with Guard',
              code: `val = 1
steps = 0
while val < 100:
    val *= 2
    steps += 1
print(f"Reached {val} in {steps} steps")`,
            },
          ],
          takeaways: [
            'Always update loop state inside while loops to avoid infinite execution.',
            'Use break to exit immediately when a target is met.',
          ],
          starterCode: `n = 12345
# TODO: Use a while loop (n //= 10) to count how many digits n has`,
          assignment: {
            title: 'Digit Counter with While',
            prompt: 'Write a while loop that counts the sum and count of digits in integer 9482 without converting to string.',
          },
        },
        {
          id: 'py-2-3',
          title: '9. For Loops',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'For Loops',
          summary: 'Iterate cleanly over sequences, range(start, stop, step), and enumerate().',
          body: `In Python, \`for\` loops iterate directly over items of any iterable (lists, strings, dictionaries, files). When you need numeric indices, use \`range(start, stop)\` or \`enumerate(items, start=1)\` instead of manual index counters.\n\nRemember \`range(0, 5)\` yields \`0, 1, 2, 3, 4\` (stop is exclusive).`,
          codeExample: `courses = ["C++", "Python", "C", "Cybersecurity"]
for idx, name in enumerate(courses, start=1):
    print(f"{idx}. {name}")`,
          practicalExamples: [
            {
              title: 'Enumerate & Range Step',
              code: `total = 0
for n in range(2, 21, 2):
    total += n
print("Sum of evens 2..20:", total)`,
            },
          ],
          takeaways: [
            'Prefer iterating directly (`for x in items`) or `enumerate(items)` over `range(len(items))`.',
            'range(a, b) includes a and excludes b.',
          ],
          starterCode: `# TODO: Sum all multiples of 3 or 5 below 30 using a for loop`,
          assignment: {
            title: 'Multiples & Enumerated Table',
            prompt: 'Compute the sum of multiples of 3 between 1 and 50 using range(), and print enumerated square values for 1..5.',
          },
        },
      ],
      quiz: [
        {
          id: 'py-q2-1',
          type: 'mcq',
          topic: 'For Loops',
          question: 'Which values does `list(range(1, 5))` produce?',
          options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]', '[1, 3, 5]'],
          correctIndex: 1,
          explanation: 'range(start, stop) includes start (1) and stops before stop (5).',
        },
        {
          id: 'py-q2-2',
          type: 'true_false',
          topic: 'For Loops',
          question: '`enumerate(items)` yields `(index, value)` pairs directly without manual counters.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! enumerate() pairs each item with its index cleanly.',
        },
        {
          id: 'py-q2-3',
          type: 'short_answer',
          topic: 'Python Conditions',
          question: 'Which Python keyword replaces "else if" in multi-branch conditionals?',
          acceptableAnswers: ['elif'],
          sampleAnswer: 'elif',
          explanation: 'Python shortens else if to elif.',
        },
      ],
    },
    {
      id: 'py-ch3',
      number: '03',
      title: 'Core Data Structures: Lists, Tuples, Dicts & Sets',
      level: 'Beginner-Intermediate',
      summary: 'Master all four built-in Python collections plus comprehensions and slicing.',
      lessons: [
        {
          id: 'py-3-1',
          title: '10. Lists',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'Python Lists',
          summary: 'Store ordered mutable sequences, slice with [start:stop], and build with list comprehensions.',
          body: `Lists (\`[...]\`) are ordered, mutable sequences supporting \`.append()\`, \`.pop()\`, \`.sort()\`, slicing (\`nums[1:4]\`), and negative indexing (\`nums[-1]\` for the last element).\n\nList comprehensions (\`[x * x for x in nums if x > 0]\`) transform and filter lists in one readable expression.`,
          codeExample: `scores = [72, 95, 64, 88, 91]
passing = [s for s in scores if s >= 70]
passing.sort(reverse=True)
print("Passing sorted:", passing, "| Top:", passing[0])`,
          practicalExamples: [
            {
              title: 'Slicing & List Comprehension',
              code: `nums = [10, 20, 30, 40, 50]
print("Middle 3:", nums[1:4], "| Reversed:", nums[::-1])`,
            },
          ],
          takeaways: [
            'Lists are mutable and preserve insertion order.',
            'Use list comprehensions for concise filter + map transformations.',
          ],
          starterCode: `scores = [45, 82, 91, 68, 77]
# TODO: Build passing list (>=70), sort ascending, and print average`,
          assignment: {
            title: 'List Filter & Statistics',
            prompt: 'Filter out negative numbers from [-3, 12, -1, 8, 25, 4] using a list comprehension, sort them, and print min, max, and sum.',
          },
        },
        {
          id: 'py-3-2',
          title: '11. Tuples',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'Python Tuples',
          summary: 'Use immutable tuples for fixed records, multi-value returns, and safe unpacking.',
          body: `Tuples (\`(a, b)\`) look like lists but are **immutable**—once created, items cannot be added, removed, or replaced. That immutability communicates fixed-structure records (like coordinates or \`(min_val, max_val)\`) and allows tuples to serve as dictionary keys or set elements.\n\nTuple unpacking (\`lo, hi = bounds()\`) makes returning multiple values effortless.`,
          codeExample: `def min_max(nums):
    return (min(nums), max(nums))

low, high = min_max([14, 3, 29, 8])
print(f"Range: {low} .. {high}")`,
          practicalExamples: [
            {
              title: 'Tuple Unpacking & Sorting Records',
              code: `students = [("Nadia", 95), ("Omar", 88), ("Lina", 99)]
for name, score in sorted(students, key=lambda pair: pair[1], reverse=True):
    print(f"{name}: {score}")`,
            },
          ],
          takeaways: [
            'Tuples are immutable sequences; a 1-element tuple needs a trailing comma like (42,).',
            'Use tuple unpacking to assign multiple return values clearly.',
          ],
          starterCode: `coords = [(1, 5), (4, 2), (2, 9)]
# TODO: Unpack each (x, y) pair and print the distance squared x*x + y*y`,
          assignment: {
            title: 'Student Score Tuple Sorter',
            prompt: 'Create a list of (name, score) tuples and sort them descending by score using sorted(..., key=...).',
          },
        },
        {
          id: 'py-3-3',
          title: '12. Dictionaries',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'Python Dictionaries',
          summary: 'Map keys to values in O(1), safely read with .get(), and aggregate frequencies.',
          body: `Dictionaries (\`{"key": value}\`) provide average O(1) key lookup. Prefer \`.get(key, default)\` when reading optional keys so missing keys never crash with \`KeyError\`.\n\nIterate over keys and values cleanly with \`for k, v in data.items():\`.`,
          codeExample: `votes = ["python", "cpp", "python", "c", "python", "cpp"]
tally = {}
for lang in votes:
    tally[lang] = tally.get(lang, 0) + 1
print("Vote counts:", tally)`,
          practicalExamples: [
            {
              title: 'Word Frequency Dict with .get()',
              code: `words = "learn today build tomorrow learn today".split()
freq = {}
for w in words:
    freq[w] = freq.get(w, 0) + 1
for word, count in sorted(freq.items()):
    print(f"{word}: {count}")`,
            },
          ],
          takeaways: [
            'Use dict.get(key, default) instead of direct indexing when keys may be absent.',
            'Dictionaries preserve insertion order in Python 3.7+.',
          ],
          starterCode: `text = "cpp python c cpp python cpp"
# TODO: Count occurrences of each token using a dict`,
          assignment: {
            title: 'Dictionary Gradebook',
            prompt: 'Build a dictionary mapping 4 student names to lists of scores, then print each student and their average.',
          },
        },
        {
          id: 'py-3-4',
          title: '13. Sets',
          durationMinutes: 20,
          level: 'Intermediate',
          topicTag: 'Python Sets',
          summary: 'Deduplicate collections in O(1) and compute intersections, unions, and differences.',
          body: `Sets (\`{"a", "b"}\` or \`set()\`) store **unique, unordered** hashable items and answer membership checks (\`item in seen\`) in O(1) time rather than scanning an entire list.\n\nSet algebra makes comparing groups concise: \`a & b\` (intersection), \`a | b\` (union), and \`a - b\` (difference). Note that empty sets must be written \`set()\` since \`{}\` creates an empty dict!`,
          codeExample: `cpp_students = {"Sara", "Omar", "Zaid"}
py_students = {"Omar", "Maya", "Zaid"}
print("Both tracks:", sorted(cpp_students & py_students))
print("Only C++:", sorted(cpp_students - py_students))`,
          practicalExamples: [
            {
              title: 'Fast Deduplication & Set Difference',
              code: `tags = ["sec", "net", "sec", "crypto", "net"]
unique_tags = sorted(set(tags))
print("Unique tags:", unique_tags)`,
            },
          ],
          takeaways: [
            'Use set() to create an empty set ({} creates an empty dict).',
            'Membership lookup `x in my_set` is O(1) on average.',
          ],
          starterCode: `required = {"variables", "loops", "functions", "pointers"}
completed = {"variables", "loops"}
# TODO: Print remaining topics using set difference`,
          assignment: {
            title: 'Curriculum Gap Set Comparator',
            prompt: 'Given sets of required topics and completed topics, compute and print missing topics (-), shared topics (&), and all combined topics (|).',
          },
        },
      ],
      quiz: [
        {
          id: 'py-q3-1',
          type: 'mcq',
          topic: 'Python Sets',
          question: 'How do you create an empty set in Python?',
          options: ['{}', '[]', 'set()', 'empty()'],
          correctIndex: 2,
          explanation: '{} creates an empty dictionary; set() creates an empty set.',
        },
        {
          id: 'py-q3-2',
          type: 'true_false',
          topic: 'Python Tuples',
          question: 'Tuples in Python can be modified in-place using `.append()`.',
          options: ['True', 'False'],
          correctIndex: 1,
          explanation: 'False! Tuples are immutable and have no .append() method.',
        },
        {
          id: 'py-q3-3',
          type: 'short_answer',
          topic: 'Python Dictionaries',
          question: 'Which dictionary method returns a default fallback value instead of raising KeyError when a key is missing?',
          acceptableAnswers: ['get', '.get()', 'get()'],
          sampleAnswer: 'get()',
          explanation: 'd.get(key, default) safely returns default if key is absent.',
        },
      ],
    },
    {
      id: 'py-ch4',
      number: '04',
      title: 'Functions, Modules, Files & Exceptions',
      level: 'Intermediate',
      summary: 'Modular Python code with functions, standard-library modules, context-managed files, and try/except.',
      lessons: [
        {
          id: 'py-4-1',
          title: '14. Functions',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'Python Functions',
          summary: 'Define functions with def, default arguments (never mutable!), *args, **kwargs, and docstrings.',
          body: `Functions organize Python logic behind \`def name(params):\`. Always include clear docstrings and type hints, and **never** use mutable defaults like \`def f(items=[]):\`—default lists get shared across every call! Instead, use \`items=None\` and create a new list inside the function.`,
          codeExample: `def add_tag(tag, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(tag)
    return bucket

print(add_tag("intro"))
print(add_tag("oop"))`,
          practicalExamples: [
            {
              title: 'Safe Default Argument Pattern',
              code: `def greet(name, role="Student"):
    return f"Welcome, {name} ({role})"

print(greet("Nora"))
print(greet("Ali", role="Security Lead"))`,
            },
          ],
          takeaways: [
            'Never use [] or {} as default parameter values; default to None.',
            'Keep functions small, pure where possible, and well documented.',
          ],
          starterCode: `def summarize_scores(scores, bonus=0):
    # TODO: Return (count, average) with bonus applied and capped at 100
    pass

print(summarize_scores([80, 92, 74], bonus=5))`,
          assignment: {
            title: 'Pure Score Summarizer Function',
            prompt: 'Write summarize_scores(scores, pass_mark=70) returning count, average, and number of passing scores safely even on empty lists.',
          },
        },
        {
          id: 'py-4-2',
          title: '15. Modules',
          durationMinutes: 20,
          level: 'Intermediate',
          topicTag: 'Python Modules',
          summary: 'Import standard-library modules (math, random, datetime, json, collections) cleanly.',
          body: `Every \`.py\` file is a module. Import only what you need using \`import math\` or \`from collections import Counter\`, and guard top-level test code inside \`if __name__ == "__main__":\` so importing your module elsewhere never runs side effects automatically.`,
          codeExample: `import math
from collections import Counter

counts = Counter(["py", "cpp", "py", "sec"])
print("Most common:", counts.most_common(1))
print("Sqrt(144):", math.isqrt(144))`,
          practicalExamples: [
            {
              title: 'Standard Library Power Modules',
              code: `import json
from datetime import date

payload = {"course": "Python", "date": date.today().isoformat(), "lessons": 20}
print(json.dumps(payload, indent=2))`,
            },
          ],
          takeaways: [
            'collections.Counter, math, json, datetime, and pathlib solve common tasks concisely.',
            'Guard entry points with if __name__ == "__main__":.',
          ],
          starterCode: `from collections import Counter
# TODO: Count character frequencies in "the future" ignoring spaces`,
          assignment: {
            title: 'JSON & Counter Report Generator',
            prompt: 'Use collections.Counter and json.dumps to compute word counts on a sentence and serialize the sorted result as pretty JSON.',
          },
        },
        {
          id: 'py-4-3',
          title: '16. File Handling',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'File Handling',
          summary: 'Read and write UTF-8 files safely using `with open(...)` context managers.',
          body: `Always open files inside a \`with open(path, mode, encoding="utf-8") as f:\` block. Context managers close file descriptors automatically even if an error occurs mid-read.\n\nUse \`"r"\` for reading, \`"w"\` for overwriting, \`"a"\` for appending, and \`pathlib.Path\` for clean cross-platform paths.`,
          codeExample: `import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    note_file = Path(tmp) / "study_notes.txt"
    note_file.write_text("Lesson 16: Always use context managers.\\n", encoding="utf-8")
    with open(note_file, "r", encoding="utf-8") as f:
        print("Read back:", f.read().strip())`,
          practicalExamples: [
            {
              title: 'Safe Temp File Read/Write with pathlib',
              code: `import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    p = Path(tmp) / "log.txt"
    with open(p, "w", encoding="utf-8") as f:
        f.write("OK: 200\\nWARN: 404\\n")
    for line in p.read_text(encoding="utf-8").splitlines():
        print("Line ->", line)`,
            },
          ],
          takeaways: [
            'Always wrap open() inside a with statement so files close deterministically.',
            'Specify encoding="utf-8" explicitly for consistent cross-OS behavior.',
          ],
          starterCode: `import io
# Simulating a file stream with io.StringIO or tempfile
buf = io.StringIO("alpha\\nbeta\\ngamma\\n")
# TODO: Read non-empty lines, uppercase them, and print count`,
          assignment: {
            title: 'Line-by-Line File Log Filter',
            prompt: 'Write lines to a temporary file inside a `with` block, read them back line by line, and count lines containing "ERROR".',
          },
        },
        {
          id: 'py-4-4',
          title: '17. Exception Handling',
          durationMinutes: 22,
          level: 'Intermediate',
          topicTag: 'Exception Handling',
          summary: 'Catch specific exceptions (ValueError, ZeroDivisionError) cleanly with try/except/else/finally.',
          body: `Exceptions signal runtime errors explicitly rather than silently corrupting data. Catch **specific** exceptions (\`except ValueError:\`), never bare \`except:\` which hides bugs like typos or keyboard interrupts.\n\nUse \`else\` for code that runs only when \`try\` succeeded, and \`finally\` for guaranteed cleanup.`,
          codeExample: `def safe_divide(a, b):
    try:
        num = float(a)
        den = float(b)
        result = num / den
    except ValueError as err:
        return f"Invalid number: {err}"
    except ZeroDivisionError:
        return "Cannot divide by zero"
    else:
        return round(result, 2)

print(safe_divide("10", "2"), "|", safe_divide("10", "0"), "|", safe_divide("abc", "2"))`,
          practicalExamples: [
            {
              title: 'Specific Exception Guards',
              code: `def parse_int(text):
    try:
        return int(text)
    except ValueError:
        return None

print(parse_int("42"), parse_int("oops"))`,
            },
          ],
          takeaways: [
            'Always catch specific exception types (ValueError, KeyError, OSError)—never bare except:.',
            'Raise ValueError with a helpful message when callers violate preconditions.',
          ],
          starterCode: `def parse_score(raw):
    # TODO: Convert raw to int; raise/return error if outside 0..100 or invalid string
    return 0

print(parse_score("85"), parse_score("bad"))`,
          assignment: {
            title: 'Safe Input Parser',
            prompt: 'Write parse_positive_int(raw) catching ValueError and validating value > 0, testing valid, zero, negative, and non-numeric inputs.',
          },
        },
      ],
      quiz: [
        {
          id: 'py-q4-1',
          type: 'mcq',
          topic: 'Python Functions',
          question: 'Why should you avoid `def append_item(item, target=[]):` in Python?',
          options: [
            'Python forbids lists inside functions',
            'Default mutable lists are shared across all calls to the function',
            'It causes a syntax error',
            'It sorts the list automatically',
          ],
          correctIndex: 1,
          explanation: 'Default argument objects are evaluated once when def runs, so a default [] mutates across calls.',
        },
        {
          id: 'py-q4-2',
          type: 'true_false',
          topic: 'File Handling',
          question: 'Opening a file with `with open(path, "r") as f:` guarantees the file closes even if an exception occurs inside the block.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Context managers trigger __exit__ automatically when leaving the block.',
        },
        {
          id: 'py-q4-3',
          type: 'short_answer',
          topic: 'Exception Handling',
          question: 'Which exception type is raised when calling `int("hello")`?',
          acceptableAnswers: ['ValueError'],
          sampleAnswer: 'ValueError',
          explanation: 'Invalid literal parsing for int() raises ValueError.',
        },
      ],
    },
    {
      id: 'py-ch5',
      number: '05',
      title: 'Object-Oriented, Advanced Python & Real Projects',
      level: 'Advanced',
      summary: 'Master Python OOP, classes, decorators, generators, type hints, and end-to-end projects.',
      lessons: [
        {
          id: 'py-5-1',
          title: '18. Object-Oriented Programming',
          durationMinutes: 26,
          level: 'Intermediate-Advanced',
          topicTag: 'Python OOP',
          summary: 'Build classes with __init__, properties, inheritance, super(), and dunder methods like __repr__.',
          body: `Python classes define blueprints with \`__init__(self, ...)\` to initialize instance attributes and \`@property\` decorators for validated attribute access.\n\nUse inheritance cleanly via \`super().__init__(...)\`, and implement \`__repr__\` so debugging prints readable object summaries.`,
          codeExample: `class Scholar:
    def __init__(self, name):
        self.name = name
        self._xp = 0

    def complete_lesson(self, pts=50):
        if pts > 0:
            self._xp += pts

    @property
    def xp(self):
        return self._xp

    def __repr__(self):
        return f"Scholar(name={self.name!r}, xp={self._xp})"

s = Scholar("Amira")
s.complete_lesson()
print(s)`,
          practicalExamples: [
            {
              title: 'Dataclasses & Inheritance',
              code: `from dataclasses import dataclass

@dataclass
class LessonCard:
    title: str
    minutes: int

card = LessonCard("OOP in Python", 26)
print(card)`,
            },
          ],
          takeaways: [
            'self explicitly references the current object instance.',
            '@property enables read-only or validated attributes without breaking attribute syntax.',
          ],
          starterCode: `class CourseTracker:
    def __init__(self, title, total_lessons):
        self.title = title
        self.total_lessons = total_lessons
        self.done = 0
    # TODO: Add mark_done() bounded by total_lessons and progress_pct()

ct = CourseTracker("Python", 20)`,
          assignment: {
            title: 'CourseTracker Class',
            prompt: 'Implement CourseTracker with bounded mark_done(), progress_pct(), and __repr__, and verify progress from 0% upward.',
          },
        },
        {
          id: 'py-5-2',
          title: '19. Advanced Python',
          durationMinutes: 28,
          level: 'Advanced',
          topicTag: 'Advanced Python',
          summary: 'Master generators (yield), decorators (@wrapper), functools.lru_cache, and clean type hints.',
          body: `Advanced Python scales cleanly without memory bloat: **Generators** (\`yield\`) produce lazy streams one element at a time instead of materializing million-item lists in RAM. **Decorators** wrap functions cleanly to add logging, timing, or caching (\`@lru_cache\`).\n\nCombine them with type hints (\`def solve(nums: list[int]) -> int:\`) so editors and static checkers catch bugs early.`,
          codeExample: `from functools import lru_cache

def even_squares(limit: int):
    for n in range(0, limit, 2):
        yield n * n

@lru_cache(maxsize=None)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print("Squares:", list(even_squares(10)))
print("fib(30):", fib(30))`,
          practicalExamples: [
            {
              title: 'Custom Timing Decorator & Generator',
              code: `def trace(fn):
    def wrapper(*args, **kwargs):
        print(f"Calling {fn.__name__}...")
        return fn(*args, **kwargs)
    return wrapper

@trace
def compute_sum(n):
    return sum(i for i in range(1, n + 1))

print("Result:", compute_sum(10))`,
            },
          ],
          takeaways: [
            'Generators use yield to process large streams in O(1) memory.',
            '@lru_cache turns overlapping recursion into linear-time memoization.',
          ],
          starterCode: `def fib_gen(count):
    # TODO: Yield the first count Fibonacci numbers lazily
    pass

print(list(fib_gen(8)))`,
          assignment: {
            title: 'Lazy Generator + Decorator Pipeline',
            prompt: 'Write a generator fib_gen(n) yielding Fibonacci numbers and a decorator logging when the function starts.',
          },
        },
        {
          id: 'py-5-3',
          title: '20. Practical Projects',
          durationMinutes: 30,
          level: 'Advanced',
          topicTag: 'Python Projects',
          summary: 'Combine collections, OOP, JSON, and error handling to build a full Grade & Log Analytics Engine.',
          body: `Real Python projects bring every skill together: structured input parsing, modular functions, clean classes, defensive \`try/except\` handling, and deterministic verification.\n\nBelow is a complete miniature **Student Assessment & Security Log Analyzer** combining dataclasses, dictionaries, sorting, and formatted reporting—ready to expand inside Code Lab or Projects Hub.`,
          codeExample: `import json

records = [
    {"student": "Nora", "score": 92, "topic": "OOP"},
    {"student": "Ali", "score": 64, "topic": "Loops"},
    {"student": "Sara", "score": 85, "topic": "OOP"},
]

passed = [r["student"] for r in records if r["score"] >= 70]
avg = sum(r["score"] for r in records) / len(records)
summary = {"passed": passed, "average": round(avg, 1), "total": len(records)}
print(json.dumps(summary, indent=2))`,
          practicalExamples: [
            {
              title: 'End-to-End Analytics Summary',
              code: `records = [("Nora", 92), ("Ali", 64), ("Sara", 85)]
report = {
    "count": len(records),
    "avg": round(sum(s for _, s in records) / len(records), 1),
    "top": max(records, key=lambda x: x[1])[0],
}
print(report)`,
            },
          ],
          takeaways: [
            'Separate parsing, business rules, and output formatting into distinct functions.',
            'Test edge cases (empty inputs, ties, invalid fields) before shipping.',
          ],
          starterCode: `logs = ["INFO login ok", "ERROR auth failed", "ERROR timeout", "INFO logout"]
# TODO: Count INFO vs ERROR lines and print a clean summary dict`,
          assignment: {
            title: 'Capstone: CLI Grade & Event Summarizer',
            prompt: 'Build a complete Python script processing structured student/log events into totals, pass rates, and top performers, outputting formatted JSON.',
          },
        },
      ],
      quiz: [
        {
          id: 'py-q5-1',
          type: 'mcq',
          topic: 'Advanced Python',
          question: 'What keyword turns a Python function into a lazy memory-efficient generator?',
          options: ['return', 'yield', 'async', 'lambda'],
          correctIndex: 1,
          explanation: 'yield suspends function state and produces values one at a time on demand.',
        },
        {
          id: 'py-q5-2',
          type: 'true_false',
          topic: 'Python OOP',
          question: 'In Python class methods, `self` explicitly refers to the current instance object.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Python passes the instance automatically as the first argument `self`.',
        },
        {
          id: 'py-q5-3',
          type: 'short_answer',
          topic: 'Advanced Python',
          question: 'Which standard library decorator in `functools` automatically memoizes pure function calls?',
          acceptableAnswers: ['lru_cache', '@lru_cache', 'functools.lru_cache', 'cache'],
          sampleAnswer: 'lru_cache',
          explanation: '@functools.lru_cache caches previous call results by arguments.',
        },
      ],
    },
  ],
  finalExam: {
    title: 'Python Programming Academy — Final Examination',
    durationMinutes: 25,
    passPercentage: 70,
    questions: [
      {
        id: 'py-f-1',
        type: 'mcq',
        topic: 'Python Sets',
        question: 'Which expression initializes an empty `set` in Python?',
        options: ['{}', '[]', 'set()', '()'],
        correctIndex: 2,
        explanation: 'set() builds an empty set whereas {} builds an empty dict.',
      },
      {
        id: 'py-f-2',
        type: 'true_false',
        topic: 'File Handling',
        question: 'A `with open(...) as f:` block automatically closes the file even if an error is raised inside.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True! Context managers guarantee deterministic file closure.',
      },
      {
        id: 'py-f-3',
        type: 'mcq',
        topic: 'Python Dictionaries',
        question: 'What does `counts.get("missing", 0)` return if `"missing"` is not in `counts`?',
        options: ['None', '0', 'Raises KeyError', '""'],
        correctIndex: 1,
        explanation: '.get(key, default) returns the default value 0 safely.',
      },
      {
        id: 'py-f-4',
        type: 'short_answer',
        topic: 'Advanced Python',
        question: 'Which keyword is used instead of `return` to emit values lazily from a generator?',
        acceptableAnswers: ['yield'],
        sampleAnswer: 'yield',
        explanation: 'yield produces one item per iteration without building the whole sequence in RAM.',
      },
      {
        id: 'py-f-5',
        type: 'mcq',
        topic: 'Exception Handling',
        question: 'Which exception handling block always executes regardless of whether an exception occurred?',
        options: ['except', 'else', 'finally', 'raise'],
        correctIndex: 2,
        explanation: 'finally executes unconditionally for guaranteed resource cleanup.',
      },
      {
        id: 'py-f-6',
        type: 'mcq',
        topic: 'Python Functions',
        question: 'What is the safest default argument for an optional list parameter in `def fn(items=...)`?',
        options: ['[]', '{}', 'None', 'set()'],
        correctIndex: 2,
        explanation: 'Use None and create a new list inside the function body.',
      },
    ],
    codingChallenge: {
      title: 'Practical Python Challenge: Topic Mastery Tally',
      language: 'python',
      topic: 'Python Dictionaries',
      prompt:
        'Given events = [("cpp", 80), ("python", 95), ("cpp", 90), ("c", 75)], compute total points per track and print each track sorted alphabetically as "c: 75\\ncpp: 170\\npython: 95".',
      starterCode: `events = [("cpp", 80), ("python", 95), ("cpp", 90), ("c", 75)]
totals = {}
# TODO: Sum scores by track and print sorted lines "<track>: <score>"
`,
      expectedOutputHint: 'c: 75\ncpp: 170\npython: 95',
      solutionOutline:
        'Loop through track, score in events, accumulate totals[track] = totals.get(track, 0) + score, then iterate over sorted(totals.items()).',
    },
  },
};
