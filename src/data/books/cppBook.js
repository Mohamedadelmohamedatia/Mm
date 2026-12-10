export const CPP_BOOK = {
  id: 'cpp',
  volume: 'Volume I',
  title: 'C++ Programming',
  shortTitle: 'C++',
  subtitle: 'Foundations · OOP · Templates · Problem Solving',
  levelRange: 'Beginner to Advanced',
  language: 'cpp',
  coverImage: '/src/assets/images/book_cover_cpp_1796894716979.jpg',
  accentGradient: 'from-[#1B4332] via-[#132A20] to-[#0B1410]',
  description:
    'Start from zero programming knowledge and master C++17: fundamentals, control flow, arrays, functions, pointers, references, OOP, RAII smart pointers, STL templates, and competitive problem solving.',
  estimatedHours: 45,
  chapters: [
    {
      id: 'cpp-ch1',
      number: '01',
      title: 'Programming Basics & Your First C++ Environment',
      level: 'Beginner',
      summary: 'How software works, why C++ matters, setting up a compiler, variables, types, and console I/O.',
      lessons: [
        {
          id: 'cpp-1-1',
          title: '1. Introduction to Programming',
          durationMinutes: 15,
          level: 'Beginner',
          topicTag: 'Programming Basics',
          summary: 'Understand algorithms, source code, compilation, and how computers execute instructions.',
          body: `Programming is the craft of breaking a real-world problem into exact, step-by-step instructions that a computer can follow deterministically. Every program takes input, stores and transforms data in memory using clear logic, and produces output.\n\nComputers only execute binary machine code directly. High-level languages like C++ let us write readable statements (like print a message or add two numbers), and a compiler translates those statements into fast machine instructions before execution.`,
          codeExample: `#include <iostream>

int main() {
    std::cout << "Step 1: Receive input\\n";
    std::cout << "Step 2: Process logic\\n";
    std::cout << "Step 3: Produce output\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Sequential Execution Steps',
              code: `#include <iostream>

int main() {
    std::cout << "Step 1: Receive input\\n";
    std::cout << "Step 2: Process logic\\n";
    std::cout << "Step 3: Produce output\\n";
    return 0;
}`,
            },
            {
              title: 'Simple Calculation Algorithm',
              code: `#include <iostream>

int main() {
    int hours = 3;
    int minutesPerHour = 60;
    int totalMinutes = hours * minutesPerHour;
    std::cout << hours << " hours = " << totalMinutes << " minutes\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'An algorithm is an unambiguous sequence of steps that solves a problem.',
            'Programs follow three core stages: input, processing, and output.',
            'A compiler translates source code into machine code before the program runs.',
          ],
          starterCode: `#include <iostream>

int main() {
    // TODO: Print a 3-step greeting or daily study plan to the screen
    std::cout << "Ready to learn programming!\\n";
    return 0;
}`,
          assignment: {
            title: 'Your First Algorithmic Plan',
            prompt: 'Print a clear 3-step sequence describing how to compute the perimeter of a rectangle (store width=8, height=5, compute 2*(width+height), and print the result).',
          },
        },
        {
          id: 'cpp-1-2',
          title: '2. What is C++?',
          durationMinutes: 16,
          level: 'Beginner',
          topicTag: 'C++ Overview',
          summary: 'Explore why C++ powers game engines, browsers, compilers, operating systems, and embedded systems.',
          body: `C++ was created by Bjarne Stroustrup as an extension of C adding zero-overhead abstractions, classes, type safety, and generic programming. It combines direct hardware and memory control with modern abstractions like std::string, std::vector, and smart pointers.\n\nEvery C++ executable starts execution at the \`main()\` function and returns an integer exit code (0 indicates success). Header files included with \`#include\` bring standard utilities like \`<iostream>\` into scope.`,
          codeExample: `#include <iostream>

int main() {
    std::cout << "Welcome to C++17 on THE FUTURE!\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Minimal Modern C++ Program',
              code: `#include <iostream>

int main() {
    std::cout << "Welcome to C++17 on THE FUTURE!\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'C++ compiles directly to native machine code for high speed and low memory overhead.',
            'Every hosted C++ program begins in int main() and returns 0 when successful.',
          ],
          starterCode: `#include <iostream>

int main() {
    // TODO: Print your name and why you want to learn C++
    return 0;
}`,
          assignment: {
            title: 'Hello C++ Entry Point',
            prompt: 'Write a complete C++ program with #include <iostream> and main() that prints two lines introducing your chosen learning goal.',
          },
        },
        {
          id: 'cpp-1-3',
          title: '3. Installing & Using the Development Environment',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'C++ Toolchain & Compilation',
          summary: 'Understand source files (.cpp), compilers (g++, clang++), flags (-std=c++17 -Wall), and fixing compiler warnings.',
          body: `To build C++ locally, you install a C++ compiler such as \`g++\` (GCC), \`clang++\`, or MSVC along with an editor like VS Code. Even better, THE FUTURE Code Lab compiles your code with \`g++ -std=c++17 -O2 -Wall\` inside a real sandbox.\n\nAlways enable warnings with \`-Wall -Wextra\`. Compiler warnings are your first teacher—they catch uninitialized variables, missing return statements, and type mismatches immediately.`,
          codeExample: `#include <iostream>

int main() {
    int year{2026};
    std::cout << "Compiled cleanly with C++17! Year: " << year << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Clean Warning-Free Build',
              code: `#include <iostream>

int main() {
    int year{2026};
    std::cout << "Compiled cleanly with C++17! Year: " << year << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'g++ -std=c++17 -Wall file.cpp -o app compiles C++ source code with helpful diagnostics.',
            'Fix every compiler warning before assuming runtime output is correct.',
          ],
          starterCode: `#include <iostream>

int main() {
    int buildNumber = 1;
    // TODO: Declare a constant and print a clean compiler verification line
    std::cout << "Build #" << buildNumber << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Zero-Warning Compiler Check',
            prompt: 'Write a warning-free C++ program using at least two initialized variables and print a formatted build status message.',
          },
        },
        {
          id: 'cpp-1-4',
          title: '4. Variables and Data Types',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'Variables & Data Types',
          summary: 'Store numbers, characters, booleans, and text with int, double, char, bool, and std::string.',
          body: `Variables are named storage slots in memory. Because C++ is statically typed, you specify each variable's type: \`int\` for whole numbers, \`double\` for decimals, \`bool\` for true/false, \`char\` for a single character, and \`std::string\` (from \`<string>\`) for text.\n\nUse brace initialization (\`int score{95};\`) to catch accidental decimal truncation at compile time, and mark unchanging values \`const\`.`,
          codeExample: `#include <iostream>
#include <string>

int main() {
    const std::string course{"C++ Academy"};
    int moduleCount{20};
    double progress{0.0};
    char grade{'A'};
    bool active{true};

    std::cout << course << " (" << moduleCount << " modules) active="
              << std::boolalpha << active << ", target=" << grade
              << ", progress=" << progress << "%\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Fundamental Types & Constants',
              code: `#include <iostream>
#include <string>

int main() {
    const std::string course{"C++ Academy"};
    int moduleCount{20};
    double progress{0.0};
    char grade{'A'};
    bool active{true};

    std::cout << course << " (" << moduleCount << " modules) active="
              << std::boolalpha << active << ", target=" << grade
              << ", progress=" << progress << "%\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use int for integers, double for decimals, bool for truth values, char for single characters, and std::string for text.',
            'Prefer const for values that never change after initialization.',
          ],
          starterCode: `#include <iostream>
#include <string>

int main() {
    // TODO: Declare studentName, age, gpa, and passed variables and print them
    return 0;
}`,
          assignment: {
            title: 'Student Profile Variables',
            prompt: 'Declare const and mutable variables representing a student name (std::string), lessonsCompleted (int), hoursStudied (double), and enrolled (bool), then print them nicely.',
          },
        },
        {
          id: 'cpp-1-5',
          title: '5. Input and Output',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C++ Input & Output',
          summary: 'Read values from std::cin, format output with std::cout and <iomanip>, and handle multi-word lines with std::getline.',
          body: `\`std::cout\` writes output to the console via \`<<\`, while \`std::cin\` reads whitespace-separated values via \`>>\`. When you need an entire line including spaces, use \`std::getline(std::cin, line)\`.\n\nAlways validate or guard input reads, and use \`std::fixed << std::setprecision(2)\` from \`<iomanip>\` when displaying currency or percentages.`,
          codeExample: `#include <iomanip>
#include <iostream>
#include <string>

int main() {
    std::string topic{"Variables"};
    int minutes{25};
    double score{96.5};

    std::cout << "Topic: " << topic << "\\n";
    std::cout << std::fixed << std::setprecision(1)
              << "Study time: " << minutes << "m | Score: " << score << "%\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Formatted Decimal Output',
              code: `#include <iomanip>
#include <iostream>

int main() {
    double ratio = static_cast<double>(7) / 3;
    std::cout << std::fixed << std::setprecision(2) << "Ratio: " << ratio << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'std::cout uses << insertion; std::cin uses >> extraction.',
            'Use std::getline(std::cin, text) to capture spaces inside input strings.',
          ],
          starterCode: `#include <iomanip>
#include <iostream>

int main() {
    int a = 17, b = 4;
    // TODO: Compute exact average of a and b and print with 2 decimal places
    std::cout << a << " and " << b << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Precision Score Printer',
            prompt: 'Given three integer test scores, read or initialize them, calculate the exact decimal average using static_cast<double>, and print it to 2 decimal places.',
          },
        },
      ],
      quiz: [
        {
          id: 'cpp-q1-1',
          type: 'mcq',
          topic: 'C++ Overview',
          question: 'Which function serves as the mandatory entry point of a standard C++ program?',
          options: ['start()', 'main()', 'init()', 'program()'],
          correctIndex: 1,
          explanation: 'Every hosted C++ program begins executing inside int main().',
        },
        {
          id: 'cpp-q1-2',
          type: 'true_false',
          topic: 'Variables & Data Types',
          question: 'Brace initialization (`int x{4.9};`) prevents silent decimal narrowing at compile time.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Brace initialization refuses lossy conversions and emits a compiler diagnostic.',
        },
        {
          id: 'cpp-q1-3',
          type: 'short_answer',
          topic: 'C++ Input & Output',
          question: 'Which standard C++ header provides std::cout and std::cin? (Type just the header name without brackets)',
          acceptableAnswers: ['iostream', '<iostream>'],
          sampleAnswer: 'iostream',
          explanation: '<iostream> defines std::cout, std::cin, and std::cerr.',
        },
        {
          id: 'cpp-q1-4',
          type: 'mcq',
          topic: 'Variables & Data Types',
          question: 'What is the result of `9 / 2` in C++ without casting either operand?',
          options: ['4.5', '4', '5', 'Compile error'],
          correctIndex: 1,
          explanation: 'Dividing two ints performs truncating integer division, discarding the remainder.',
        },
      ],
    },
    {
      id: 'cpp-ch2',
      number: '02',
      title: 'Operators, Control Flow, Arrays & Strings',
      level: 'Beginner',
      summary: 'Master arithmetic/logical operators, if/else, switch, loops, fixed arrays, std::vector, and strings.',
      lessons: [
        {
          id: 'cpp-2-1',
          title: '6. Operators',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C++ Operators',
          summary: 'Arithmetic (+ - * / %), comparison (== != < >), logical (&& || !), and assignment operators.',
          body: `C++ provides arithmetic operators (\`+\`, \`-\`, \`*\`, \`/\`, modulo \`%\`), relational operators (\`==\`, \`!=\`, \`<\`, \`<=\`, \`>\`, \`>=\`), and logical operators (\`&&\`, \`||\`, \`!\`).\n\nWatch out for \`=\` (assignment) vs. \`==\` (equality comparison). Logical \`&&\` and \`||\` short-circuit: if the left operand determines the outcome, the right operand is skipped safely—perfect for guarding \`denom != 0 && (num / denom > 2)\`.`,
          codeExample: `#include <iostream>

int main() {
    int totalSeconds{135};
    int mins = totalSeconds / 60;
    int secs = totalSeconds % 60;
    bool valid = (mins >= 0) && (secs < 60);

    std::cout << mins << "m " << secs << "s (valid=" << std::boolalpha << valid << ")\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Modulo & Short-Circuit Logic',
              code: `#include <iostream>

int main() {
    int n{24};
    if (n != 0 && 120 % n == 0) {
        std::cout << n << " divides 120 evenly\\n";
    }
    return 0;
}`,
            },
          ],
          takeaways: [
            'Modulo % returns the integer remainder and helps check even/odd or time wrapping.',
            '&& and || short-circuit from left to right, protecting zero-division checks.',
          ],
          starterCode: `#include <iostream>

int main() {
    int days = 100;
    // TODO: Convert 100 days into weeks and remaining days using / and %
    std::cout << "Days: " << days << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Time & Remainder Converter',
            prompt: 'Convert 4000 seconds into hours, minutes, and remaining seconds using integer division / and modulo %. Print the formatted result.',
          },
        },
        {
          id: 'cpp-2-2',
          title: '7. Conditional Statements',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'C++ Conditionals',
          summary: 'Branch execution cleanly using if, else if, else, and switch statements.',
          body: `Conditional statements choose which code block runs depending on boolean expressions. Order \`if / else if\` branches from most specific to most general so thresholds do not shadow each other.\n\nUse \`switch\` when matching one discrete integer, char, or enum value against multiple exact cases, remembering \`break;\` at the end of each case.`,
          codeExample: `#include <iostream>

int main() {
    int score{86};
    char grade{'F'};

    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';

    std::cout << "Score " << score << " -> Grade " << grade << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'If/Else Ladder & Switch Menu',
              code: `#include <iostream>

int main() {
    int choice{2};
    switch (choice) {
        case 1: std::cout << "Start Lesson\\n"; break;
        case 2: std::cout << "Open Code Lab\\n"; break;
        default: std::cout << "Exit\\n"; break;
    }
    return 0;
}`,
            },
          ],
          takeaways: [
            'Never omit braces on multi-line conditionals.',
            'Always include break and a default branch in switch statements.',
          ],
          starterCode: `#include <iostream>

int main() {
    int temp = 28;
    // TODO: Print Cold (<15), Moderate (15..29), or Hot (>=30)
    return 0;
}`,
          assignment: {
            title: 'Exam Tier Classifier',
            prompt: 'Write a program classifying a numeric exam percentage into Distinction (>=90), Pass (70-89), Retake (50-69), or Fail (<50), guarding invalid scores (<0 or >100).',
          },
        },
        {
          id: 'cpp-2-3',
          title: '8. Loops',
          durationMinutes: 24,
          level: 'Beginner',
          topicTag: 'C++ Loops',
          summary: 'Automate repetition safely with for, while, do-while, break, and continue.',
          body: `Loops execute a block repeatedly while a condition holds. Use a \`for\` loop when the iteration count or range is known upfront, and a \`while\` loop when continuing until a sentinel condition changes.\n\nEnsure every loop moves steadily toward termination so it cannot spin infinitely, and use \`break\` to stop early when an answer is already found.`,
          codeExample: `#include <iostream>

int main() {
    int sum{0};
    for (int i = 1; i <= 10; ++i) {
        if (i % 2 == 0) sum += i;
    }
    std::cout << "Sum of even numbers 1..10: " << sum << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Prime Check with Early Break',
              code: `#include <iostream>

int main() {
    int n{29};
    bool prime{n >= 2};
    for (int d = 2; d * d <= n; ++d) {
        if (n % d == 0) { prime = false; break; }
    }
    std::cout << n << (prime ? " is prime\\n" : " is composite\\n");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use for loops for counted ranges and while loops for condition-driven repetition.',
            'break exits the nearest loop; continue skips to the next iteration.',
          ],
          starterCode: `#include <iostream>

int main() {
    // TODO: Print multiplication table for 5 from 5x1 up to 5x10
    return 0;
}`,
          assignment: {
            title: 'Prime Counter 2..50',
            prompt: 'Write a C++ program using loops and an early break to count and print all prime numbers from 2 to 50.',
          },
        },
        {
          id: 'cpp-2-4',
          title: '9. Arrays',
          durationMinutes: 24,
          level: 'Beginner',
          topicTag: 'Arrays & Vectors',
          summary: 'Store indexed collections using C-style arrays, std::array, and dynamic std::vector.',
          body: `An array stores multiple elements of the same type contiguously in memory, indexed from \`0\` to \`size - 1\`. In modern C++, prefer \`std::array<int, N>\` for fixed sizes and \`std::vector<int>\` when size can grow.\n\nNever read or write past index \`size - 1\`—out-of-bounds access causes undefined behavior. Range-based loops (\`for (int x : arr)\`) guarantee you visit only valid elements.`,
          codeExample: `#include <iostream>
#include <vector>

int main() {
    int fixed[4]{10, 20, 30, 40};
    std::vector<int> scores{85, 92, 78, 96};

    int total{0};
    for (int s : scores) total += s;
    std::cout << "First fixed: " << fixed[0] << ", Total score: " << total << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Finding Minimum & Maximum in an Array',
              code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums{42, 17, 89, 23, 64};
    int hi = nums[0], lo = nums[0];
    for (int v : nums) {
        if (v > hi) hi = v;
        if (v < lo) lo = v;
    }
    std::cout << "Min=" << lo << ", Max=" << hi << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Indices start at 0 and end at N - 1.',
            'Prefer std::vector or std::array with .at() / range loops for bounds safety.',
          ],
          starterCode: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums{12, 45, 7, 89, 34};
    // TODO: Compute sum, max, and count elements > 30
    return 0;
}`,
          assignment: {
            title: 'Array Analytics Summary',
            prompt: 'Given a vector of 6 quiz scores, compute and print the maximum, minimum, and exact average.',
          },
        },
        {
          id: 'cpp-2-5',
          title: '10. Strings',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'C++ Strings',
          summary: 'Inspect length, search substrings, slice, and iterate safely using std::string.',
          body: `\`std::string\` manages character buffers automatically and supports concatenation (\`+\`), comparison (\`==\`), length queries (\`.size()\`), searching (\`.find()\`), and slicing (\`.substr()\`).\n\nAlways verify \`pos != std::string::npos\` before calling \`substr\` so invalid positions never throw \`std::out_of_range\`.`,
          codeExample: `#include <iostream>
#include <string>

int main() {
    std::string record{"course=cpp;level=beginner"};
    auto sep = record.find(';');
    if (sep != std::string::npos) {
        std::cout << record.substr(0, sep) << " | " << record.substr(sep + 1) << "\\n";
    }
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Counting Vowels in std::string',
              code: `#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string text{"The Future Academy"};
    int vowels{0};
    for (char ch : text) {
        char c = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
        if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') ++vowels;
    }
    std::cout << "Vowels: " << vowels << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Prefer std::string over raw C char arrays in C++ programs.',
            'Guard .find() against std::string::npos before slicing.',
          ],
          starterCode: `#include <iostream>
#include <string>

int main() {
    std::string entry{"INFO:200:/dashboard"};
    // TODO: Split around ':' and print code and path
    return 0;
}`,
          assignment: {
            title: 'Palindrome & Log String Parser',
            prompt: 'Write a C++ program that checks whether a std::string is a palindrome (ignoring case) and extracts substring fields around ":".',
          },
        },
      ],
      quiz: [
        {
          id: 'cpp-q2-1',
          type: 'mcq',
          topic: 'C++ Operators',
          question: 'Which operator returns the remainder after integer division?',
          options: ['/', '%', '//', '&'],
          correctIndex: 1,
          explanation: 'The modulo operator % gives the remainder of integer division.',
        },
        {
          id: 'cpp-q2-2',
          type: 'true_false',
          topic: 'Arrays & Vectors',
          question: 'In a C++ array of 10 elements, valid indices run from 0 through 9.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! C++ arrays are zero-indexed, so valid indices are 0 to N - 1.',
        },
        {
          id: 'cpp-q2-3',
          type: 'short_answer',
          topic: 'C++ Strings',
          question: 'What constant does std::string::find() return when a substring is not found?',
          acceptableAnswers: ['std::string::npos', 'string::npos', 'npos'],
          sampleAnswer: 'std::string::npos',
          explanation: 'std::string::npos indicates no position matched during string search.',
        },
      ],
    },
    {
      id: 'cpp-ch3',
      number: '03',
      title: 'Functions, Pointers & References',
      level: 'Intermediate',
      summary: 'Modular decomposition, recursion, raw memory addresses with pointers, and safe aliasing via references.',
      lessons: [
        {
          id: 'cpp-3-1',
          title: '11. Functions',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'C++ Functions',
          summary: 'Write reusable functions with parameters, return types, overloading, and clear scope boundaries.',
          body: `Functions package reusable behavior behind a typed signature: \`return_type name(params)\`. Local variables live only while their stack frame is active.\n\nKeep each function focused on one responsibility, use overloading when multiple types share an operation, and return results rather than relying on mutable global state.`,
          codeExample: `#include <iostream>

int clamp(int v, int lo, int hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

int main() {
    std::cout << clamp(120, 0, 100) << " | " << clamp(-4, 0, 100) << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Helper Function + Overloading',
              code: `#include <iostream>

double average(int a, int b) { return (a + b) / 2.0; }
double average(double a, double b) { return (a + b) / 2.0; }

int main() {
    std::cout << average(80, 91) << " | " << average(88.5, 92.5) << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Decompose logic into small, testable functions.',
            'Never return references or pointers to local non-static stack variables.',
          ],
          starterCode: `#include <iostream>

// TODO: Implement letterGrade(int score) returning 'A','B','C','D','F'
char letterGrade(int score) { return 'F'; }

int main() {
    std::cout << letterGrade(92) << " " << letterGrade(75) << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Modular Grade Engine',
            prompt: 'Implement letterGrade(int score) and isPassing(char grade) functions and test them on 5 edge scores.',
          },
        },
        {
          id: 'cpp-3-2',
          title: '12. Pointers',
          durationMinutes: 28,
          level: 'Intermediate',
          topicTag: 'C++ Pointers',
          summary: 'Inspect memory addresses (&), dereference pointers (*), handle nullptr safely, and introduce unique_ptr.',
          body: `A pointer variable stores the memory address of another object. The address-of operator \`&\` yields a variable's address, while dereferencing \`*\` reads or modifies the value at that address.\n\nAlways initialize pointers to a valid object or \`nullptr\`, and always check \`if (ptr != nullptr)\` before dereferencing. In application code, prefer \`std::unique_ptr\` when owning dynamic heap memory.`,
          codeExample: `#include <iostream>

int main() {
    int score{90};
    int* ptr{&score};

    std::cout << "Before: " << score << " (addr=" << ptr << ")\\n";
    if (ptr != nullptr) {
        *ptr = 98;
    }
    std::cout << "After: " << score << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Null-Safe Pointer Update',
              code: `#include <iostream>

void doubleIfValid(int* p) {
    if (!p) return;
    *p *= 2;
}

int main() {
    int x{21};
    doubleIfValid(&x);
    doubleIfValid(nullptr);
    std::cout << "x = " << x << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Initialize unassigned pointers to nullptr—never leave them uninitialized.',
            'Always check for nullptr before dereferencing a pointer.',
          ],
          starterCode: `#include <iostream>

void swapWithPointers(int* a, int* b) {
    // TODO: Null-safe swap of *a and *b
}

int main() {
    int x{10}, y{25};
    swapWithPointers(&x, &y);
    std::cout << x << " " << y << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Pointer Swap & Null Guard',
            prompt: 'Implement swapWithPointers(int* a, int* b) checking both pointers against nullptr, and verify swapping two ints.',
          },
        },
        {
          id: 'cpp-3-3',
          title: '13. References',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'C++ References',
          summary: 'Pass objects without expensive copies using const T& and mutate caller data safely with T&.',
          body: `A reference (\`T&\`) is a safe, non-null alias to an existing object that cannot be reseated after creation. Passing large objects like \`std::vector\` or \`std::string\` as \`const std::string&\` gives read-only speed with zero memory copy.\n\nUse non-const references (\`std::vector<int>&\`) only when you explicitly want the function to mutate the caller's object.`,
          codeExample: `#include <iostream>
#include <vector>

double mean(const std::vector<int>& nums) {
    if (nums.empty()) return 0.0;
    long long sum{0};
    for (int n : nums) sum += n;
    return static_cast<double>(sum) / nums.size();
}

int main() {
    std::vector<int> v{80, 90, 100};
    std::cout << "Mean: " << mean(v) << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Zero-Copy Const Reference vs. Mutating Reference',
              code: `#include <iostream>
#include <vector>

void addBonus(std::vector<int>& v, int bonus) {
    for (int& x : v) x += bonus;
}

int main() {
    std::vector<int> grades{75, 82, 90};
    addBonus(grades, 5);
    for (int g : grades) std::cout << g << " ";
    std::cout << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'References must bind to a valid object upon initialization and cannot be null.',
            'Pass large read-only inputs by const T& to avoid unnecessary copies.',
          ],
          starterCode: `#include <iostream>
#include <vector>

void clampAll(std::vector<int>& scores, int lo, int hi) {
    // TODO: Mutate elements via reference inside range loop
}

int main() {
    std::vector<int> s{-5, 42, 110};
    clampAll(s, 0, 100);
    for (int x : s) std::cout << x << " ";
    std::cout << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Reference Clamp Normalizer',
            prompt: 'Implement clampAll(std::vector<int>& scores, int lo, int hi) using references and verify caller mutation.',
          },
        },
      ],
      quiz: [
        {
          id: 'cpp-q3-1',
          type: 'mcq',
          topic: 'C++ Pointers',
          question: 'Which literal should represent a pointer pointing to no object in modern C++?',
          options: ['0', 'void', 'nullptr', 'EMPTY'],
          correctIndex: 2,
          explanation: 'nullptr is a type-safe pointer literal introduced in C++11.',
        },
        {
          id: 'cpp-q3-2',
          type: 'true_false',
          topic: 'C++ References',
          question: 'Passing `const std::vector<int>&` avoids copying all elements while forbidding the function from modifying the vector.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Const references give zero-copy read-only access.',
        },
        {
          id: 'cpp-q3-3',
          type: 'short_answer',
          topic: 'C++ Pointers',
          question: 'Which unary operator gives the memory address of an existing variable `x`?',
          acceptableAnswers: ['&', '&x'],
          sampleAnswer: '&',
          explanation: 'The address-of operator & returns a pointer to the variable.',
        },
      ],
    },
    {
      id: 'cpp-ch4',
      number: '04',
      title: 'Object-Oriented Programming in C++',
      level: 'Intermediate-Advanced',
      summary: 'Master OOP principles, classes & objects, inheritance, polymorphism with override, and encapsulation.',
      lessons: [
        {
          id: 'cpp-4-1',
          title: '14. Object-Oriented Programming',
          durationMinutes: 22,
          level: 'Intermediate',
          topicTag: 'OOP Concepts',
          summary: 'Understand the four pillars of OOP: Abstraction, Encapsulation, Inheritance, and Polymorphism.',
          body: `Object-Oriented Programming (OOP) organizes complex software around domain entities combining data (state) and behavior (methods). Rather than passing raw arrays and scattered functions everywhere, OOP models cohesive concepts like Students, Courses, and Evaluators.\n\nIts four foundational pillars—Encapsulation, Abstraction, Inheritance, and Polymorphism—work together to limit coupling, enforce invariants, and make code extensible without modifying working callers.`,
          codeExample: `#include <iostream>
#include <string>

struct CourseModule {
    std::string name;
    int lessons;
    void describe() const {
        std::cout << name << " (" << lessons << " lessons)\\n";
    }
};

int main() {
    CourseModule mod{"OOP Pillars", 5};
    mod.describe();
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Modeling Domain Entities cleanly',
              code: `#include <iostream>
#include <string>

struct CourseModule {
    std::string name;
    int lessons;
    void describe() const {
        std::cout << name << " (" << lessons << " lessons)\\n";
    }
};

int main() {
    CourseModule mod{"OOP Pillars", 5};
    mod.describe();
    return 0;
}`,
            },
          ],
          takeaways: [
            'OOP bundles state and validated behavior into cohesive types.',
            'Prefer composition ("has-a") first, and use inheritance ("is-a") when modeling true polymorphic hierarchies.',
          ],
          starterCode: `#include <iostream>
#include <string>

struct BookSummary {
    std::string title;
    int chapters;
    // TODO: Add a const method summary() that prints title and chapter count
};

int main() {
    BookSummary b{"C++ Academy", 5};
    std::cout << b.title << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Domain Model Struct',
            prompt: 'Create a BookSummary struct with title, chapters, and a const print() method, and instantiate two objects in main().',
          },
        },
        {
          id: 'cpp-4-2',
          title: '15. Classes and Objects',
          durationMinutes: 25,
          level: 'Intermediate',
          topicTag: 'Classes & Objects',
          summary: 'Build classes with constructors, member initializer lists, destructors, and const member functions.',
          body: `A \`class\` defines a blueprint whose members default to \`private\`, while objects are runtime instances of that class. Initialize member fields cleanly via a member initializer list (\`: name_(std::move(name)), xp_(0)\`), and mark non-mutating getter methods \`const\`.\n\nDestructors (\`~ClassName()\`) run automatically when an object goes out of scope, guaranteeing deterministic cleanup (RAII).`,
          codeExample: `#include <iostream>
#include <string>

class Student {
    std::string name_;
    int xp_;
public:
    explicit Student(std::string name) : name_(std::move(name)), xp_(0) {}
    void addXp(int pts) { if (pts > 0) xp_ += pts; }
    int xp() const { return xp_; }
    const std::string& name() const { return name_; }
};

int main() {
    Student s{"Layla"};
    s.addXp(50);
    std::cout << s.name() << " XP: " << s.xp() << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Constructor Initializer List & Const Getters',
              code: `#include <iostream>
#include <string>

class Student {
    std::string name_;
    int xp_;
public:
    explicit Student(std::string name) : name_(std::move(name)), xp_(0) {}
    void addXp(int pts) { if (pts > 0) xp_ += pts; }
    int xp() const { return xp_; }
    const std::string& name() const { return name_; }
};

int main() {
    Student s{"Layla"};
    s.addXp(50);
    std::cout << s.name() << " XP: " << s.xp() << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use member initializer lists in constructors rather than assignment inside the body.',
            'Mark single-argument constructors explicit to avoid unintended implicit conversions.',
          ],
          starterCode: `#include <iostream>
#include <string>

class TimerSession {
    std::string label_;
    int minutes_;
public:
    TimerSession(std::string label, int minutes) : label_(std::move(label)), minutes_(minutes) {}
    // TODO: Add complete() and printStatus() const
};

int main() {
    TimerSession t{"Loops", 20};
    return 0;
}`,
          assignment: {
            title: 'Lesson Session Class',
            prompt: 'Complete TimerSession with a constructor, const getters, and a destructor or summary print method.',
          },
        },
        {
          id: 'cpp-4-3',
          title: '16. Inheritance',
          durationMinutes: 25,
          level: 'Intermediate-Advanced',
          topicTag: 'C++ Inheritance',
          summary: 'Reuse shared contracts cleanly through public inheritance and base constructor delegation.',
          body: `Public inheritance models an **is-a** relationship: a \`TimedQuiz\` *is an* \`Assessment\`. The derived class inherits public and protected members of the base class and passes base initialization arguments up via \`Base(args)\`.\n\nAlways define \`virtual ~Base() = default;\` in base classes meant for inheritance so derived objects clean up cleanly.`,
          codeExample: `#include <iostream>
#include <string>

class CourseItem {
protected:
    std::string title_;
public:
    explicit CourseItem(std::string t) : title_(std::move(t)) {}
    virtual ~CourseItem() = default;
    const std::string& title() const { return title_; }
};

class VideoLesson : public CourseItem {
    int minutes_;
public:
    VideoLesson(std::string t, int m) : CourseItem(std::move(t)), minutes_(m) {}
    void info() const { std::cout << title() << " (" << minutes_ << "m)\\n"; }
};

int main() {
    VideoLesson v{"Inheritance Basics", 25};
    v.info();
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Base & Derived Class Initialization',
              code: `#include <iostream>
#include <string>

class Vehicle {
protected:
    std::string brand_;
public:
    explicit Vehicle(std::string b) : brand_(std::move(b)) {}
    virtual ~Vehicle() = default;
};

class ElectricCar : public Vehicle {
    int rangeKm_;
public:
    ElectricCar(std::string b, int r) : Vehicle(std::move(b)), rangeKm_(r) {}
    void show() const { std::cout << brand_ << " range: " << rangeKm_ << "km\\n"; }
};

int main() {
    ElectricCar ec{"Horizon", 480};
    ec.show();
    return 0;
}`,
            },
          ],
          takeaways: [
            'Public inheritance expresses an is-a relationship.',
            'Call the base constructor inside the derived class initializer list.',
          ],
          starterCode: `#include <iostream>
#include <string>

class UserAccount {
protected:
    std::string name_;
public:
    explicit UserAccount(std::string n) : name_(std::move(n)) {}
    virtual ~UserAccount() = default;
};

// TODO: Create StudentAccount deriving publicly from UserAccount adding int xp_

int main() {
    std::cout << "Define StudentAccount\\n";
    return 0;
}`,
          assignment: {
            title: 'Account Hierarchy',
            prompt: 'Derive StudentAccount from UserAccount, add an xp counter and printProfile() const method, and run a test instance.',
          },
        },
        {
          id: 'cpp-4-4',
          title: '17. Polymorphism',
          durationMinutes: 28,
          level: 'Advanced',
          topicTag: 'C++ Polymorphism',
          summary: 'Dispatch dynamically using virtual functions, pure virtual interfaces, override, and unique_ptr.',
          body: `Runtime polymorphism lets callers interact with different concrete subclasses through a shared base pointer or reference (\`std::unique_ptr<Shape>\`).\n\nDeclare abstract methods with \`= 0\`, include \`virtual ~Base() = default;\`, and mark every derived implementation with \`override\` so the compiler catches signature mismatches immediately.`,
          codeExample: `#include <iostream>
#include <memory>
#include <vector>

struct Grader {
    virtual ~Grader() = default;
    virtual int compute(int raw) const = 0;
};

struct StrictGrader : Grader {
    int compute(int raw) const override { return raw >= 80 ? raw : 0; }
};

struct BonusGrader : Grader {
    int compute(int raw) const override { return raw + 5 > 100 ? 100 : raw + 5; }
};

int main() {
    std::vector<std::unique_ptr<Grader>> list;
    list.push_back(std::make_unique<StrictGrader>());
    list.push_back(std::make_unique<BonusGrader>());
    for (const auto& g : list) std::cout << g->compute(76) << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Polymorphic Shape Area Pipeline',
              code: `#include <iostream>
#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

struct Rect : Shape {
    double w, h;
    Rect(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};

int main() {
    std::unique_ptr<Shape> s = std::make_unique<Rect>(4.0, 5.0);
    std::cout << "Area: " << s->area() << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Every polymorphic base class needs a virtual destructor.',
            'Always annotate overridden methods with override.',
          ],
          starterCode: `#include <iostream>
#include <memory>
#include <vector>

struct Notification {
    virtual ~Notification() = default;
    virtual void send() const = 0;
};

// TODO: Implement EmailNotification and InAppNotification with override

int main() {
    std::cout << "Polymorphic dispatch\\n";
    return 0;
}`,
          assignment: {
            title: 'Polymorphic Notifiers',
            prompt: 'Implement EmailNotification and InAppNotification inheriting from Notification, store both in std::vector<std::unique_ptr<Notification>>, and call send() in a loop.',
          },
        },
        {
          id: 'cpp-4-5',
          title: '18. Encapsulation',
          durationMinutes: 22,
          level: 'Intermediate',
          topicTag: 'C++ Encapsulation',
          summary: 'Protect class invariants by keeping data private and exposing validated state transitions.',
          body: `Encapsulation hides internal representation behind a controlled public interface so callers cannot put an object into an impossible state (like a negative balance or completed lessons exceeding total lessons).\n\nBy validating every setter/mutator method inside the class, invariants stay true across the whole codebase.`,
          codeExample: `#include <iostream>

class ProgressTracker {
    int completed_{0};
    int total_;
public:
    explicit ProgressTracker(int total) : total_(total > 0 ? total : 1) {}
    void completeLesson() {
        if (completed_ < total_) ++completed_;
    }
    int percent() const { return (completed_ * 100) / total_; }
};

int main() {
    ProgressTracker pt(4);
    pt.completeLesson();
    pt.completeLesson();
    std::cout << "Progress: " << pt.percent() << "%\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Bounded Bank / Credit Vault',
              code: `#include <iostream>

class CreditVault {
    int credits_{0};
public:
    void deposit(int c) { if (c > 0) credits_ += c; }
    bool spend(int c) {
        if (c <= 0 || c > credits_) return false;
        credits_ -= c;
        return true;
    }
    int balance() const { return credits_; }
};

int main() {
    CreditVault cv;
    cv.deposit(100);
    std::cout << "Spend 150 ok? " << std::boolalpha << cv.spend(150) << " balance=" << cv.balance() << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Keep data members private; enforce invariants inside constructors and mutators.',
            'Expose read-only views with const getters.',
          ],
          starterCode: `#include <iostream>

class ScoreBook {
    int bestScore_{0};
public:
    // TODO: Implement recordScore(int s) ignoring invalid <0 or >100 and only raising bestScore_
    int best() const { return bestScore_; }
};

int main() {
    ScoreBook sb;
    std::cout << sb.best() << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Invariant-Safe ScoreBook',
            prompt: 'Complete ScoreBook so recordScore(int s) rejects values outside [0, 100] and retains only the highest valid score.',
          },
        },
      ],
      quiz: [
        {
          id: 'cpp-q4-1',
          type: 'mcq',
          topic: 'C++ Polymorphism',
          question: 'Why must a polymorphic base class declare `virtual ~Base() = default;`?',
          options: [
            'So derived destructors execute properly when deleting via a base pointer',
            'To make all private members public',
            'To skip constructor initialization',
            'To convert stack objects to globals',
          ],
          correctIndex: 0,
          explanation: 'A virtual destructor guarantees proper derived cleanup through a base class pointer.',
        },
        {
          id: 'cpp-q4-2',
          type: 'true_false',
          topic: 'C++ Encapsulation',
          question: 'In a C++ `class`, members are `private` by default unless marked `public` or `protected`.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! class defaults to private visibility (unlike struct, which defaults to public).',
        },
        {
          id: 'cpp-q4-3',
          type: 'short_answer',
          topic: 'C++ Polymorphism',
          question: 'Which contextual keyword ensures a derived method actually matches a base virtual signature?',
          acceptableAnswers: ['override'],
          sampleAnswer: 'override',
          explanation: 'Writing override causes a compile error if no base virtual function matches.',
        },
      ],
    },
    {
      id: 'cpp-ch5',
      number: '05',
      title: 'Advanced C++ & Problem Solving',
      level: 'Advanced',
      summary: 'Master RAII smart pointers, templates, STL containers/algorithms, and competitive problem solving.',
      lessons: [
        {
          id: 'cpp-5-1',
          title: '19. Advanced C++',
          durationMinutes: 30,
          level: 'Advanced',
          topicTag: 'Templates, RAII & STL',
          summary: 'Combine RAII (std::unique_ptr), generic templates, lambdas, std::unordered_map, and <algorithm>.',
          body: `Modern Advanced C++ achieves peak speed and zero-leak reliability by combining **RAII smart pointers**, **templates**, **move semantics**, and **STL algorithms**. Instead of manual new/delete or nested raw loops, compose \`std::make_unique\`, \`std::unordered_map\`, \`std::sort\`, and lambda predicates.\n\nTemplates generate specialized, type-safe machine code at compile time with zero virtual-dispatch overhead.`,
          codeExample: `#include <algorithm>
#include <iostream>
#include <memory>
#include <vector>

template <typename T>
T maxElement(const std::vector<T>& items) {
    return *std::max_element(items.begin(), items.end());
}

int main() {
    auto data = std::make_unique<std::vector<int>>(std::initializer_list<int>{14, 92, 47, 81});
    std::sort(data->begin(), data->end(), [](int a, int b) { return a > b; });
    std::cout << "Highest: " << maxElement(*data) << "\\n";
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Templates + Smart Pointers + STL Sort',
              code: `#include <algorithm>
#include <iostream>
#include <memory>
#include <vector>

template <typename T>
T maxElement(const std::vector<T>& items) {
    return *std::max_element(items.begin(), items.end());
}

int main() {
    auto data = std::make_unique<std::vector<int>>(std::initializer_list<int>{14, 92, 47, 81});
    std::sort(data->begin(), data->end(), [](int a, int b) { return a > b; });
    std::cout << "Highest: " << maxElement(*data) << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use std::make_unique / RAII so heap resources never leak on early returns or exceptions.',
            'Combine templates with <algorithm> and lambdas for expressive O(n log n) pipelines.',
          ],
          starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

// TODO: Write template <typename T> void printTopTwo(std::vector<T> items)

int main() {
    std::vector<int> vals{5, 19, 3, 27, 11};
    std::cout << "Size: " << vals.size() << "\\n";
    return 0;
}`,
          assignment: {
            title: 'Generic Top-K STL Sorter',
            prompt: 'Write a generic template function printTopK(std::vector<T> items, size_t k) that sorts descending with std::sort and safely prints min(k, items.size()) elements.',
          },
        },
        {
          id: 'cpp-5-2',
          title: '20. Problem Solving & Competitive Programming',
          durationMinutes: 32,
          level: 'Advanced',
          topicTag: 'Competitive Programming',
          summary: 'Analyze time complexity (Big-O), prefix sums, two pointers, hash-map lookup (Two Sum), and fast I/O.',
          body: `Competitive programming and technical interviews reward choosing the right algorithm before writing code. Aim for \`O(n)\` or \`O(n log n)\` solutions so constraints up to \`10^5\` finish within milliseconds.\n\nThree foundational problem-solving patterns solve hundreds of problems: **Hash Map Lookup** (O(n) Two Sum), **Prefix Sums** (O(1) range-sum queries), and **Two Pointers / Binary Search** on sorted data.`,
          codeExample: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<int> nums{2, 7, 11, 15};
    int target{9};
    std::unordered_map<int, int> seen;

    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        if (auto it = seen.find(need); it != seen.end()) {
            std::cout << "Indices: " << it->second << ", " << i << "\\n";
            break;
        }
        seen[nums[i]] = i;
    }
    return 0;
}`,
          practicalExamples: [
            {
              title: 'O(n) Hash Map Two-Sum Solver',
              code: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<int> nums{2, 7, 11, 15};
    int target{9};
    std::unordered_map<int, int> seen;

    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        if (auto it = seen.find(need); it != seen.end()) {
            std::cout << "Indices: " << it->second << ", " << i << "\\n";
            break;
        }
        seen[nums[i]] = i;
    }
    return 0;
}`,
            },
            {
              title: 'Prefix Sum Range Query in O(1)',
              code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a{3, 1, 4, 1, 5, 9};
    std::vector<int> pref(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); ++i) pref[i + 1] = pref[i] + a[i];
    // Sum of indices [1..4] -> pref[5] - pref[1]
    std::cout << "Range [1..4] sum = " << (pref[5] - pref[1]) << "\\n";
    return 0;
}`,
            },
          ],
          takeaways: [
            'Estimate Big-O complexity first: O(n^2) times out around n = 10^5, while O(n) or O(n log n) passes easily.',
            'Use std::unordered_map for O(1) complement lookups and prefix sums for instant range totals.',
          ],
          starterCode: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> arr{2, 4, 6, 8, 10};
    // TODO: Build prefix sums array and print sum of elements from index 1 to 3
    return 0;
}`,
          assignment: {
            title: 'O(n) Kadane Maximum Subarray',
            prompt: 'Solve the Maximum Subarray Sum problem in O(n) time for [-2, 1, -3, 4, -1, 2, 1, -5, 4] and print the maximum sum (6).',
          },
        },
      ],
      quiz: [
        {
          id: 'cpp-q5-1',
          type: 'mcq',
          topic: 'Templates, RAII & STL',
          question: 'When are C++ templates instantiated into type-specific code?',
          options: ['At runtime via reflection', 'At compile time', 'During OS boot', 'Only inside Python'],
          correctIndex: 1,
          explanation: 'C++ templates are expanded at compile time, generating specialized code per type.',
        },
        {
          id: 'cpp-q5-2',
          type: 'mcq',
          topic: 'Competitive Programming',
          question: 'What is the time complexity of finding a Two-Sum pair using `std::unordered_map` in a single pass?',
          options: ['O(n^2)', 'O(n log n)', 'O(n) average', 'O(2^n)'],
          correctIndex: 2,
          explanation: 'Each hash map lookup/insertion is O(1) average, giving O(n) overall.',
        },
        {
          id: 'cpp-q5-3',
          type: 'true_false',
          topic: 'Templates, RAII & STL',
          question: 'Memory managed by std::unique_ptr is automatically freed when the unique_ptr goes out of scope.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! RAII guarantees unique_ptr invokes delete deterministically on scope exit.',
        },
      ],
    },
  ],
  finalExam: {
    title: 'C++ Programming Academy — Final Examination',
    durationMinutes: 25,
    passPercentage: 70,
    questions: [
      {
        id: 'cpp-f-1',
        type: 'mcq',
        topic: 'Variables & Data Types',
        question: 'Which initialization form prevents narrowing conversion from double to int at compile time?',
        options: ['int n = 4.7;', 'int n(4.7);', 'int n{4.7};', 'auto n = 4.7;'],
        correctIndex: 2,
        explanation: 'Brace initialization ({}) forbids narrowing conversions at compile time.',
      },
      {
        id: 'cpp-f-2',
        type: 'mcq',
        topic: 'C++ References',
        question: 'How should a large read-only `std::vector<int>` be passed to avoid unnecessary copying?',
        options: ['std::vector<int> v', 'const std::vector<int>& v', 'int v', 'void* v'],
        correctIndex: 1,
        explanation: 'const std::vector<int>& passes a read-only alias with zero copying.',
      },
      {
        id: 'cpp-f-3',
        type: 'true_false',
        topic: 'C++ Pointers',
        question: 'Checking `if (ptr != nullptr)` before dereferencing prevents null-pointer crashes.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True! Dereferencing nullptr is undefined behavior and typically crashes the process.',
      },
      {
        id: 'cpp-f-4',
        type: 'mcq',
        topic: 'C++ Polymorphism',
        question: 'What keyword ensures a derived virtual method matches a base class virtual declaration?',
        options: ['virtual', 'static', 'override', 'mutable'],
        correctIndex: 2,
        explanation: '`override` instructs the compiler to verify an exact base virtual signature match.',
      },
      {
        id: 'cpp-f-5',
        type: 'short_answer',
        topic: 'Templates, RAII & STL',
        question: 'Which smart pointer factory creates a `std::unique_ptr<T>` safely in C++14+?',
        acceptableAnswers: ['std::make_unique', 'make_unique'],
        sampleAnswer: 'std::make_unique',
        explanation: 'std::make_unique allocates and wraps the object in one exception-safe call.',
      },
      {
        id: 'cpp-f-6',
        type: 'mcq',
        topic: 'Competitive Programming',
        question: 'Which STL container stores sorted keys with O(log n) lookup?',
        options: ['std::vector', 'std::map', 'std::stack', 'std::queue'],
        correctIndex: 1,
        explanation: 'std::map maintains sorted keys in a balanced tree with O(log n) lookup.',
      },
    ],
    codingChallenge: {
      title: 'Practical C++ Challenge: Score Analyzer & Frequency',
      language: 'cpp',
      topic: 'Competitive Programming',
      prompt:
        'Write a C++ program that loops over the scores {95, 62, 88, 74, 59, 91}, counts how many are passing (>= 70), finds the highest score, and prints:\nPassing: 4\nHighest: 95',
      starterCode: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores{95, 62, 88, 74, 59, 91};
    int passing = 0;
    int highest = scores[0];
    // TODO: Loop through scores, count >= 70, track highest

    std::cout << "Passing: " << passing << "\\n";
    std::cout << "Highest: " << highest << "\\n";
    return 0;
}`,
      expectedOutputHint: 'Passing: 4\nHighest: 95',
      solutionOutline:
        'Iterate over scores with a range-based for loop; increment passing when s >= 70 and update highest when s > highest.',
    },
  },
};
