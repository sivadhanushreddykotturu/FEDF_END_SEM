import React, { useEffect, useState } from "react";

export default function App() {
  const STORAGE_KEY = "student_notes_v1";

  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Load notes from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setNotes(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load notes:", e);
    }
  }, []);

  // Save notes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error("Failed to save notes:", e);
    }
  }, [notes]);

  function resetForm() {
    setTitle("");
    setContent("");
    setEditingId(null);
  }

  function handleAddOrUpdate(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle && !trimmedContent) return;

    if (editingId) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingId
            ? { ...n, title: trimmedTitle, content: trimmedContent, updatedAt: Date.now() }
            : n
        )
      );
    } else {
      const newNote = {
        id: Date.now().toString(),
        title: trimmedTitle || "Untitled",
        content: trimmedContent,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setNotes((prev) => [newNote, ...prev]);
    }

    resetForm();
  }

  function startEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
  }

  function handleDelete(id) {
    if (!confirm("Delete this note?")) return;
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) resetForm();
  }

  function clearAll() {
    if (!confirm("Clear ALL notes?")) return;
    setNotes([]);
    resetForm();
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-start justify-center">
      <div className="w-full max-w-3xl">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Student Notes</h1>
          <div className="text-sm text-gray-600">Notes stored in browser localStorage</div>
        </header>

        <form onSubmit={handleAddOrUpdate} className="mb-4 bg-white p-4 rounded-2xl shadow-sm">
          <input
            className="w-full mb-2 p-2 border rounded-lg outline-none"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full h-24 p-2 border rounded-lg outline-none resize-none"
            placeholder="Write your note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="mt-3 flex gap-2">
            <button className="px-4 py-2 rounded-xl shadow-sm hover:shadow-md" type="submit">
              {editingId ? "Update Note" : "Add Note"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
            >
              Clear All
            </button>
          </div>
        </form>

        <section>
          {notes.length === 0 ? (
            <div className="text-center text-gray-500 p-8 bg-white rounded-2xl">
              No notes yet — add one!
            </div>
          ) : (
            <ul className="space-y-3">
              {notes.map((note) => (
                <li key={note.id} className="bg-white p-4 rounded-2xl shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between">
                        <h2 className="font-medium">{note.title}</h2>
                        <div className="text-xs text-gray-500">
                          {new Date(note.updatedAt || note.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                        {note.content}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => startEdit(note)}
                        className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-6 text-xs text-gray-500 text-center">
          Small, offline notes app • localStorage persistence
        </footer>
      </div>
    </div>
  );
}
