const SUPPORTED_LANGUAGES = new Set(["javascript", "python", "typescript"]);
const IDENTIFIER_PATTERN = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function validatePracticeChallenges(challenges) {
    if (!Array.isArray(challenges) || challenges.length === 0) {
        return ["Practice challenges must be a non-empty array."];
    }

    const errors = [];
    const ids = new Set();

    challenges.forEach((challenge, index) => {
        const label = isNonEmptyString(challenge?.id) ? challenge.id : `item ${index + 1}`;
        if (!isNonEmptyString(challenge?.id)) {
            errors.push(`Practice ${label} is missing an id.`);
        } else if (ids.has(challenge.id)) {
            errors.push(`Duplicate practice challenge id: ${challenge.id}`);
        } else {
            ids.add(challenge.id);
        }

        if (!SUPPORTED_LANGUAGES.has(challenge?.language)) {
            errors.push(`Practice ${label} has an unsupported language.`);
        }
        if (!isNonEmptyString(challenge?.title) || !isNonEmptyString(challenge?.description)) {
            errors.push(`Practice ${label} must have a title and problem statement.`);
        }

        const functionName = challenge?.functionName;
        const validFunctionName =
            challenge?.language === "python"
                ? /^[A-Za-z_][A-Za-z0-9_]*$/.test(functionName || "")
                : IDENTIFIER_PATTERN.test(functionName || "");
        if (!validFunctionName) {
            errors.push(`Practice ${label} has an invalid function name.`);
        }
        if (
            !isNonEmptyString(challenge?.starterCode) ||
            (validFunctionName && !challenge.starterCode.includes(functionName))
        ) {
            errors.push(`Practice ${label} has invalid starter code.`);
        }

        const escapedFunctionName = (functionName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const solutionPattern =
            challenge?.language === "python"
                ? new RegExp(`\\bdef\\s+${escapedFunctionName}\\s*\\(`)
                : new RegExp(`\\bfunction\\s+${escapedFunctionName}\\s*\\(`);
        if (!isNonEmptyString(challenge?.referenceSolution) || !solutionPattern.test(challenge.referenceSolution)) {
            errors.push(`Practice ${label} is missing a matching reference solution.`);
        }

        if (!Array.isArray(challenge?.tests) || challenge.tests.length < 3 || challenge.tests.length > 5) {
            errors.push(`Practice ${label} must define 3 to 5 visible tests.`);
        } else {
            const testNames = new Set();
            challenge.tests.forEach((test, testIndex) => {
                if (!isNonEmptyString(test?.name) || testNames.has(test.name)) {
                    errors.push(`Practice ${label} has a missing or duplicate name for test ${testIndex + 1}.`);
                }
                testNames.add(test?.name);
                if (!Array.isArray(test?.args) || !test || typeof test !== "object" || !Object.hasOwn(test, "expected")) {
                    errors.push(`Practice ${label} test ${testIndex + 1} needs args and an expected value.`);
                }
            });
        }

        if (
            !Array.isArray(challenge?.hints) ||
            challenge.hints.length < 1 ||
            challenge.hints.length > 2 ||
            challenge.hints.some((hint) => !isNonEmptyString(hint))
        ) {
            errors.push(`Practice ${label} must define 1 to 2 non-empty progressive hints.`);
        }
        if (!isNonEmptyString(challenge?.explanation)) {
            errors.push(`Practice ${label} is missing its explanation.`);
        }
    });

    return errors;
}
