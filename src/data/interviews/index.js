import { stage5A } from "./stage5A.js";
import { stage5B } from "./stage5B.js";
import { stage5C } from "./stage5C.js";

export const INTERVIEW_TRACKS = [...stage5A, ...stage5B, ...stage5C];

export function getInterviewTrack(trackId) {
    return INTERVIEW_TRACKS.find((track) => track.id === trackId) || null;
}

export function findInterviewQuestion(questionId) {
    for (const track of INTERVIEW_TRACKS) {
        const question = track.questions.find((item) => item.id === questionId);
        if (question) return { track, question };
    }
    return null;
}
