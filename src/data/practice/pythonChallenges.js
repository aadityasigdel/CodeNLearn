// Structured Python practice challenges (Phase 4B). Content is decoupled from UI (PR-04 / ADR-004).
// Tests are visible to learners and run in the browser; they are not a secure grader.

export const pythonChallenges = [
    {
        id: "py-sum-list",
        title: "Sum a List",
        difficulty: "Beginner",
        functionName: "sum_list",
        description: "Write a function sum_list(numbers) that returns the sum of all numbers in the list. An empty list should return 0.",
        starterCode: "def sum_list(numbers):\n    # Your code here\n    pass\n",
        referenceSolution: "def sum_list(numbers):\n    return sum(numbers)\n",
        hints: [
            "Start with total = 0.",
            "Use a for loop to add each number to total.",
        ],
        explanation: "Accumulate a running total in a loop, or call sum(numbers). Both return 0 for an empty list.",
        tests: [
            { name: "Adds positive numbers", args: [[1, 2, 3]], expected: 6 },
            { name: "Handles negatives", args: [[-1, 5, -4]], expected: 0 },
            { name: "Empty list returns 0", args: [[]], expected: 0 },
        ],
    },
    {
        id: "py-reverse-string",
        title: "Reverse a String",
        difficulty: "Beginner",
        functionName: "reverse_string",
        description: "Write a function reverse_string(text) that returns the characters of text in reverse order.",
        starterCode: "def reverse_string(text):\n    # Your code here\n    pass\n",
        referenceSolution: "def reverse_string(text):\n    return text[::-1]\n",
        hints: [
            "Strings support slicing: text[start:stop:step].",
            "A step of -1 walks the string backwards.",
        ],
        explanation: "text[::-1] slices the whole string with a step of -1, which reverses it.",
        tests: [
            { name: "Reverses a word", args: ["hello"], expected: "olleh" },
            { name: "Single character", args: ["a"], expected: "a" },
            { name: "Empty string", args: [""], expected: "" },
        ],
    },
    {
        id: "py-is-palindrome",
        title: "Palindrome Check",
        difficulty: "Easy",
        functionName: "is_palindrome",
        description: "Write a function is_palindrome(text) that returns True if text reads the same forwards and backwards, ignoring letter case, and False otherwise.",
        starterCode: "def is_palindrome(text):\n    # Your code here\n    pass\n",
        referenceSolution: "def is_palindrome(text):\n    normalized = text.lower()\n    return normalized == normalized[::-1]\n",
        hints: [
            "Convert to lower case first with text.lower().",
            "Compare the string with its reversed version.",
        ],
        explanation: "Normalise the case and compare with the reversed string: t = text.lower(); return t == t[::-1].",
        tests: [
            { name: "Simple palindrome", args: ["level"], expected: true },
            { name: "Ignores case", args: ["Racecar"], expected: true },
            { name: "Not a palindrome", args: ["hello"], expected: false },
        ],
    },
];
