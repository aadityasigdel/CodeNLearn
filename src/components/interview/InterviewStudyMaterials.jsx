import { INTERVIEW_STUDY_MATERIALS } from "../../data/interviews/studyMaterials";

function withBasePath(path) {
    const baseUrl = import.meta.env.BASE_URL || "/";
    return `${baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`}${path.replace(/^\/+/, "")}`;
}

const resourcesByBatch = INTERVIEW_STUDY_MATERIALS.reduce((groups, resource) => {
    if (!groups[resource.batch]) groups[resource.batch] = [];
    groups[resource.batch].push(resource);
    return groups;
}, {});

export default function InterviewStudyMaterials() {
    return (
        <div className="space-y-8">
            <header>
                <h2 className="text-2xl font-semibold">Study materials</h2>
                <p className="mt-1 text-sm text-muted">
                    Browse all 24 JavaScript, Node.js, PostgreSQL, and backend engineering study PDFs by section.
                </p>
            </header>
            {Object.entries(resourcesByBatch).map(([batch, resources]) => (
                <section key={batch} aria-labelledby={`study-materials-${batch.replace(/\W+/g, "-")}`}>
                    <h3
                        id={`study-materials-${batch.replace(/\W+/g, "-")}`}
                        className="text-xl font-semibold"
                    >
                        {batch}
                    </h3>
                    <ul className="mt-3 divide-y divide-line border-y border-line">
                        {resources.map((resource) => (
                            <li key={resource.id} className="py-3">
                                <a
                                    href={withBasePath(resource.href)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                                >
                                    {resource.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
