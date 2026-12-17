// Structured JavaScript practice challenges (Phase 4A).
// Content lives here, decoupled from UI (PR-04 / ADR-004). Tests are visible to learners.

export const jsChallenges = [
    {
        id: "js-sum-array",
        title: "Sum an Array",
        difficulty: "Beginner",
        functionName: "sumArray",
        description: "Write a function sumArray(numbers) that returns the sum of all numbers in the array. An empty array should return 0.",
        starterCode: "function sumArray(numbers) {\n    // Your code here\n}\n",
        referenceSolution: "function sumArray(numbers) { return numbers.reduce((total, number) => total + number, 0); }",
        hints: [
            "Start with a variable total = 0.",
            "Loop through the array and add each value to total.",
        ],
        explanation: "Accumulate a running total while iterating, e.g. numbers.reduce((total, n) => total + n, 0). The initial value 0 also handles the empty array.",
        tests: [
            { name: "Adds positive numbers", args: [[1, 2, 3]], expected: 6 },
            { name: "Handles negatives", args: [[-1, 5, -4]], expected: 0 },
            { name: "Empty array returns 0", args: [[]], expected: 0 },
        ],
    },
    {
        id: "js-reverse-string",
        title: "Reverse a String",
        difficulty: "Beginner",
        functionName: "reverseString",
        description: "Write a function reverseString(text) that returns the characters of text in reverse order.",
        starterCode: "function reverseString(text) {\n    // Your code here\n}\n",
        referenceSolution: 'function reverseString(text) { return text.split("").reverse().join(""); }',
        hints: [
            "Strings can be split into an array of characters with split(\"\").",
            "Arrays have a reverse() method, and join(\"\") rebuilds a string.",
        ],
        explanation: "text.split(\"\").reverse().join(\"\") splits into characters, reverses them, and joins them back together.",
        tests: [
            { name: "Reverses a word", args: ["hello"], expected: "olleh" },
            { name: "Single character", args: ["a"], expected: "a" },
            { name: "Empty string", args: [""], expected: "" },
        ],
    },
    {
        id: "js-is-palindrome",
        title: "Palindrome Check",
        difficulty: "Easy",
        functionName: "isPalindrome",
        description: "Write a function isPalindrome(text) that returns true if text reads the same forwards and backwards, ignoring letter case, and false otherwise.",
        starterCode: "function isPalindrome(text) {\n    // Your code here\n}\n",
        referenceSolution: 'function isPalindrome(text) { const normalized = text.toLowerCase(); return normalized === normalized.split("").reverse().join(""); }',
        hints: [
            "Convert to lower case first with toLowerCase().",
            "Compare the string with its reversed version.",
        ],
        explanation: "Normalise the case, reverse the string, and compare: const t = text.toLowerCase(); return t === t.split(\"\").reverse().join(\"\");",
        tests: [
            { name: "Simple palindrome", args: ["level"], expected: true },
            { name: "Ignores case", args: ["Racecar"], expected: true },
            { name: "Not a palindrome", args: ["hello"], expected: false },
        ],
    },
];

export function getJsChallengeById(id) {
    return jsChallenges.find((challenge) => challenge.id === id) || null;
}
