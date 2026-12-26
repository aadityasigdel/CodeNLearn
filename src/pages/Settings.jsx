import { useState } from "react";
import { Link } from "react-router-dom";
import BackendConnectionCard from "../components/BackendConnectionCard";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Container from "../components/ui/Container";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

export default function Settings() {
    const { theme, toggleTheme } = useTheme();
    const { showToast } = useToast();
    const [confirmClear, setConfirmClear] = useState(false);

    const handleClearLocalData = () => {
        try {
            window.localStorage.removeItem("cnl:v1");
            setConfirmClear(false);
            showToast("Local study data cleared.", { variant: "info" });
        } catch {
            showToast("Could not clear local study data.", { variant: "error" });
        }
    };

    return (
        <Container as="main" className="max-w-3xl space-y-6 py-8">
            <header>
                <h1 className="text-title">Settings</h1>
                <p className="mt-1 text-sm text-muted">
                    Manage your theme, backend server connection, and local study data.
                </p>
            </header>

            <Card className="flex items-center justify-between gap-4 p-6">
                <div>
                    <h2 className="text-lg font-semibold">Appearance</h2>
                    <p className="text-sm text-muted">
                        Current theme: <span className="font-medium capitalize text-ink">{theme}</span>
                    </p>
                </div>
                <Button type="button" variant="secondary" onClick={toggleTheme}>
                    Switch to {theme === "dark" ? "Light" : "Dark"} Mode
                </Button>
            </Card>

            <BackendConnectionCard />

            <Card className="space-y-4 p-6">
                <div>
                    <h2 className="text-lg font-semibold">Local Study Data</h2>
                    <p className="text-sm text-muted">
                        Export or import backups in{" "}
                        <Link to="/study" className="font-medium text-accent underline underline-offset-2">
                            My Study Space
                        </Link>
                        , or reset local progress on this device.
                    </p>
                </div>

                {confirmClear ? (
                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="button" variant="danger" size="sm" onClick={handleClearLocalData}>
                            Confirm Clear Local Data
                        </Button>
                        <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmClear(false)}>
                            Cancel
                        </Button>
                    </div>
                ) : (
                    <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmClear(true)}>
                        Clear Local Study Data
                    </Button>
                )}
            </Card>

            <Card className="flex flex-wrap items-center justify-between gap-3 p-6 text-sm text-muted">
                <span>Legal &amp; Policies</span>
                <div className="flex gap-4">
                    <Link to="/privacy" className="font-medium text-ink hover:underline">
                        Privacy Policy
                    </Link>
                    <Link to="/terms" className="font-medium text-ink hover:underline">
                        Terms of Use
                    </Link>
                </div>
            </Card>
        </Container>
    );
}
