import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import defaultAvatar from "./assets/Userpic.svg";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import { PageSkeleton } from "./components/ui/Skeleton";
import StatusBanner from "./components/ui/StatusBanner";
import TextArea from "./components/ui/TextArea";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { useToast } from "./context/ToastContext";
import { apiRequest } from "./services/apiClient";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formData, setFormData] = useState({
    company: "",
    bio: "",
    profile_picture: "",
    phone: "",
  });

  const navigate = useNavigate();
  const { user: sessionUser, loading: authLoading, isBackendConnected, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isBackendConnected) {
      setUser(null);
      setLoading(false);
      return;
    }
    if (authLoading) return;
    if (!sessionUser) {
      navigate("/login");
      return;
    }

    let active = true;
    setLoading(true);
    apiRequest("/api/users/me")
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          if (err.status === 401) navigate("/login");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isBackendConnected, navigate, sessionUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const company = formData.company.trim();
    const phone = formData.phone.trim();
    const bio = formData.bio.trim();
    const picture = formData.profile_picture.trim();

    if (company.length > 120) {
      setError("Company must be at most 120 characters.");
      return;
    }
    if (phone.length > 40) {
      setError("Phone must be at most 40 characters.");
      return;
    }
    if (bio.length > 2000) {
      setError("Bio must be at most 2000 characters.");
      return;
    }
    if (picture) {
      try {
        const parsed = new URL(picture);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setError("Profile picture URL must use http:// or https://.");
          return;
        }
      } catch {
        setError("Profile picture must be a valid http:// or https:// URL.");
        return;
      }
    }

    try {
      setError(null);
      const { user: updatedUser } = await apiRequest("/api/users/me", {
        method: "PUT",
        body: {
          company: company || null,
          phone: phone || null,
          bio: bio || null,
          profile_picture: picture || null,
        },
      });
      setUser(updatedUser);
      setEditMode(false);
      showToast("Profile updated.", { variant: "success" });
    } catch (requestError) {
      setError(requestError.message || "Could not update your profile.");
    }
  };

  if (!isBackendConnected) {
    return (
      <Container as="main" className="max-w-2xl space-y-6 py-12">
        <Card className="space-y-5 p-8">
          <StatusBanner variant="warning" title="Account Profile Requires Backend Login">
            User profiles and verified scores are managed strictly on the backend database. Connect your backend server
            below and sign in to access your profile, or continue to Study Space without an account.
          </StatusBanner>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/login">
              Sign In
            </Button>
            <Button as={Link} to="/lessons" variant="secondary">
              Browse Lessons
            </Button>
            <Button as={Link} to="/study" variant="secondary">
              Study Space
            </Button>
          </div>
        </Card>
        <BackendConnectionCard />
      </Container>
    );
  }

  if (loading || !user) {
    return <PageSkeleton label="Loading profile" />;
  }

  if (error && !user) {
    return (
      <Container as="main" className="max-w-md py-12">
        <StatusBanner variant="error" title="Error loading profile">
          <p>{error}</p>
          <Button variant="secondary" className="mt-3" onClick={() => navigate("/login")}>
            Return to login
          </Button>
        </StatusBanner>
      </Container>
    );
  }

  return (
    <Container as="main" className="py-8">
      <header className="mb-10 flex flex-col items-center text-center">
        <img
          src={user.profile_picture || defaultAvatar}
          alt={`${user.username}'s profile`}
          width="128"
          height="128"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultAvatar;
          }}
          className="h-32 w-32 rounded-full border border-line object-cover"
        />
        <h1 className="text-title mt-5">{user.username}</h1>
        <p className="mt-1 text-muted">{user.company || "No company specified"}</p>
        <p className="mt-1 text-sm text-muted">
          Member since {user.created_at ? new Date(user.created_at).toLocaleDateString() : "unknown"}
        </p>
      </header>

      <Card className="mx-auto max-w-3xl p-0">
        {error && (
          <StatusBanner variant="error" className="m-4">
            {error}
          </StatusBanner>
        )}

        {editMode ? (
          <form onSubmit={handleSave} className="space-y-5 p-6">
            <h2 className="border-b border-line pb-2 text-2xl font-bold">Edit Profile</h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <TextField id="company" name="company" label="Company" type="text" value={formData.company} onChange={handleChange} placeholder="Your company" />
              <TextField id="phone" name="phone" label="Phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="Your phone number" />
            </div>

            <TextArea
              id="bio"
              name="bio"
              label="Bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              placeholder="Tell us about yourself..."
            />

            <TextField id="profile_picture" name="profile_picture" label="Profile Picture URL" type="url" value={formData.profile_picture} onChange={handleChange} placeholder="Paste https:// image URL" />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditMode(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        ) : (
          <div className="p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold">Profile Information</h2>
              <Button
                onClick={() => {
                  setEditMode(true);
                  setFormData({
                    company: user.company || "",
                    bio: user.bio || "",
                    profile_picture: user.profile_picture || "",
                    phone: user.phone || "",
                  });
                }}
              >
                Edit Profile
              </Button>
            </div>

            <section className="mb-8" aria-labelledby="about-heading">
              <h3 id="about-heading" className="mb-2 text-xl font-semibold">
                About
              </h3>
              <p className="whitespace-pre-line text-muted">{user.bio || "No bio added yet."}</p>
            </section>

            <dl className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoItem title="Email" value={user.email} />
              <InfoItem title="Phone" value={user.phone || "Not provided"} />
              <InfoItem title="Company" value={user.company || "Not provided"} />
              <InfoItem title="Verified Score" value={user.score ?? 0} />
            </dl>

            <div className="flex flex-wrap justify-center gap-3 border-t border-line pt-6">
              <Button
                variant="danger"
                onClick={() => {
                  logout().then(() => navigate("/login"));
                }}
              >
                Logout
              </Button>
              {!confirmDelete ? (
                <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
                  Delete Account
                </Button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="danger"
                    onClick={async () => {
                      try {
                        await apiRequest("/api/users/me", { method: "DELETE" });
                        showToast("Account deleted.", { variant: "info" });
                        await logout();
                        navigate("/signup");
                      } catch (err) {
                        setError(err.message || "Could not delete account.");
                      }
                    }}
                  >
                    Confirm Delete Account
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>
    </Container>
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
