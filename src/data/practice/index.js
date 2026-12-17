import { jsChallenges } from "./jsChallenges.js";
import { pythonChallenges } from "./pythonChallenges.js";
import { typescriptChallenges } from "./typescriptChallenges.js";

// Languages offered in the practice workspace, in the roadmap order: JavaScript (4A),
// Python (4B), TypeScript (4C).
export const PRACTICE_LANGUAGES = [
    { id: "javascript", label: "JavaScript" },
    { id: "python", label: "Python" },
    { id: "typescript", label: "TypeScript" },
];

export const practiceChallenges = [
    ...jsChallenges.map((challenge) => ({ ...challenge, language: "javascript" })),
    ...pythonChallenges.map((challenge) => ({ ...challenge, language: "python" })),
    ...typescriptChallenges.map((challenge) => ({ ...challenge, language: "typescript" })),
];

export function getChallengesByLanguage(language) {
    return practiceChallenges.filter((challenge) => challenge.language === language);
}
