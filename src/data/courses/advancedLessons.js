export const ADVANCED_COURSE_ADDITIONS = {
    javascript: {
        lessons: [
            {
                schemaVersion: 1,
                id: "js-05-async",
                courseId: "javascript",
                order: 5,
                slug: "js-async-promises",
                title: "Lesson 5: Promises & Async/Await",
                estimatedMinutes: 16,
                objectives: [
                    "Handle asynchronous operations with Promises and async/await.",
                    "Catch rejected promises with try/catch.",
                    "Run independent async tasks concurrently with Promise.all.",
                ],
                prerequisites: [],
                quizId: "quiz-js-05",
                nextSlug: "js-async-quiz",
                nextLabel: "Take Async Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "Modern JavaScript uses Promises and async/await to coordinate network requests, timers, and file I/O without blocking the UI thread.",
                    },
                    {
                        type: "code",
                        language: "javascript",
                        caption: "Concurrent async/await with Promise.all",
                        code: `async function loadDashboard() {
  try {
    const [user, stats] = await Promise.all([
      Promise.resolve({ name: "Ada" }),
      Promise.resolve({ solved: 12 }),
    ]);
    return { user, stats };
  } catch (err) {
    console.error("Failed to load:", err);
    throw err;
  }
}`,
                    },
                ],
            },
            {
                schemaVersion: 1,
                id: "js-06-errors-modules",
                courseId: "javascript",
                order: 6,
                slug: "js-errors-modules",
                title: "Lesson 6: ES Modules & Error Handling",
                estimatedMinutes: 14,
                objectives: [
                    "Organize code using named and default ES module exports.",
                    "Throw and catch custom Error subclasses with clear messages.",
                ],
                prerequisites: ["js-05-async"],
                quizId: "quiz-js-06",
                nextSlug: "js-errors-quiz",
                nextLabel: "Take Modules Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "ES modules keep files focused and reusable, while explicit Error subclasses make debugging predictable.",
                    },
                    {
                        type: "code",
                        language: "javascript",
                        caption: "Custom error class",
                        code: `class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ValidationError("Port must be between 1 and 65535");
  }
  return port;
}`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-js-05",
                courseId: "javascript",
                lessonId: "js-05-async",
                slug: "js-async-quiz",
                title: "Lesson 5: Promises & Async/Await Quiz",
                passingScore: 70,
                nextLessonSlug: "js-errors-modules",
                nextLessonLabel: "Next: ES Modules & Errors",
                questions: [
                    {
                        id: "q-js-05-1",
                        prompt: "What does `Promise.all([p1, p2])` return?",
                        options: [
                            "The first promise to settle only",
                            "A Promise that resolves with an array of all results, or rejects if any rejects",
                            "An synchronous array",
                            "A boolean",
                        ],
                        correctIndex: 1,
                        explanation: "Promise.all waits for all promises to fulfill and rejects immediately if any promise rejects.",
                    },
                ],
            },
            {
                schemaVersion: 1,
                id: "quiz-js-06",
                courseId: "javascript",
                lessonId: "js-06-errors-modules",
                slug: "js-errors-quiz",
                title: "Lesson 6: ES Modules & Error Handling Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-js-06-1",
                        prompt: "Why extend `Error` when creating custom error classes?",
                        options: [
                            "So `instanceof Error` and stack traces work properly",
                            "To bypass try/catch blocks",
                            "To make the code run synchronously",
                            "JavaScript requires it for all classes",
                        ],
                        correctIndex: 0,
                        explanation: "Extending Error preserves stack traces and lets callers check `err instanceof ValidationError`.",
                    },
                ],
            },
        ],
    },
    typescript: {
        lessons: [
            {
                schemaVersion: 1,
                id: "ts-05-generics",
                courseId: "typescript",
                order: 5,
                slug: "ts-generics-utilities",
                title: "Lesson 5: Generics & Utility Types",
                estimatedMinutes: 16,
                objectives: [
                    "Write reusable generic functions and interfaces.",
                    "Use built-in utility types like Partial<T>, Pick<T, K>, and Record<K, V>.",
                ],
                prerequisites: [],
                quizId: "quiz-ts-05",
                nextSlug: "ts-generics-quiz",
                nextLabel: "Take Generics Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "Generics let you write type-safe functions and data structures that work across many types without losing type information.",
                    },
                    {
                        type: "code",
                        language: "typescript",
                        caption: "Generic wrapper and Partial<T>",
                        code: `interface ApiResponse<T> {
  data: T;
  ok: boolean;
}

function wrap<T>(data: T): ApiResponse<T> {
  return { data, ok: true };
}`,
                    },
                ],
            },
            {
                schemaVersion: 1,
                id: "ts-06-narrowing",
                courseId: "typescript",
                order: 6,
                slug: "ts-narrowing-unions",
                title: "Lesson 6: Narrowing & Discriminated Unions",
                estimatedMinutes: 15,
                objectives: [
                    "Model state machines with discriminated unions.",
                    "Use exhaustiveness checks so every union case is handled.",
                ],
                prerequisites: ["ts-05-generics"],
                quizId: "quiz-ts-06",
                nextSlug: "ts-narrowing-quiz",
                nextLabel: "Take Narrowing Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "Discriminated unions pair a literal tag property with type narrowing so the compiler verifies every branch.",
                    },
                    {
                        type: "code",
                        language: "typescript",
                        caption: "Discriminated union",
                        code: `type Result =
  | { status: "ok"; value: number }
  | { status: "error"; message: string };

function formatResult(res: Result): string {
  if (res.status === "ok") return String(res.value);
  return res.message;
}`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-ts-05",
                courseId: "typescript",
                lessonId: "ts-05-generics",
                slug: "ts-generics-quiz",
                title: "Lesson 5: Generics & Utility Types Quiz",
                passingScore: 70,
                nextLessonSlug: "ts-narrowing-unions",
                nextLessonLabel: "Next: Narrowing & Unions",
                questions: [
                    {
                        id: "q-ts-05-1",
                        prompt: "What does `Partial<User>` do in TypeScript?",
                        options: [
                            "Removes all properties from User",
                            "Makes all properties of User optional",
                            "Makes all properties of User readonly",
                            "Converts User to a union",
                        ],
                        correctIndex: 1,
                        explanation: "Partial<T> constructs a type with all properties of T set to optional.",
                    },
                ],
            },
            {
                schemaVersion: 1,
                id: "quiz-ts-06",
                courseId: "typescript",
                lessonId: "ts-06-narrowing",
                slug: "ts-narrowing-quiz",
                title: "Lesson 6: Narrowing & Discriminated Unions Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-ts-06-1",
                        prompt: "What makes a union a 'discriminated union'?",
                        options: [
                            "It uses `any`",
                            "Each member shares a common literal property (e.g. `status` or `kind`)",
                            "It has at least 5 members",
                            "It only contains primitives",
                        ],
                        correctIndex: 1,
                        explanation: "A shared literal discriminant property lets TypeScript narrow the union safely in if/switch blocks.",
                    },
                ],
            },
        ],
    },
    csharp: {
        lessons: [
            {
                schemaVersion: 1,
                id: "cs-05-linq",
                courseId: "csharp",
                order: 5,
                slug: "cs-linq",
                title: "Lesson 5: LINQ & Collections",
                estimatedMinutes: 15,
                objectives: [
                    "Filter, project, and aggregate collections using LINQ.",
                    "Understand deferred execution with Where and Select.",
                ],
                prerequisites: [],
                quizId: "quiz-cs-05",
                nextSlug: "cs-linq-quiz",
                nextLabel: "Take LINQ Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "LINQ (Language Integrated Query) provides a declarative way to query and transform collections in C#.",
                    },
                    {
                        type: "code",
                        language: "csharp",
                        caption: "Filtering and projecting with LINQ",
                        code: `var scores = new[] { 45, 82, 91, 67, 95 };
var top = scores.Where(s => s >= 80).OrderByDescending(s => s).ToList();`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-cs-05",
                courseId: "csharp",
                lessonId: "cs-05-linq",
                slug: "cs-linq-quiz",
                title: "Lesson 5: LINQ & Collections Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-cs-05-1",
                        prompt: "Which LINQ method transforms each element of a sequence into a new form?",
                        options: ["Where", "Select", "Any", "FirstOrDefault"],
                        correctIndex: 1,
                        explanation: "Select projects each element of a sequence into a new value (like map in JS).",
                    },
                ],
            },
        ],
    },
    cpp: {
        lessons: [
            {
                schemaVersion: 1,
                id: "cpp-05-raii",
                courseId: "cpp",
                order: 5,
                slug: "cpp-raii-smart-pointers",
                title: "Lesson 5: RAII & Smart Pointers",
                estimatedMinutes: 18,
                objectives: [
                    "Manage memory safely using RAII and std::unique_ptr.",
                    "Avoid manual new/delete leaks.",
                ],
                prerequisites: [],
                quizId: "quiz-cpp-05",
                nextSlug: "cpp-raii-quiz",
                nextLabel: "Take RAII Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "Modern C++ ties resource lifetimes to object lifetimes (RAII). Smart pointers like std::unique_ptr automatically free memory when leaving scope.",
                    },
                    {
                        type: "code",
                        language: "cpp",
                        caption: "Using std::make_unique",
                        code: `#include <memory>
#include <iostream>

int main() {
    auto ptr = std::make_unique<int>(42);
    std::cout << *ptr << "\\n";
    return 0;
}`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-cpp-05",
                courseId: "cpp",
                lessonId: "cpp-05-raii",
                slug: "cpp-raii-quiz",
                title: "Lesson 5: RAII & Smart Pointers Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-cpp-05-1",
                        prompt: "Which smart pointer represents exclusive ownership of a heap-allocated object?",
                        options: ["std::shared_ptr", "std::unique_ptr", "std::weak_ptr", "void*"],
                        correctIndex: 1,
                        explanation: "std::unique_ptr enforces single ownership and frees the resource when destroyed.",
                    },
                ],
            },
        ],
    },
    lua: {
        lessons: [
            {
                schemaVersion: 1,
                id: "lua-05-metatables",
                courseId: "lua",
                order: 5,
                slug: "lua-metatables",
                title: "Lesson 5: Tables & Metatables",
                estimatedMinutes: 15,
                objectives: [
                    "Customize table behavior using metatables and __index.",
                    "Implement lightweight prototypes/classes in Lua.",
                ],
                prerequisites: [],
                quizId: "quiz-lua-05",
                nextSlug: "lua-metatables-quiz",
                nextLabel: "Take Metatables Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "Metatables let you define fallback lookups (__index), operator overloading, and object-oriented patterns in Lua.",
                    },
                    {
                        type: "code",
                        language: "lua",
                        caption: "Prototype lookup with __index",
                        code: `local Animal = {}
Animal.__index = Animal

function Animal.new(name)
  return setmetatable({ name = name }, Animal)
end

function Animal:speak()
  print(self.name .. " makes a sound")
end`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-lua-05",
                courseId: "lua",
                lessonId: "lua-05-metatables",
                slug: "lua-metatables-quiz",
                title: "Lesson 5: Tables & Metatables Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-lua-05-1",
                        prompt: "Which metamethod is consulted when a key is missing from a Lua table?",
                        options: ["__add", "__index", "__call", "__tostring"],
                        correctIndex: 1,
                        explanation: "__index defines fallback key lookup for tables.",
                    },
                ],
            },
        ],
    },
    sql: {
        lessons: [
            {
                schemaVersion: 1,
                id: "sql-05-window-ctes",
                courseId: "sql",
                order: 5,
                slug: "sql-window-ctes",
                title: "Lesson 5: CTEs & Window Functions",
                estimatedMinutes: 17,
                objectives: [
                    "Structure complex queries cleanly with Common Table Expressions (WITH).",
                    "Rank and aggregate rows without collapsing them using OVER (...).",
                ],
                prerequisites: [],
                quizId: "quiz-sql-05",
                nextSlug: "sql-window-quiz",
                nextLabel: "Take SQL Advanced Quiz",
                blocks: [
                    {
                        type: "paragraph",
                        text: "CTEs make multi-step SQL readable, while window functions compute rankings and running totals across partitions.",
                    },
                    {
                        type: "code",
                        language: "sql",
                        caption: "Ranking leaderboard scores with ROW_NUMBER()",
                        code: `WITH ranked AS (
  SELECT username, score,
         ROW_NUMBER() OVER (ORDER BY score DESC) AS rank
  FROM users
)
SELECT * FROM ranked WHERE rank <= 10;`,
                    },
                ],
            },
        ],
        quizzes: [
            {
                schemaVersion: 1,
                id: "quiz-sql-05",
                courseId: "sql",
                lessonId: "sql-05-window-ctes",
                slug: "sql-window-quiz",
                title: "Lesson 5: CTEs & Window Functions Quiz",
                passingScore: 70,
                nextLessonSlug: null,
                nextLessonLabel: null,
                questions: [
                    {
                        id: "q-sql-05-1",
                        prompt: "What keyword introduces a Common Table Expression (CTE) in SQL?",
                        options: ["DEFINE", "WITH", "TEMP", "OVER"],
                        correctIndex: 1,
                        explanation: "WITH <name> AS (...) defines a CTE for the duration of the query.",
                    },
                ],
            },
        ],
    },
};
