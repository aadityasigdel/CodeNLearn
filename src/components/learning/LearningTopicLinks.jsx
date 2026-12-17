import { Link } from "react-router-dom";
import { getLessonById } from "../../data/courses/index";
import { INTERVIEW_TRACKS, findInterviewQuestion } from "../../data/interviews/index";
import { practiceChallenges } from "../../data/practice/index";
import { LEARNING_TOPICS } from "../../data/learningTopics";

const CONTENT_REFERENCES = {
    lesson: "lessonIds",
    challenge: "challengeIds",
    interviewConcept: "interviewConceptIds",
    interviewQuestion: "interviewQuestionIds",
};

function findInterviewConcept(conceptId) {
    for (const track of INTERVIEW_TRACKS) {
        const concept = track.concepts.find((item) => item.id === conceptId);
        if (concept) return { track, concept };
    }
    return null;
}

function getTopicForContent(contentType, contentId) {
    const references = CONTENT_REFERENCES[contentType];
    if (!references || typeof contentId !== "string") return null;
    return LEARNING_TOPICS.find((topic) => topic[references].includes(contentId)) || null;
}

function getTopicLinks(topic) {
    const links = [];

    topic.lessonIds.forEach((lessonId) => {
        const lesson = getLessonById(lessonId);
        if (lesson) {
            links.push({
                type: "lesson",
                id: lessonId,
                label: lesson.title,
                href: `/python/${lesson.slug}`,
            });
        }
    });

    topic.challengeIds.forEach((challengeId) => {
        const challenge = practiceChallenges.find((item) => item.id === challengeId);
        if (challenge) {
            links.push({
                type: "challenge",
                id: challengeId,
                label: challenge.title,
                href: `/practice?challenge=${challenge.id}`,
            });
        }
    });

    topic.interviewConceptIds.forEach((conceptId) => {
        const entry = findInterviewConcept(conceptId);
        if (entry) {
            links.push({
                type: "interviewConcept",
                id: conceptId,
                label: `${entry.track.title}: ${entry.concept.title}`,
                href: `/interview/${entry.track.id}`,
            });
        }
    });

    topic.interviewQuestionIds.forEach((questionId) => {
        const entry = findInterviewQuestion(questionId);
        if (entry) {
            links.push({
                type: "interviewQuestion",
                id: questionId,
                label: `Recall: ${entry.question.prompt}`,
                href: `/interview?tab=review&question=${entry.question.id}`,
            });
        }
    });

    return links;
}

// eslint-disable-next-line react/prop-types
export default function LearningTopicLinks({ contentType, contentId, topicId }) {
    const topic = topicId
        ? LEARNING_TOPICS.find((item) => item.id === topicId)
        : getTopicForContent(contentType, contentId);
    if (!topic) return null;

    const links = getTopicLinks(topic).filter(
        (item) => topicId || item.type !== contentType || item.id !== contentId,
    );
    if (links.length === 0) return null;

    return (
        <section aria-label="Related learning" className="mt-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink">Related learning</h2>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {links.map((item) => (
                    <li key={`${item.type}:${item.id}`}>
                        <Link
                            to={item.href}
                            className="rounded-control text-accent underline underline-offset-2 hover:text-accent-strong"
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
