-- Custom migration: Prisma does not manage this view (it is not declared in schema.prisma).
-- Defined exactly as in docs/architecture/DATABASE_SCHEMA.md section 4.
-- Deterministic tie-breaking (FR-041) is applied by the leaderboard query, which joins users for created_at.
CREATE VIEW leaderboard AS
SELECT id, username, score
FROM users
WHERE deleted_at IS NULL
ORDER BY score DESC;
