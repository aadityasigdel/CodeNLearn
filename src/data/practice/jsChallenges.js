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
    {
        id: "js-find-max",
        title: "Find Maximum Number",
        difficulty: "Beginner",
        functionName: "findMax",
        description: "Write a function findMax(numbers) that returns the largest number in a non-empty array.",
        starterCode: "function findMax(numbers) {\n    // Your code here\n}\n",
        referenceSolution: "function findMax(numbers) { return Math.max(...numbers); }",
        hints: [
            "Track the largest number seen so far, starting at numbers[0].",
            "Or spread the array into Math.max(...numbers).",
        ],
        explanation: "Math.max(...numbers) or a single linear scan starting at numbers[0] finds the maximum in O(n) time.",
        tests: [
            { name: "Positive integers", args: [[3, 9, 2, 7]], expected: 9 },
            { name: "All negative numbers", args: [[-10, -3, -25]], expected: -3 },
            { name: "Single element", args: [[42]], expected: 42 },
        ],
    },
    {
        id: "js-count-vowels",
        title: "Count Vowels",
        difficulty: "Beginner",
        functionName: "countVowels",
        description: "Write a function countVowels(text) that counts how many vowels (a, e, i, o, u, case-insensitive) appear in text.",
        starterCode: "function countVowels(text) {\n    // Your code here\n}\n",
        referenceSolution: 'function countVowels(text) { let count = 0; for (const ch of text.toLowerCase()) { if ("aeiou".includes(ch)) count += 1; } return count; }',
        hints: [
            "Convert text to lower case first.",
            "Check each character against 'aeiou'.",
        ],
        explanation: "Iterate over text.toLowerCase() and increment a counter whenever 'aeiou'.includes(ch) is true.",
        tests: [
            { name: "Mixed case", args: ["Code N Learn"], expected: 4 },
            { name: "No vowels", args: ["rhythm"], expected: 0 },
            { name: "Empty string", args: [""], expected: 0 },
        ],
    },
    {
        id: "js-fizz-buzz",
        title: "FizzBuzz Sequence",
        difficulty: "Easy",
        functionName: "fizzBuzz",
        description: "Write a function fizzBuzz(n) that returns an array of strings from 1 to n, replacing multiples of 3 with 'Fizz', multiples of 5 with 'Buzz', and multiples of both with 'FizzBuzz'.",
        starterCode: "function fizzBuzz(n) {\n    // Your code here\n}\n",
        referenceSolution: 'function fizzBuzz(n) { const out = []; for (let i = 1; i <= n; i += 1) { if (i % 15 === 0) out.push("FizzBuzz"); else if (i % 3 === 0) out.push("Fizz"); else if (i % 5 === 0) out.push("Buzz"); else out.push(String(i)); } return out; }',
        hints: [
            "Check divisibility by 15 (both 3 and 5) before checking 3 or 5 alone.",
            "Convert numbers to strings with String(i).",
        ],
        explanation: "Checking i % 15 === 0 first prevents multiples of 15 from matching Fizz or Buzz prematurely.",
        tests: [
            { name: "Up to 5", args: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
            { name: "Includes 15", args: [15], expected: ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"] },
            { name: "Zero returns empty", args: [0], expected: [] },
        ],
    },
    {
        id: "js-two-sum",
        title: "Two Sum",
        difficulty: "Intermediate",
        functionName: "twoSum",
        description: "Write a function twoSum(numbers, target) that returns the [i, j] indices of the two numbers that add up to target, or [] if none exist.",
        starterCode: "function twoSum(numbers, target) {\n    // Your code here\n}\n",
        referenceSolution: "function twoSum(numbers, target) { const seen = new Map(); for (let i = 0; i < numbers.length; i += 1) { const need = target - numbers[i]; if (seen.has(need)) return [seen.get(need), i]; seen.set(numbers[i], i); } return []; }",
        hints: [
            "Use a Map to remember each number's index as you iterate.",
            "For each value, check if (target - value) is already in the Map.",
        ],
        explanation: "A single-pass Map lookup achieves O(n) time instead of O(n^2) nested loops.",
        tests: [
            { name: "Finds pair at start", args: [[2, 7, 11, 15], 9], expected: [0, 1] },
            { name: "Finds pair later", args: [[3, 2, 4], 6], expected: [1, 2] },
            { name: "No match returns empty", args: [[1, 2, 3], 10], expected: [] },
        ],
    },
    {
        id: "js-unique-values",
        title: "Deduplicate Array",
        difficulty: "Intermediate",
        functionName: "uniqueValues",
        description: "Write a function uniqueValues(items) that returns a new array with duplicate values removed while preserving first-seen order.",
        starterCode: "function uniqueValues(items) {\n    // Your code here\n}\n",
        referenceSolution: "function uniqueValues(items) { return [...new Set(items)]; }",
        hints: [
            "JavaScript Set preserves insertion order and stores unique values.",
            "Spread [...new Set(items)] back into an array.",
        ],
        explanation: "[...new Set(items)] deduplicates in O(n) time while keeping the original order.",
        tests: [
            { name: "Removes duplicate numbers", args: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
            { name: "Removes duplicate strings", args: [["a", "b", "a"]], expected: ["a", "b"] },
            { name: "Empty array", args: [[]], expected: [] },
        ],
    },
    {
        id: "js-is-anagram",
        title: "Valid Anagram",
        difficulty: "Intermediate",
        functionName: "isAnagram",
        description: "Write a function isAnagram(a, b) that returns true if strings a and b contain the same characters in any order (case-insensitive).",
        starterCode: "function isAnagram(a, b) {\n    // Your code here\n}\n",
        referenceSolution: 'function isAnagram(a, b) { const norm = (s) => s.toLowerCase().split("").sort().join(""); return norm(a) === norm(b); }',
        hints: [
            "Normalize both strings to lowercase.",
            "Sort characters or count character frequencies.",
        ],
        explanation: "Sorting the normalized characters of both strings and comparing them checks anagram equivalence cleanly.",
        tests: [
            { name: "Valid anagram", args: ["listen", "silent"], expected: true },
            { name: "Case insensitive", args: ["Triangle", "Integral"], expected: true },
            { name: "Different letters", args: ["hello", "world"], expected: false },
        ],
    },
    {
        id: "js-binary-search",
        title: "Binary Search",
        difficulty: "Advanced",
        functionName: "binarySearch",
        description: "Write a function binarySearch(sortedNumbers, target) that returns the index of target in a sorted array, or -1 if not found.",
        starterCode: "function binarySearch(sortedNumbers, target) {\n    // Your code here\n}\n",
        referenceSolution: "function binarySearch(sortedNumbers, target) { let lo = 0, hi = sortedNumbers.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (sortedNumbers[mid] === target) return mid; if (sortedNumbers[mid] < target) lo = mid + 1; else hi = mid - 1; } return -1; }",
        hints: [
            "Maintain left and right pointers (lo = 0, hi = length - 1).",
            "Halve the search space each step by comparing the middle element.",
        ],
        explanation: "Binary search runs in O(log n) time by halving the search interval on each comparison.",
        tests: [
            { name: "Finds middle element", args: [[1, 3, 5, 7, 9], 5], expected: 2 },
            { name: "Finds last element", args: [[1, 3, 5, 7, 9], 9], expected: 4 },
            { name: "Missing returns -1", args: [[1, 3, 5, 7, 9], 4], expected: -1 },
        ],
    },
];

export function getJsChallengeById(id) {
    return jsChallenges.find((challenge) => challenge.id === id) || null;
}
