export const C_BOOK = {
  id: 'c',
  volume: 'Volume III',
  title: 'C Programming',
  shortTitle: 'C',
  subtitle: 'Foundations · Pointers · Memory · Systems Projects',
  levelRange: 'Beginner to Advanced',
  language: 'c',
  coverImage: '/src/assets/images/book_cover_c_1796894720671.jpg',
  accentGradient: 'from-[#1B4332] via-[#132A20] to-[#0B1410]',
  description:
    'Learn C11 from absolute beginner through low-level mastery: C fundamentals, types, formatted I/O, operators, loops, arrays, strings, functions, pointers, structs, unions, heap memory, file I/O, and systems projects.',
  estimatedHours: 40,
  chapters: [
    {
      id: 'c-ch1',
      number: '01',
      title: 'C Foundations, Types, I/O & Operators',
      level: 'Beginner',
      summary: 'Anatomy of a C11 program, variables and types, printf/scanf safety, and operators.',
      lessons: [
        {
          id: 'c-1-1',
          title: '1. Introduction to C',
          durationMinutes: 16,
          level: 'Beginner',
          topicTag: 'C Basics',
          summary: 'Understand why C underpins operating systems, compilers, and embedded firmware.',
          body: `C is a lean, portable, compiled systems language created by Dennis Ritchie. Every OS kernel, Python interpreter, and embedded microcontroller relies on C because it maps cleanly to hardware instructions with minimal hidden overhead.\n\nEvery C program includes standard headers like \`<stdio.h>\`, starts execution in \`int main(void)\`, and returns \`0\` to signal clean completion.`,
          codeExample: `#include <stdio.h>

int main(void) {
    printf("Welcome to C Programming on THE FUTURE!\\n");
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Minimal C11 Program',
              code: `#include <stdio.h>

int main(void) {
    printf("Hello, Systems World!\\n");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use int main(void) as the standard C11 entry signature when taking no command-line args.',
            'Compile with -std=c11 -Wall -Wextra to catch subtle C pitfalls early.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    // TODO: Print a 2-line greeting introducing C11
    return 0;
}`,
          assignment: {
            title: 'First C11 Binary',
            prompt: 'Write a warning-free C11 program printing two lines summarizing why C runs fast and close to hardware.',
          },
        },
        {
          id: 'c-1-2',
          title: '2. Variables and Data Types',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C Data Types',
          summary: 'Choose int, double, char, bool (<stdbool.h>), and fixed-width <stdint.h> types safely.',
          body: `C variables must be explicitly typed and initialized before reading—reading an uninitialized stack variable causes undefined behavior. Use \`<stdint.h>\` (\`uint32_t\`, \`int64_t\`) when exact bit widths matter, and \`<stdbool.h>\` for clean booleans.\n\nUse \`const\` for constants whose values should never change after initialization.`,
          codeExample: `#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

int main(void) {
    const uint32_t max_lessons = 16;
    int completed = 2;
    double progress = 12.5;
    bool active = true;

    printf("C Academy: %d/%u lessons (%.1f%%), active=%d\\n",
           completed, max_lessons, progress, active);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Fixed-Width & Boolean Types',
              code: `#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint16_t port = 443;
    bool encrypted = true;
    printf("Port %u secure=%s\\n", port, encrypted ? "yes" : "no");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Always initialize every C variable when declaring it.',
            'Include <stdint.h> for portable exact-width integers and <stdbool.h> for bool.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    // TODO: Declare int, double, and char variables and print them with printf
    return 0;
}`,
          assignment: {
            title: 'Typed Metrics Formatter',
            prompt: 'Declare uint32_t count, double average, and char grade variables in C11 and print them cleanly using matching format specifiers.',
          },
        },
        {
          id: 'c-1-3',
          title: '3. Input and Output',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C I/O & Format Safety',
          summary: 'Match printf specifiers safely (%d, %zu, %f, %s), avoid format-string bugs, and use fgets cleanly.',
          body: `C uses explicit format specifiers in \`printf\`: \`%d\` for \`int\`, \`%u\` for \`unsigned\`, \`%zu\` for \`size_t\`, \`%.2f\` for \`double\`, and \`%s\` for strings.\n\n**Security rule**: Never pass user-supplied strings as the first format argument (\`printf(user_input);\`)—always write \`printf("%s", user_input);\`. For reading input safely without buffer overflow, prefer \`fgets(buf, sizeof(buf), stdin)\`.`,
          codeExample: `#include <stdio.h>

int main(void) {
    const char *module = "Format Safety";
    size_t bytes = 64;
    double score = 95.25;

    printf("Module: %s | Buffer: %zu bytes | Score: %.2f%%\\n", module, bytes, score);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Safe Format Specifiers & size_t',
              code: `#include <stdio.h>

int main(void) {
    int items[] = {10, 20, 30};
    size_t count = sizeof(items) / sizeof(items[0]);
    printf("Array count = %zu\\n", count);
    return 0;
}`,
            },
          ],
          takeaways: [
            'Always use a literal format string like printf("%s", str).',
            'Use %zu when printing sizeof or size_t counts.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    int total = 278;
    int exams = 3;
    // TODO: Cast to double and print exact average with %.2f
    printf("Total %d across %d exams\\n", total, exams);
    return 0;
}`,
          assignment: {
            title: 'Format Specifier Audit',
            prompt: 'Write a C11 program using %zu for array element count, %s for label, and %.2f for average score without compiler format warnings.',
          },
        },
        {
          id: 'c-1-4',
          title: '4. Operators',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C Operators',
          summary: 'Master arithmetic, relational, logical, compound assignment, and bitwise (& | ^ << >>) operators.',
          body: `Beyond standard arithmetic (\`+\`, \`-\`, \`*\`, \`/\`, \`%\`) and short-circuit logic (\`&&\`, \`||\`, \`!\`), C gives direct bit-level operators: AND (\`&\`), OR (\`|\`), XOR (\`^\`), NOT (\`~\`), and shifts (\`<<\`, \`>>\`).\n\nBitwise operations power hardware flags, file permissions, and network protocol headers cleanly using unsigned integers.`,
          codeExample: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t flags = 0u;
    const uint32_t READ  = 1u << 0;
    const uint32_t WRITE = 1u << 1;

    flags |= READ | WRITE;
    printf("flags=%u | can_write=%d\\n", flags, (flags & WRITE) != 0);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Bitmask Flag Inspection',
              code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t mask = (1u << 0) | (1u << 2);
    printf("Bitmask decimal=%u, bit2 set=%d\\n", mask, (mask & (1u << 2)) != 0);
    return 0;
}`,
            },
          ],
          takeaways: [
            'Always use unsigned types (uint32_t) when shifting bits.',
            'Guard division and modulo against zero divisors with short-circuit checks.',
          ],
          starterCode: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t perms = 0u;
    // TODO: Set bit 0 (READ=1) and bit 2 (EXEC=4), then toggle bit 0 off with ^=
    printf("perms = %u\\n", perms);
    return 0;
}`,
          assignment: {
            title: 'Permission Bitmask Controller',
            prompt: 'Set READ (1<<0) and WRITE (1<<1) flags on an unsigned mask, test both bits, clear WRITE with &= ~WRITE, and print the final mask.',
          },
        },
      ],
      quiz: [
        {
          id: 'c-q1-1',
          type: 'mcq',
          topic: 'C I/O & Format Safety',
          question: 'Which printf specifier matches `size_t` portably in C11?',
          options: ['%d', '%s', '%zu', '%c'],
          correctIndex: 2,
          explanation: '%zu is the standard length modifier for unsigned size_t values.',
        },
        {
          id: 'c-q1-2',
          type: 'true_false',
          topic: 'C I/O & Format Safety',
          question: 'Passing untrusted user input directly as `printf(user_input);` creates a format-string vulnerability.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Always write printf("%s", user_input).',
        },
        {
          id: 'c-q1-3',
          type: 'short_answer',
          topic: 'C Data Types',
          question: 'Which standard C header defines fixed-width integer types like `uint32_t`?',
          acceptableAnswers: ['stdint.h', '<stdint.h>'],
          sampleAnswer: 'stdint.h',
          explanation: '<stdint.h> provides uint8_t, uint32_t, int64_t, etc.',
        },
      ],
    },
    {
      id: 'c-ch2',
      number: '02',
      title: 'Control Flow, Arrays, Strings & Functions',
      level: 'Beginner-Intermediate',
      summary: 'Conditionals, bounded loops, fixed arrays, null-terminated C strings, and modular functions.',
      lessons: [
        {
          id: 'c-2-1',
          title: '5. Conditions',
          durationMinutes: 18,
          level: 'Beginner',
          topicTag: 'C Conditions',
          summary: 'Make clear decisions with if, else if, else, and switch statements.',
          body: `C evaluates \`0\` as false and any non-zero integer as true. Always use braces \`{ ... }\` even on single-statement branches to avoid dangling-else bugs.\n\nUse \`switch\` with \`break;\` for clean multi-case integer or character dispatching.`,
          codeExample: `#include <stdio.h>

int main(void) {
    int status = 403;
    if (status == 200) {
        printf("OK\\n");
    } else if (status == 403) {
        printf("Forbidden\\n");
    } else {
        printf("Status %d\\n", status);
    }
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Switch Command Router',
              code: `#include <stdio.h>

int main(void) {
    char grade = 'B';
    switch (grade) {
        case 'A': printf("Excellent\\n"); break;
        case 'B': printf("Strong Pass\\n"); break;
        default: printf("Keep Practicing\\n"); break;
    }
    return 0;
}`,
            },
          ],
          takeaways: [
            'Always wrap conditional bodies in braces {} to prevent subtle indentation bugs.',
            'Include break and default inside switch statements.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    int score = 78;
    // TODO: Print Pass (>=70) or Review (<70)
    return 0;
}`,
          assignment: {
            title: 'Status Code Classifier',
            prompt: 'Write a switch + if/else program translating HTTP codes (200, 401, 404, 500) into clear status descriptions.',
          },
        },
        {
          id: 'c-2-2',
          title: '6. Loops',
          durationMinutes: 20,
          level: 'Beginner',
          topicTag: 'C Loops',
          summary: 'Write bounded for, while, and do-while loops with size_t indexing.',
          body: `Loops in C must respect exact array bounds: \`for (size_t i = 0; i < count; ++i)\`. Never modify loop counters unpredictably or exceed \`count - 1\`.\n\nUse \`break\` to stop scanning once a target element is found, and \`continue\` to skip filtered items.`,
          codeExample: `#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 1; i <= 10; ++i) {
        if (i % 2 != 0) continue;
        sum += i;
    }
    printf("Even sum 1..10 = %d\\n", sum);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Bounded Array Sum Loop',
              code: `#include <stdio.h>

int main(void) {
    int vals[] = {4, 8, 15, 16, 23, 42};
    size_t n = sizeof(vals) / sizeof(vals[0]);
    int sum = 0;
    for (size_t i = 0; i < n; ++i) sum += vals[i];
    printf("Total = %d\\n", sum);
    return 0;
}`,
            },
          ],
          takeaways: [
            'Compute stack array element count as sizeof(arr) / sizeof(arr[0]).',
            'Always keep loop termination conditions simple and verifiable.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    // TODO: Print factorial of 6 using a for or while loop
    return 0;
}`,
          assignment: {
            title: 'Bounded Prime & Factorial Loop',
            prompt: 'Compute factorials from 1! through 7! safely using unsigned long long and print a neat table.',
          },
        },
        {
          id: 'c-2-3',
          title: '7. Arrays',
          durationMinutes: 22,
          level: 'Beginner',
          topicTag: 'C Arrays',
          summary: 'Pass arrays alongside explicit length (size_t len) because C arrays decay to pointers.',
          body: `An array in C is contiguous memory without runtime bounds checking. Crucially, when you pass \`int arr[]\` to a function, it **decays** to \`int *\`, so \`sizeof(arr)\` inside the function only returns pointer size—always pass \`size_t len\` explicitly as a second parameter!\n\nInitialize stack arrays cleanly like \`int counts[5] = {0};\`.`,
          codeExample: `#include <stdio.h>

int array_max(const int *arr, size_t len) {
    int best = arr[0];
    for (size_t i = 1; i < len; ++i) {
        if (arr[i] > best) best = arr[i];
    }
    return best;
}

int main(void) {
    int nums[5] = {12, 48, 7, 93, 31};
    printf("Max: %d\\n", array_max(nums, 5));
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Zero-Initializing Arrays & Explicit Length',
              code: `#include <stdio.h>

int main(void) {
    int buckets[4] = {0};
    buckets[1] += 5;
    buckets[3] += 2;
    for (size_t i = 0; i < 4; ++i) printf("[%zu]=%d ", i, buckets[i]);
    printf("\\n");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Arrays decay to pointers when passed to functions—always pass length separately.',
            'C performs zero automatic bounds checks; guard every index against len.',
          ],
          starterCode: `#include <stdio.h>

int sum_array(const int *arr, size_t len) {
    // TODO: Guard arr == NULL || len == 0 and sum all elements
    return 0;
}

int main(void) {
    int a[] = {10, 20, 30, 40};
    printf("Sum: %d\\n", sum_array(a, 4));
    return 0;
}`,
          assignment: {
            title: 'Bounds-Safe Array Statistics',
            prompt: 'Write array_sum and array_reverse functions accepting pointer + size_t len, and verify them on an integer array.',
          },
        },
        {
          id: 'c-2-4',
          title: '8. Strings',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'C Strings & Bounds',
          summary: 'Handle null-terminated char arrays safely using strlen, snprintf, and strncpy bounds.',
          body: `In C, a string is a \`char\` array ending with the null byte \`'\\0'\`. A buffer of size \`N\` holds at most \`N - 1\` printable characters plus \`'\\0'\`.\n\n**Never use banned unsafe functions** like \`gets()\`, raw \`strcpy()\`, or raw \`strcat()\`. Always use length-bounded \`snprintf(dst, sizeof(dst), ...)\` so buffers can never overflow.`,
          codeExample: `#include <stdio.h>
#include <string.h>

int main(void) {
    char badge[32];
    snprintf(badge, sizeof(badge), "Course: %s", "C11 Systems");
    printf("%s (len=%zu)\\n", badge, strlen(badge));
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Safe String Formatting & Comparison',
              code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char a[] = "future";
    char b[16];
    snprintf(b, sizeof(b), "%s", a);
    printf("Equal? %s\\n", strcmp(a, b) == 0 ? "yes" : "no");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Every C string needs 1 extra byte for the terminating \\0 byte.',
            'Use snprintf instead of strcpy/sprintf to eliminate buffer overflows.',
          ],
          starterCode: `#include <stdio.h>
#include <string.h>

int main(void) {
    char msg[24];
    // TODO: Safely copy/format "Hello C11" into msg using snprintf and print strlen
    return 0;
}`,
          assignment: {
            title: 'Overflow-Safe String Builder',
            prompt: 'Write a C11 program formatting first and last names into a fixed 32-byte buffer via snprintf without truncation surprises or overflows.',
          },
        },
        {
          id: 'c-2-5',
          title: '9. Functions',
          durationMinutes: 20,
          level: 'Intermediate',
          topicTag: 'C Functions',
          summary: 'Declare clear function prototypes, pass-by-value vs. pointer out-params, and static internal helpers.',
          body: `Functions in C must be declared or prototyped before they are called. Use \`static\` on helper functions private to a single \`.c\` file, and use \`const\` pointer parameters for read-only inputs.\n\nNever return the address of a local non-static variable because its stack memory becomes invalid once the function returns.`,
          codeExample: `#include <stdio.h>

static int clamp_int(int val, int lo, int hi);

int main(void) {
    printf("%d | %d\\n", clamp_int(150, 0, 100), clamp_int(-3, 0, 100));
    return 0;
}

static int clamp_int(int val, int lo, int hi) {
    if (val < lo) return lo;
    if (val > hi) return hi;
    return val;
}`,
          practicalExamples: [
            {
              title: 'Prototype + Helper Implementation',
              code: `#include <stdio.h>

int gcd(int a, int b) {
    while (b != 0) { int t = a % b; a = b; b = t; }
    return a;
}

int main(void) {
    printf("gcd(48, 18) = %d\\n", gcd(48, 18));
    return 0;
}`,
            },
          ],
          takeaways: [
            'Declare prototypes cleanly before main() or in headers.',
            'Mark file-local helper functions static to keep symbols clean.',
          ],
          starterCode: `#include <stdio.h>

// TODO: Declare prototype and implement int is_even(int n)

int main(void) {
    printf("Check evenness\\n");
    return 0;
}`,
          assignment: {
            title: 'Euclidean GCD & Math Helpers',
            prompt: 'Implement gcd(int a, int b) and lcm(int a, int b) with prototypes before main(), avoiding integer overflow by dividing before multiplying.',
          },
        },
      ],
      quiz: [
        {
          id: 'c-q2-1',
          type: 'mcq',
          topic: 'C Strings & Bounds',
          question: 'Why does `char buf[8]` safely hold at most 7 visible ASCII characters as a C string?',
          options: [
            'Index 0 is reserved for length',
            'One byte is required for the terminating \\0 null byte',
            'C reserves 1 byte for checksums',
            'Strings cannot have odd lengths',
          ],
          correctIndex: 1,
          explanation: 'C strings require a trailing \\0 byte to mark where the string ends.',
        },
        {
          id: 'c-q2-2',
          type: 'true_false',
          topic: 'C Arrays',
          question: 'When `int arr[10]` is passed to `void f(int arr[])`, `sizeof(arr)` inside `f` returns the full array byte size.',
          options: ['True', 'False'],
          correctIndex: 1,
          explanation: 'False! The array decays to a pointer `int *`, so sizeof(arr) returns pointer size—always pass length separately.',
        },
        {
          id: 'c-q2-3',
          type: 'short_answer',
          topic: 'C Strings & Bounds',
          question: 'Which standard C function safely formats into a fixed buffer while respecting buffer byte size?',
          acceptableAnswers: ['snprintf'],
          sampleAnswer: 'snprintf',
          explanation: 'snprintf(dst, sizeof(dst), ...) enforces the destination capacity and always null-terminates.',
        },
      ],
    },
    {
      id: 'c-ch3',
      number: '03',
      title: 'Pointers, Structures, Unions & Memory Management',
      level: 'Intermediate-Advanced',
      summary: 'Master pointer arithmetic, struct/union layouts, and safe malloc/calloc/realloc/free.',
      lessons: [
        {
          id: 'c-3-1',
          title: '10. Pointers',
          durationMinutes: 26,
          level: 'Intermediate',
          topicTag: 'C Pointers',
          summary: 'Manipulate addresses, const pointers, NULL checks, and pointer arithmetic within array bounds.',
          body: `Pointers are the heart of C: \`int *p = &x;\` holds the address of \`x\`, and \`*p\` accesses \`x\`. Incrementing a pointer \`p + 1\` advances by \`sizeof(*p)\` bytes automatically.\n\nGuard every pointer parameter against \`NULL\`, use \`const T *\` when a function only reads memory, and set freed pointers to \`NULL\` immediately so they can never be dereferenced again.`,
          codeExample: `#include <stdio.h>

void swap_ints(int *a, int *b) {
    if (!a || !b) return;
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x = 10, y = 25;
    swap_ints(&x, &y);
    printf("x=%d, y=%d\\n", x, y);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Const Pointer Traversal',
              code: `#include <stdio.h>

int main(void) {
    int vals[] = {5, 10, 15};
    const int *p = vals;
    for (size_t i = 0; i < 3; ++i) printf("%d ", *(p + i));
    printf("\\n");
    return 0;
}`,
            },
          ],
          takeaways: [
            'Check for NULL before dereferencing any pointer.',
            'Use const T * for read-only pointer inputs.',
          ],
          starterCode: `#include <stdio.h>

void min_max(const int *arr, size_t len, int *out_min, int *out_max) {
    // TODO: Write out_min and out_max via pointers safely
}

int main(void) {
    int a[] = {9, 2, 17, 4};
    int lo = 0, hi = 0;
    min_max(a, 4, &lo, &hi);
    printf("min=%d max=%d\\n", lo, hi);
    return 0;
}`,
          assignment: {
            title: 'Multi-Return Pointer Calculator',
            prompt: 'Implement min_max(const int *arr, size_t len, int *out_min, int *out_max) with NULL and len==0 guards.',
          },
        },
        {
          id: 'c-3-2',
          title: '11. Structures',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'C Structures',
          summary: 'Group related fields into structs, pass struct pointers (->), and define clean typedef records.',
          body: `A \`struct\` groups heterogeneous fields into a single logical record—for instance, representing a Student, Packet, or Course. Pass large structs by \`const struct Student *\` pointer and access fields cleanly with the arrow operator \`s->xp\` instead of copying the entire struct.`,
          codeExample: `#include <stdio.h>

typedef struct {
    char name[32];
    int lessons;
    double rating;
} Scholar;

void print_scholar(const Scholar *s) {
    if (!s) return;
    printf("%s | lessons=%d | rating=%.1f\\n", s->name, s->lessons, s->rating);
}

int main(void) {
    Scholar st = {"Kareem", 6, 94.5};
    print_scholar(&st);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Array of Structs Iteration',
              code: `#include <stdio.h>

typedef struct { const char *name; int score; } Result;

int main(void) {
    Result list[2] = {{"Quiz 1", 88}, {"Final", 95}};
    for (size_t i = 0; i < 2; ++i) {
        printf("%s -> %d\\n", list[i].name, list[i].score);
    }
    return 0;
}`,
            },
          ],
          takeaways: [
            'Use dot (.) on struct values and arrow (->) on struct pointers.',
            'Pass structs via const pointer to avoid copying bytes on the stack.',
          ],
          starterCode: `#include <stdio.h>

typedef struct {
    char title[32];
    int score;
} ExamRecord;

// TODO: Write print_record(const ExamRecord *r) and count passing (>=70)
int main(void) {
    ExamRecord e = {"C Basics", 85};
    printf("%s: %d\\n", e.title, e.score);
    return 0;
}`,
          assignment: {
            title: 'Student Struct Inventory',
            prompt: 'Define a typedef struct Course with title, chapters, and completed flag; store 3 courses and print completion stats.',
          },
        },
        {
          id: 'c-3-3',
          title: '12. Unions',
          durationMinutes: 22,
          level: 'Intermediate-Advanced',
          topicTag: 'C Unions',
          summary: 'Share memory slots safely across variants using tagged unions (enum + union inside a struct).',
          body: `Unlike a \`struct\` where every member gets its own offset, all members of a \`union\` overlap the **same** memory bytes—its size equals its largest member. Because reading the wrong union member produces garbage bytes, always wrap a \`union\` with an \`enum\` tag inside a struct (a **tagged union**).`,
          codeExample: `#include <stdio.h>

typedef enum { VAL_INT, VAL_FLOAT } ValueKind;

typedef struct {
    ValueKind kind;
    union {
        int i;
        double f;
    } as;
} Value;

int main(void) {
    Value v = {.kind = VAL_INT, .as.i = 42};
    if (v.kind == VAL_INT) printf("Integer value: %d\\n", v.as.i);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Tagged Union State Printer',
              code: `#include <stdio.h>

typedef enum { MSG_CODE, MSG_TEXT } MsgType;
typedef struct {
    MsgType type;
    union { int code; const char *text; } payload;
} Event;

int main(void) {
    Event ev = {.type = MSG_TEXT, .payload.text = "System Ready"};
    if (ev.type == MSG_TEXT) printf("Event: %s\\n", ev.payload.text);
    return 0;
}`,
            },
          ],
          takeaways: [
            'A union stores only one active member at a time in shared memory.',
            'Always pair a union with an enum tag so readers check which field is valid.',
          ],
          starterCode: `#include <stdio.h>

// TODO: Define a tagged union Result holding either int score or const char *error_msg
int main(void) {
    printf("Tagged union exercise\\n");
    return 0;
}`,
          assignment: {
            title: 'Tagged Union Result Wrapper',
            prompt: 'Create a Result tagged union supporting either numeric score or error string, and print both states via a print_result() helper.',
          },
        },
        {
          id: 'c-3-4',
          title: '13. Memory Management',
          durationMinutes: 28,
          level: 'Advanced',
          topicTag: 'C Heap Memory',
          summary: 'Allocate dynamically with malloc/calloc/realloc, check for NULL, and prevent leaks/double-frees.',
          body: `Dynamic heap allocation allows sizing buffers at runtime via \`malloc(bytes)\` or zero-initialized \`calloc(count, size)\` and resizing via a temporary \`void *tmp = realloc(ptr, new_bytes)\` so you never lose the original pointer if allocation fails.\n\n**Golden C Memory Rules**: (1) Always verify \`ptr != NULL\`, (2) Pair every allocation with exactly one \`free(ptr)\`, and (3) Set \`ptr = NULL;\` after freeing to eliminate use-after-free and double-free bugs.`,
          codeExample: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 4;
    int *arr = calloc(n, sizeof(int));
    if (!arr) return 1;

    for (size_t i = 0; i < n; ++i) arr[i] = (int)(i + 1) * 10;
    for (size_t i = 0; i < n; ++i) printf("%d ", arr[i]);
    printf("\\n");

    free(arr);
    arr = NULL;
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Safe realloc Pattern with Temporary Pointer',
              code: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *buf = malloc(2 * sizeof(int));
    if (!buf) return 1;
    buf[0] = 11; buf[1] = 22;

    int *tmp = realloc(buf, 4 * sizeof(int));
    if (!tmp) { free(buf); return 1; }
    buf = tmp;
    buf[2] = 33; buf[3] = 44;

    for (size_t i = 0; i < 4; ++i) printf("%d ", buf[i]);
    printf("\\n");
    free(buf);
    buf = NULL;
    return 0;
}`,
            },
          ],
          takeaways: [
            'calloc(n, size) zero-initializes memory; malloc leaves memory uninitialized.',
            'Assign realloc to a temp pointer first so original memory is not leaked on OOM.',
            'Set pointers to NULL right after free() to prevent use-after-free.',
          ],
          starterCode: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 5;
    int *scores = calloc(n, sizeof(int));
    if (!scores) return 1;
    // TODO: Fill scores, print average, free(scores), and set scores = NULL
    free(scores);
    scores = NULL;
    return 0;
}`,
          assignment: {
            title: 'Dynamic Buffer Grow & Cleanup',
            prompt: 'Allocate a dynamic int array of size 3 with calloc, grow it to 6 via safe realloc(tmp), fill squares, print them, and free cleanly.',
          },
        },
      ],
      quiz: [
        {
          id: 'c-q3-1',
          type: 'mcq',
          topic: 'C Heap Memory',
          question: 'Which allocation function automatically initializes every allocated byte to zero?',
          options: ['malloc()', 'calloc()', 'realloc()', 'alloca()'],
          correctIndex: 1,
          explanation: 'calloc(count, size) returns zero-initialized heap memory.',
        },
        {
          id: 'c-q3-2',
          type: 'true_false',
          topic: 'C Unions',
          question: 'A C `union` shares the same overlapping memory bytes across all of its fields.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Only one union field should be read at a time, tracked by an enum tag.',
        },
        {
          id: 'c-q3-3',
          type: 'short_answer',
          topic: 'C Heap Memory',
          question: 'What value should you immediately assign to a pointer after calling `free(ptr)`?',
          acceptableAnswers: ['NULL', 'null'],
          sampleAnswer: 'NULL',
          explanation: 'Setting ptr = NULL prevents accidental double-free or use-after-free.',
        },
      ],
    },
    {
      id: 'c-ch4',
      number: '04',
      title: 'File Handling, Advanced C & Systems Projects',
      level: 'Advanced',
      summary: 'Read/write files safely, master function pointers and preprocessor guards, and build C projects.',
      lessons: [
        {
          id: 'c-4-1',
          title: '14. File Handling',
          durationMinutes: 24,
          level: 'Intermediate',
          topicTag: 'C File I/O',
          summary: 'Open streams with fopen(), verify NULL, read safely with fgets(), and close with fclose().',
          body: `Standard C file I/O operates through \`FILE *\` pointers from \`<stdio.h>\`. Always check \`FILE *fp = fopen(path, "r"); if (!fp) { ... }\`, read text lines safely with \`fgets\`, and always close the handle with \`fclose(fp)\`.\n\nNotice \`tmpfile()\` creates an automatically removed temporary \`FILE *\` ideal for unit testing file pipelines cleanly.`,
          codeExample: `#include <stdio.h>

int main(void) {
    FILE *fp = tmpfile();
    if (!fp) return 1;

    fprintf(fp, "Lesson 14: C File Streams\\nVerified OK\\n");
    rewind(fp);

    char line[128];
    while (fgets(line, sizeof(line), fp) != NULL) {
        printf("Read -> %s", line);
    }
    fclose(fp);
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Safe Line-by-Line tmpfile Reader',
              code: `#include <stdio.h>

int main(void) {
    FILE *fp = tmpfile();
    if (!fp) return 1;
    fprintf(fp, "record_1=92\\nrecord_2=88\\n");
    rewind(fp);
    char buf[64];
    while (fgets(buf, sizeof(buf), fp)) printf("%s", buf);
    fclose(fp);
    return 0;
}`,
            },
          ],
          takeaways: [
            'Always check fopen() / tmpfile() against NULL before reading or writing.',
            'Use fgets() instead of gets() to guarantee line reads never overflow the buffer.',
          ],
          starterCode: `#include <stdio.h>

int main(void) {
    FILE *fp = tmpfile();
    if (!fp) return 1;
    // TODO: Write 3 log lines with fprintf, rewind(fp), and count lines with fgets
    fclose(fp);
    return 0;
}`,
          assignment: {
            title: 'Stream Line & Keyword Counter',
            prompt: 'Write structured lines to a tmpfile() stream, rewind, read with fgets, and count lines starting with "OK".',
          },
        },
        {
          id: 'c-4-2',
          title: '15. Advanced C',
          durationMinutes: 28,
          level: 'Advanced',
          topicTag: 'Advanced C11',
          summary: 'Master function pointers, standard qsort comparators, integer overflow guards, and defensive C.',
          body: `Advanced systems C relies on **function pointers** for callbacks and generic library algorithms like \`qsort\` and \`bsearch\`, alongside **overflow-checked arithmetic** and **static assertions** (\`_Static_assert\`).\n\nWhen writing a \`qsort\` comparator, subtract using careful comparisons (\`(a > b) - (a < b)\`) rather than \`a - b\` to avoid signed integer overflow on extreme values.`,
          codeExample: `#include <stdio.h>
#include <stdlib.h>

static int cmp_asc(const void *pa, const void *pb) {
    int a = *(const int *)pa;
    int b = *(const int *)pb;
    return (a > b) - (a < b);
}

int main(void) {
    int nums[] = {42, 7, 99, 13, 28};
    size_t n = sizeof(nums) / sizeof(nums[0]);
    qsort(nums, n, sizeof(int), cmp_asc);
    for (size_t i = 0; i < n; ++i) printf("%d ", nums[i]);
    printf("\\n");
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Function Pointer Strategy Dispatch',
              code: `#include <stdio.h>

int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }

int apply(int (*op)(int, int), int x, int y) { return op(x, y); }

int main(void) {
    printf("add=%d, mul=%d\\n", apply(add, 6, 7), apply(mul, 6, 7));
    return 0;
}`,
            },
          ],
          takeaways: [
            'Write qsort comparators using (a > b) - (a < b) to avoid signed overflow bugs.',
            'Function pointers enable clean callbacks and plugin architectures in pure C.',
          ],
          starterCode: `#include <stdio.h>
#include <stdlib.h>

// TODO: Sort descending using qsort and a safe comparator
int main(void) {
    int scores[] = {71, 95, 64, 88};
    return 0;
}`,
          assignment: {
            title: 'Overflow-Safe qsort & Binary Search',
            prompt: 'Sort an array of integers using qsort with an overflow-safe comparator, then locate a target value with bsearch.',
          },
        },
        {
          id: 'c-4-3',
          title: '16. Practical Projects',
          durationMinutes: 30,
          level: 'Advanced',
          topicTag: 'C Systems Projects',
          summary: 'Build a leak-free Dynamic Gradebook & Singly Linked List Engine combining structs, heap, and sorting.',
          body: `Your C capstone integrates structs, dynamic memory management, defensive bounds checking, and clean teardown into a single leak-free systems utility: a **Dynamic Record Engine & Linked List**.\n\nEvery allocated node is cleanly visited and freed before \`main()\` exits so memory usage stays constant and predictable.`,
          codeExample: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

static Node *push_front(Node *head, int val) {
    Node *node = malloc(sizeof(Node));
    if (!node) return head;
    node->value = val;
    node->next = head;
    return node;
}

int main(void) {
    Node *head = NULL;
    head = push_front(head, 30);
    head = push_front(head, 20);
    head = push_front(head, 10);

    for (Node *cur = head; cur != NULL; cur = cur->next) printf("%d -> ", cur->value);
    printf("NULL\\n");

    while (head) { Node *nxt = head->next; free(head); head = nxt; }
    return 0;
}`,
          practicalExamples: [
            {
              title: 'Leak-Free Linked List Construction & Free',
              code: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int id; struct Node *next; } Node;

int main(void) {
    Node *n1 = malloc(sizeof(Node));
    Node *n2 = malloc(sizeof(Node));
    if (!n1 || !n2) { free(n1); free(n2); return 1; }
    n1->id = 1; n1->next = n2;
    n2->id = 2; n2->next = NULL;

    for (Node *p = n1; p; p = p->next) printf("Node #%d\\n", p->id);
    while (n1) { Node *nxt = n1->next; free(n1); n1 = nxt; }
    return 0;
}`,
            },
          ],
          takeaways: [
            'Save `Node *nxt = cur->next` before calling `free(cur)` during linked-list teardown.',
            'Combine structs, dynamic allocation, and defensive checks into clean modular C.',
          ],
          starterCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int score; struct Node *next; } Node;
// TODO: Insert 3 nodes, compute their sum, and free every node safely

int main(void) {
    return 0;
}`,
          assignment: {
            title: 'Capstone: Dynamic List Aggregator',
            prompt: 'Build a singly linked list of 4 student scores, print the total & maximum score, and free all nodes without leaks.',
          },
        },
      ],
      quiz: [
        {
          id: 'c-q4-1',
          type: 'mcq',
          topic: 'Advanced C11',
          question: 'Why should an integer `qsort` comparator return `(a > b) - (a < b)` instead of `a - b`?',
          options: [
            'a - b can trigger signed integer overflow on extreme values like INT_MIN - INT_MAX',
            'Subtraction does not compile in C11',
            'qsort only sorts strings',
            'Division is faster than subtraction',
          ],
          correctIndex: 0,
          explanation: 'Signed subtraction overflows undefinedly on extreme values; comparison subtraction never overflows.',
        },
        {
          id: 'c-q4-2',
          type: 'true_false',
          topic: 'C Systems Projects',
          question: 'When freeing a linked list node `cur`, you must save `cur->next` BEFORE calling `free(cur)`.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'True! Reading `cur->next` after `free(cur)` is a use-after-free bug.',
        },
        {
          id: 'c-q4-3',
          type: 'short_answer',
          topic: 'C File I/O',
          question: 'Which stdio function closes an open `FILE *` stream cleanly?',
          acceptableAnswers: ['fclose', 'fclose()'],
          sampleAnswer: 'fclose',
          explanation: 'fclose(fp) flushes buffered writes and releases the OS file descriptor.',
        },
      ],
    },
  ],
  finalExam: {
    title: 'C Programming Academy — Final Examination',
    durationMinutes: 25,
    passPercentage: 70,
    questions: [
      {
        id: 'c-f-1',
        type: 'mcq',
        topic: 'C Strings & Bounds',
        question: 'Which standard C function avoids buffer overflow when formatting strings into fixed char arrays?',
        options: ['gets()', 'strcpy()', 'snprintf()', 'sprintf()'],
        correctIndex: 2,
        explanation: 'snprintf enforces the destination buffer capacity and guarantees null-termination.',
      },
      {
        id: 'c-f-2',
        type: 'true_false',
        topic: 'C Heap Memory',
        question: 'Calling `free(ptr)` twice on the same non-NULL heap address causes undefined behavior.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True! Always set ptr = NULL right after free(ptr).',
      },
      {
        id: 'c-f-3',
        type: 'mcq',
        topic: 'C Unions',
        question: 'How should a C `union` safely track which member currently holds valid data?',
        options: [
          'Wrap it with an enum tag inside a struct',
          'Never initialize it',
          'Use strlen() on the union',
          'Cast it to float*',
        ],
        correctIndex: 0,
        explanation: 'A tagged union pairs an enum discriminant with the union inside a struct.',
      },
      {
        id: 'c-f-4',
        type: 'short_answer',
        topic: 'C I/O & Format Safety',
        question: 'Which format specifier prints `size_t` portably in `printf`?',
        acceptableAnswers: ['%zu'],
        sampleAnswer: '%zu',
        explanation: '%zu is the standard C99/C11 specifier for size_t.',
      },
      {
        id: 'c-f-5',
        type: 'mcq',
        topic: 'C Arrays',
        question: 'Why must C functions accepting `int *arr` also accept `size_t len`?',
        options: [
          'Arrays decay to pointers when passed, losing sizeof element count',
          'sizeof(int) changes per function',
          'C requires at least two arguments',
          'For faster GPU upload',
        ],
        correctIndex: 0,
        explanation: 'Passed arrays decay into pointers, so array length must be passed explicitly.',
      },
    ],
    codingChallenge: {
      title: 'Practical C11 Challenge: Pointer Min/Max & Sum',
      language: 'c',
      topic: 'C Pointers',
      prompt:
        'Implement a C11 program computing the sum and maximum of {14, 29, 8, 42, 19} via a function taking `const int *arr, size_t len` and outputting:\nSum: 112\nMax: 42',
      starterCode: `#include <stdio.h>

void analyze(const int *arr, size_t len, int *out_sum, int *out_max) {
    // TODO: Null-safe computation of sum and max
}

int main(void) {
    int data[] = {14, 29, 8, 42, 19};
    int sum = 0, hi = 0;
    analyze(data, 5, &sum, &hi);
    printf("Sum: %d\\nMax: %d\\n", sum, hi);
    return 0;
}`,
      expectedOutputHint: 'Sum: 112\nMax: 42',
      solutionOutline:
        'Check if (!arr || len == 0 || !out_sum || !out_max) return; initialize total = 0 and best = arr[0], loop i from 0 to len - 1, then assign *out_sum and *out_max.',
    },
  },
};
