import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AppRoutes } from "../App";
import { APP_ID, saveNote, setLessonCompleted, toggleBookmark } from "../services/storage";

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
        </MemoryRouter>
    );
}

describe("My Study Space (/study)", () => {
    it("displays saved progress, bookmarks, notes, and supports note edit/delete", async () => {
        const user = userEvent.setup();
        setLessonCompleted("py-intro", true);
        toggleBookmark("py-01-basics");
        saveNote("py-01-basics", "Initial note");

        renderAt("/study");

        expect(screen.getByRole("heading", { name: /My Study Space/i })).toBeInTheDocument();
        expect(screen.getByText(/1\/6 lessons completed/i)).toBeInTheDocument();
        expect(screen.getByText(/Bookmarks \(1\)/i)).toBeInTheDocument();
        expect(screen.getByText(/Personal Notes \(1\)/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Edit$/i }));
        const editor = screen.getByLabelText(/Edit note for/i);
        await user.clear(editor);
        await user.type(editor, "Updated note");
        await user.click(screen.getByRole("button", { name: /^Save$/i }));
        expect(screen.getByText("Updated note")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Delete$/i }));
        expect(screen.getByText(/Personal Notes \(0\)/i)).toBeInTheDocument();
    });

    it("exports and imports validated JSON backups and rejects invalid files", async () => {
        const user = userEvent.setup();
        renderAt("/study");

        await user.click(screen.getByRole("button", { name: /Export Study Backup/i }));
        expect(screen.getByText(/Exported Study Space backup/i)).toBeInTheDocument();

        const validBackup = new File(
            [
                JSON.stringify({
                    app: APP_ID,
                    schemaVersion: 1,
                    exportedAt: new Date().toISOString(),
                    data: {
                        schemaVersion: 1,
                        progress: {
                            lessons: { "py-intro": { completed: true } },
                            quizzes: {},
                            interview: {},
                        },
                        notes: { "py-intro": { content: "Restored note" } },
                        bookmarks: ["py-intro"],
                        codingAttempts: {},
                        preferences: { theme: "light", editorFontSize: 14 },
                    },
                }),
            ],
            "backup.json",
            { type: "application/json" }
        );

        const input = screen.getByLabelText(/Import Backup/i);
        await user.upload(input, validBackup);
        expect(await screen.findByText(/Study Space restored/i)).toBeInTheDocument();
        expect(screen.getByText("Restored note")).toBeInTheDocument();

        const badFile = new File(["{not-json"], "bad.json", { type: "application/json" });
        await user.upload(input, badFile);
        expect(await screen.findByRole("alert")).toHaveTextContent(/not valid json/i);
    });
});
