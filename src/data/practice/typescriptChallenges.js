// Structured TypeScript practice challenges (Phase 4C). Content is decoupled from UI (PR-04 / ADR-004).
// Code is transpiled in the browser (types are erased) and then run by the JavaScript runner.
// Only syntax errors are reported; full type checking is not performed. Tests are visible to learners.

export const typescriptChallenges = [
    {
        id: "ts-sum-array",
        title: "Sum an Array (Typed)",
        difficulty: "Beginner",
        functionName: "sumArray",
        description: "Write a typed function sumArray(numbers: number[]): number that returns the sum of all numbers. An empty array should return 0.",
        starterCode: "function sumArray(numbers: number[]): number {\n    // Your code here\n    return 0;\n}\n",
        referenceSolution: "function sumArray(numbers: number[]): number { return numbers.reduce((total, number) => total + number, 0); }",
        hints: [
            "Declare let total: number = 0 and add each value in a loop.",
            "reduce<number> with an initial value of 0 also works.",
        ],
        explanation: "numbers.reduce((total, n) => total + n, 0) sums the array; the type annotations document the contract and are erased when the code runs.",
        tests: [
            { name: "Adds positive numbers", args: [[1, 2, 3]], expected: 6 },
            { name: "Handles negatives", args: [[-1, 5, -4]], expected: 0 },
            { name: "Empty array returns 0", args: [[]], expected: 0 },
        ],
    },
    {
        id: "ts-reverse-string",
        title: "Reverse a String (Typed)",
        difficulty: "Beginner",
        functionName: "reverseString",
        description: "Write a typed function reverseString(text: string): string that returns the characters of text in reverse order.",
        starterCode: "function reverseString(text: string): string {\n    // Your code here\n    return text;\n}\n",
        referenceSolution: 'function reverseString(text: string): string { return text.split("").reverse().join(""); }',
        hints: [
            "Split into characters, reverse the array, then join it back.",
        ],
        explanation: "text.split(\"\").reverse().join(\"\") reverses the characters. The string annotations are erased at runtime.",
        tests: [
            { name: "Reverses a word", args: ["hello"], expected: "olleh" },
            { name: "Single character", args: ["a"], expected: "a" },
            { name: "Empty string", args: [""], expected: "" },
        ],
    },
    {
        id: "ts-is-palindrome",
        title: "Palindrome Check (Typed)",
        difficulty: "Easy",
        functionName: "isPalindrome",
        description: "Write a typed function isPalindrome(text: string): boolean that returns true if text reads the same forwards and backwards, ignoring letter case.",
        starterCode: "function isPalindrome(text: string): boolean {\n    // Your code here\n    return false;\n}\n",
        referenceSolution: 'function isPalindrome(text: string): boolean { const normalized = text.toLowerCase(); return normalized === normalized.split("").reverse().join(""); }',
        hints: [
            "Lower-case the string first.",
            "Compare it with its reversed version.",
        ],
        explanation: "const t: string = text.toLowerCase(); return t === t.split(\"\").reverse().join(\"\");",
        tests: [
            { name: "Simple palindrome", args: ["level"], expected: true },
            { name: "Ignores case", args: ["Racecar"], expected: true },
            { name: "Not a palindrome", args: ["hello"], expected: false },
        ],
    },
];
