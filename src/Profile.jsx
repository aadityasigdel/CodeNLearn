import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import defaultAvatar from "./assets/Userpic.svg";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import TextArea from "./components/ui/TextArea";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { useStudySpace } from "./context/StudySpaceContext";
import { PYTHON_FUNDAMENTALS_COURSE } from "./data/courses/pythonFundamentals";
import { INTERVIEW_TRACKS } from "./data/interviews";
import { practiceChallenges } from "./data/practice";
import { apiRequest } from "./services/apiClient";
import { calculateInterviewReadiness } from "./services/interviewInsights";

const LOCAL_PROFILE_KEY = "cnl:v1:localProfile";

function safeHttpUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function readLocalProfile() {
  try {
    const raw = globalThis.localStorage?.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return { displayName: "Local Learner", headline: "Full-Stack & Python Track", bio: "", avatarUrl: "" };
    const parsed = JSON.parse(raw);
    return {
      displayName: typeof parsed.displayName === "string" && parsed.displayName.trim() ? parsed.displayName : "Local Learner",
      headline: typeof parsed.headline === "string" ? parsed.headline : "Full-Stack & Python Track",
      bio: typeof parsed.bio === "string" ? parsed.bio : "",
      avatarUrl: safeHttpUrl(parsed.avatarUrl || ""),
    };
  } catch {
    return { displayName: "Local Learner", headline: "Full-Stack & Python Track", bio: "", avatarUrl: "" };
  }
}

function saveLocalProfile(next) {
  const normalized = {
    displayName: next.displayName.trim() || "Local Learner",
    headline: next.headline.trim(),
    bio: next.bio.trim(),
    avatarUrl: safeHttpUrl(next.avatarUrl),
  };
  try {
    globalThis.localStorage?.setItem(LOCAL_PROFILE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors cleanly.
  }
  return normalized;
}

export default function Profile() {
  const [cloudUser, setCloudUser] = useState(null);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [error, setError] = useState(null);
  const [editCloudMode, setEditCloudMode] = useState(false);
  const [cloudForm, setCloudForm] = useState({
    company: "",
    bio: "",
    profile_picture: "",
    phone: "",
  });

  const [localProfile, setLocalProfile] = useState(readLocalProfile);
  const [editLocalMode, setEditLocalMode] = useState(false);
  const [localForm, setLocalForm] = useState(localProfile);
  const [showConnection, setShowConnection] = useState(false);

  const navigate = useNavigate();
  const { user: sessionUser, loading: authLoading, isBackendConnected, logout } = useAuth();
  const { studySpace, cloudSync } = useStudySpace();

  useEffect(() => {
    if (!isBackendConnected || authLoading || !sessionUser) {
      setCloudUser(null);
      setLoadingCloud(false);
      return;
    }

    let active = true;
    setLoadingCloud(true);
    apiRequest("/api/users/me")
      .then((data) => {
        if (active) setCloudUser(data.user);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          if (err.status === 401) navigate("/login");
        }
      })
      .finally(() => {
        if (active) setLoadingCloud(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isBackendConnected, navigate, sessionUser]);

  const metrics = useMemo(() => {
    const totalLessons = PYTHON_FUNDAMENTALS_COURSE.lessons.length;
    const completedLessons = PYTHON_FUNDAMENTALS_COURSE.lessons.filter(
      (lesson) => studySpace.progress.lessons[lesson.id]?.completed,
    ).length;

    const quizEntries = Object.values(studySpace.progress.quizzes || {});
    const passedQuizzes = quizEntries.filter((entry) => entry.total > 0 && entry.bestScore === entry.total).length;

    const totalChallenges = practiceChallenges.length;
    const passedChallenges = practiceChallenges.filter(
      (challenge) => studySpace.codingAttempts?.[challenge.id]?.lastStatus === "passed",
    ).length;

    const readiness = calculateInterviewReadiness(INTERVIEW_TRACKS, studySpace);
    const avgReadiness =
      readiness.length > 0
        ? Math.round(readiness.reduce((sum, item) => sum + item.score, 0) / readiness.length)
        : 0;

    const bookmarksCount = (studySpace.bookmarks || []).length;
    const notesCount = Object.keys(studySpace.notes || {}).length;
    const mockCount = (studySpace.mockInterviewHistory || []).length;

    const localPoints =
      completedLessons * 10 + passedQuizzes * 15 + passedChallenges * 25 + mockCount * 20;

    return {
      totalLessons,
      completedLessons,
      passedQuizzes,
      totalChallenges,
      passedChallenges,
      avgReadiness,
      bookmarksCount,
      notesCount,
      mockCount,
      localPoints,
    };
  }, [studySpace]);

  const handleSaveCloud = async (event) => {
    event.preventDefault();
    try {
      setError(null);
      const { user: updatedUser } = await apiRequest("/api/users/me", {
        method: "PUT",
        body: {
          ...cloudForm,
          profile_picture: cloudForm.profile_picture || null,
        },
      });
      setCloudUser(updatedUser);
      setEditCloudMode(false);
    } catch (requestError) {
      setError(requestError.message || "Could not update your profile.");
    }
  };

  const handleSaveLocal = (event) => {
    event.preventDefault();
    const saved = saveLocalProfile(localForm);
    setLocalProfile(saved);
    setLocalForm(saved);
    setEditLocalMode(false);
  };

  if (loadingCloud) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div
          className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none"
          role="status"
          aria-label="Loading profile"
        />
      </div>
    );
  }

  const activeName = cloudUser ? cloudUser.username : localProfile.displayName;
  const activeSubtitle = cloudUser
    ? cloudUser.company || `${cloudUser.role === "admin" ? "Administrator" : "Learner"} account`
    : localProfile.headline || "Self-paced Learner";
  const activeAvatar = cloudUser ? cloudUser.profile_picture || defaultAvatar : localProfile.avatarUrl || defaultAvatar;

  return (
    <Container as="main" className="space-y-8 py-8">
      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <img
            src={activeAvatar}
            alt={`${activeName}'s profile`}
            width="96"
            height="96"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = defaultAvatar;
            }}
            className="h-24 w-24 rounded-full border border-line object-cover"
          />
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-title">{activeName}</h1>
              <span className="rounded-full bg-sunken px-3 py-0.5 font-mono text-xs text-muted">
                {cloudUser ? "Cloud Account" : "Local Profile"}
              </span>
            </div>
            <p className="mt-1 text-muted">{activeSubtitle}</p>
            <p className="mt-1 text-xs text-muted">
              {cloudUser
                ? `Member since ${cloudUser.created_at ? new Date(cloudUser.created_at).toLocaleDateString() : "unknown"} · Cloud Sync: ${cloudSync.status}`
                : "Progress, coding attempts, notes, and interview readiness stay synced locally and can sync to a connected backend anytime."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!isBackendConnected && (
            <Button variant="secondary" onClick={() => setShowConnection((prev) => !prev)}>
              {showConnection ? "Hide Server Setup" : "Connect Backend Server"}
            </Button>
          )}
          {isBackendConnected && !cloudUser && (
            <Button as={Link} to="/login">
              Sign In to Account
            </Button>
          )}
          <Button as={Link} to="/study" variant="secondary">
            Open Study Space
          </Button>
        </div>
      </header>

      {error && (
        <StatusBanner variant="error" title="Profile notice">
          {error}
        </StatusBanner>
      )}

      {showConnection && <BackendConnectionCard compact />}

      <section aria-label="Dynamic learning progress metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Python Lessons"
          value={`${metrics.completedLessons} / ${metrics.totalLessons}`}
          hint={`${metrics.passedQuizzes} perfect quizzes`}
        />
        <MetricCard
          label="Challenges Passed"
          value={`${metrics.passedChallenges} / ${metrics.totalChallenges}`}
          hint="Verified in browser worker"
        />
        <MetricCard
          label="Interview Readiness"
          value={`${metrics.avgReadiness}%`}
          hint={`${metrics.mockCount} mock sessions logged`}
        />
        <MetricCard
          label="Mastery Score"
          value={`${cloudUser ? cloudUser.score ?? 0 : metrics.localPoints} pts`}
          hint={cloudUser ? `Verified score · ${metrics.notesCount} notes` : `${metrics.bookmarksCount} bookmarks · ${metrics.notesCount} notes`}
        />
      </section>

      {cloudUser ? (
        <Card className="p-0">
          {editCloudMode ? (
            <form onSubmit={handleSaveCloud} className="space-y-5 p-6">
              <h2 className="border-b border-line pb-2 text-2xl font-bold">Edit Cloud Account Profile</h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextField
                  id="company"
                  name="company"
                  label="Company"
                  type="text"
                  value={cloudForm.company}
                  onChange={(e) => setCloudForm((prev) => ({ ...prev, company: e.target.value }))}
                  placeholder="Your company"
                />
                <TextField
                  id="phone"
                  name="phone"
                  label="Phone"
                  type="tel"
                  value={cloudForm.phone}
                  onChange={(e) => setCloudForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="Your phone number"
                />
              </div>

              <TextArea
                id="bio"
                name="bio"
                label="Bio"
                value={cloudForm.bio}
                onChange={(e) => setCloudForm((prev) => ({ ...prev, bio: e.target.value }))}
                rows={4}
                placeholder="Tell us about yourself..."
              />

              <TextField
                id="profile_picture"
                name="profile_picture"
                label="Profile Picture URL"
                type="url"
                value={cloudForm.profile_picture}
                onChange={(e) => setCloudForm((prev) => ({ ...prev, profile_picture: e.target.value }))}
                placeholder="https://..."
              />

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setEditCloudMode(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          ) : (
            <div className="p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">Account Details</h2>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      setEditCloudMode(true);
                      setCloudForm({
                        company: cloudUser.company || "",
                        bio: cloudUser.bio || "",
                        profile_picture: cloudUser.profile_picture || "",
                        phone: cloudUser.phone || "",
                      });
                    }}
                  >
                    Edit Profile
                  </Button>
                  <Button variant="danger" onClick={() => logout().then(() => navigate("/login"))}>
                    Sign Out
                  </Button>
                </div>
              </div>

              <p className="mb-6 whitespace-pre-line text-muted">{cloudUser.bio || "No bio added yet."}</p>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <InfoItem title="Email" value={cloudUser.email} />
                <InfoItem title="Phone" value={cloudUser.phone || "Not provided"} />
                <InfoItem title="Company" value={cloudUser.company || "Not provided"} />
                <InfoItem title="Verified Score" value={cloudUser.score ?? 0} />
              </dl>
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-6">
          {editLocalMode ? (
            <form onSubmit={handleSaveLocal} className="space-y-4">
              <h2 className="border-b border-line pb-2 text-xl font-bold">Customize Local Learner Profile</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  id="local-display-name"
                  label="Display Name"
                  value={localForm.displayName}
                  onChange={(e) => setLocalForm((prev) => ({ ...prev, displayName: e.target.value }))}
                  placeholder="Your name"
                />
                <TextField
                  id="local-headline"
                  label="Learning Focus"
                  value={localForm.headline}
                  onChange={(e) => setLocalForm((prev) => ({ ...prev, headline: e.target.value }))}
                  placeholder="e.g. Backend Engineering & Algorithms"
                />
              </div>
              <TextArea
                id="local-bio"
                label="Goals & Bio"
                rows={3}
                value={localForm.bio}
                onChange={(e) => setLocalForm((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Share your study focus or milestones..."
              />
              <TextField
                id="local-avatar"
                label="Avatar Image URL (optional, http/https)"
                type="url"
                value={localForm.avatarUrl}
                onChange={(e) => setLocalForm((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                placeholder="https://..."
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditLocalMode(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Profile</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Learner Profile & Portability</h2>
                  <p className="mt-1 text-sm text-muted">
                    {localProfile.bio || "Personalize your profile card or export/cloud-sync your Study Space at any time."}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setLocalForm(localProfile);
                    setEditLocalMode(true);
                  }}
                >
                  Edit Local Profile
                </Button>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-line pt-4">
                <Button as={Link} to="/practice">
                  Solve Coding Challenges
                </Button>
                <Button as={Link} to="/interview" variant="secondary">
                  Interview Academy
                </Button>
                <Button as={Link} to="/study" variant="secondary">
                  Backup / Cloud Sync Study Space
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </Container>
  );
}

// eslint-disable-next-line react/prop-types
function MetricCard({ label, value, hint }) {
  return (
    <Card className="p-5">
      <p className="font-mono text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Card>
  );
}

// eslint-disable-next-line react/prop-types
function InfoItem({ title, value }) {
  return (
    <div className="rounded-control bg-sunken p-4">
      <dt className="text-sm text-muted">{title}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
