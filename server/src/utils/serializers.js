// Response serializers are ALLOWLISTS (NFR-B02): a field is only ever returned if it is named here,
// so adding a column to the schema can never leak it by accident (e.g. password_hash).
// API JSON uses snake_case, matching FR-038 (`profile_picture`) and the database column names.

export function serializeUser(user) {
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        company: user.company ?? null,
        bio: user.bio ?? null,
        profile_picture: user.profilePicture ?? null,
        phone: user.phone ?? null,
        score: user.score,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
    };
}

export function serializeChallenge(challenge) {
    return {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        difficulty: challenge.difficulty,
        created_at: challenge.createdAt,
        updated_at: challenge.updatedAt,
    };
}

export function serializeSubmission(submission) {
    return {
        id: submission.id,
        challenge_id: submission.challengeId,
        user_id: submission.userId,
        submitted_code: submission.submittedCode,
        status: submission.status,
        feedback: submission.feedback ?? null,
        reviewed_by: submission.reviewedBy ?? null,
        reviewed_at: submission.reviewedAt ?? null,
        submitted_at: submission.submittedAt,
    };
}

export function serializeAuditLog(entry) {
    return {
        id: entry.id,
        event_type: entry.eventType,
        actor_id: entry.actorId ?? null,
        target_type: entry.targetType ?? null,
        target_id: entry.targetId ?? null,
        request_id: entry.requestId ?? null,
        metadata: entry.metadata ?? null,
        created_at: entry.createdAt,
    };
}
