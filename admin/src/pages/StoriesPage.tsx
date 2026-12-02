import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import { ListToolbar } from "../components/ListToolbar";
import { VideoSourceField } from "../components/VideoSourceField";
import { useListControls } from "../hooks/useListControls";

type Story = {
  id: string;
  title: string;
  description: string;
  vimeoUrl: string;
  sortOrder: number;
  published: boolean;
};

function storySearch(s: Story) {
  return `${s.title} ${s.description} ${s.vimeoUrl}`;
}

function storyStatus(s: Story) {
  return s.published ? ("published" as const) : ("draft" as const);
}

const emptyForm = { title: "", description: "", vimeoUrl: "" };

export function StoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const list = useListControls(stories, storySearch, storyStatus, 8);

  async function load() {
    setStories(await api<Story[]>("/api/content/stories"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(story: Story) {
    setEditingId(story.id);
    setForm({
      title: story.title,
      description: story.description || "",
      vimeoUrl: story.vimeoUrl,
    });
    setAddOpen(true);
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      if (!form.vimeoUrl.trim()) throw new Error("Add a video link or upload a file");
      const body = {
        title: form.title.trim(),
        description: form.description.trim(),
        vimeoUrl: form.vimeoUrl.trim(),
      };
      if (editingId) {
        await api(`/api/content/stories/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
        setSuccess("Story updated.");
      } else {
        await api("/api/content/stories", {
          method: "POST",
          body: JSON.stringify({
            ...body,
            sortOrder: stories.length + 1,
            published: true,
          }),
        });
        setSuccess("Story published to the mobile Stories list.");
      }
      setForm(emptyForm);
      setEditingId(null);
      setAddOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save story");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(story: Story) {
    await api(`/api/content/stories/${story.id}`, {
      method: "PUT",
      body: JSON.stringify({ published: !story.published }),
    });
    setSuccess(
      !story.published
        ? `“${story.title}” is visible on mobile.`
        : `“${story.title}” is hidden.`
    );
    await load();
  }

  async function remove(story: Story) {
    if (!confirm(`Delete “${story.title}”?`)) return;
    await api(`/api/content/stories/${story.id}`, { method: "DELETE" });
    setSuccess("Story deleted.");
    await load();
  }

  const published = stories.filter((s) => s.published).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Stories</h1>
          <p>Story videos for the parent Stories library.</p>
        </div>
        <div className="row-actions">
          <div className="stat-card mini-stat">
            <span className="muted">Published</span>
            <strong>
              {published}/{stories.length}
            </strong>
          </div>
          <button className="btn" type="button" onClick={() => (addOpen ? setAddOpen(false) : openCreate())}>
            {addOpen ? "Close form" : "Add story"}
          </button>
        </div>
      </div>

      {error ? <div className="error">{error}</div> : null}
      {success ? <div className="alert success">{success}</div> : null}

      {addOpen ? (
        <div className="panel">
          <h2 className="section-title">{editingId ? "Edit story" : "Add story video"}</h2>
          <form className="stack" onSubmit={onSave}>
            <div className="form-grid">
              <label>
                Title
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                  placeholder="Sam waits for a turn"
                />
              </label>
              <VideoSourceField
                value={form.vimeoUrl}
                onChange={(vimeoUrl) => setForm((f) => ({ ...f, vimeoUrl }))}
              />
            </div>
            <label className="field-block">
              Description (optional)
              <textarea
                className="text-area-prose"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What parents will learn from this story…"
              />
            </label>
            <div className="row-actions">
              <button
                className="btn"
                type="submit"
                disabled={busy || !form.title.trim() || !form.vimeoUrl.trim()}
              >
                {busy ? "Saving…" : editingId ? "Save changes" : "Publish story"}
              </button>
              {editingId ? (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                    setAddOpen(false);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      <div className="panel">
        <ListToolbar
          search={list.search}
          onSearch={list.setSearch}
          searchPlaceholder="Search stories…"
          status={list.status}
          onStatus={list.setStatus}
          page={list.page}
          pageCount={list.pageCount}
          onPage={list.setPage}
          pageSize={list.pageSize}
          onPageSize={list.setPageSize}
          start={list.start}
          end={list.end}
          filteredCount={list.filteredCount}
          totalCount={list.totalCount}
        />
        <div className="list list-scroll">
          {list.pageItems.map((story) => (
            <div className="list-item" key={story.id}>
              <div>
                <strong>
                  {story.sortOrder}. {story.title}
                </strong>
                {story.description ? (
                  <div className="muted" style={{ marginTop: 4 }}>
                    {story.description}
                  </div>
                ) : null}
                <div className="muted" style={{ marginTop: 4 }}>
                  {story.vimeoUrl}
                </div>
              </div>
              <div className="row-actions">
                <span className={`badge ${story.published ? "" : "draft"}`}>
                  {story.published ? "Published" : "Draft"}
                </span>
                <button className="btn secondary small" onClick={() => openEdit(story)}>
                  Edit
                </button>
                <button className="btn secondary small" onClick={() => toggle(story)}>
                  {story.published ? "Unpublish" : "Publish"}
                </button>
                <button className="btn danger small" onClick={() => remove(story)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!stories.length ? (
            <div className="empty-state">
              <strong>No stories yet</strong>
              Add a story above.
            </div>
          ) : !list.pageItems.length ? (
            <div className="empty-state">
              <strong>No matches</strong>
              Try another search or filter.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
