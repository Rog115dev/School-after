import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import { ListToolbar } from "../components/ListToolbar";
import { VideoSourceField } from "../components/VideoSourceField";
import { useListControls } from "../hooks/useListControls";

type Tip = {
  id: string;
  title: string;
  description: string;
  highlightWord: string;
  vimeoUrl: string;
  sortOrder: number;
  published: boolean;
};

function tipSearch(t: Tip) {
  return `${t.title} ${t.description} ${t.highlightWord} ${t.vimeoUrl}`;
}

function tipStatus(t: Tip) {
  return t.published ? ("published" as const) : ("draft" as const);
}

const emptyForm = {
  title: "",
  description: "",
  highlightWord: "",
  vimeoUrl: "",
};

export function TopTipsPage() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const list = useListControls(tips, tipSearch, tipStatus, 8);

  async function load() {
    setTips(await api<Tip[]>("/api/content/top-tips"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(tip: Tip) {
    setEditingId(tip.id);
    setForm({
      title: tip.title,
      description: tip.description || "",
      highlightWord: tip.highlightWord || "",
      vimeoUrl: tip.vimeoUrl,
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
        highlightWord: form.highlightWord.trim(),
        vimeoUrl: form.vimeoUrl.trim(),
      };
      if (editingId) {
        await api(`/api/content/top-tips/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
        setSuccess("Tip updated.");
      } else {
        await api("/api/content/top-tips", {
          method: "POST",
          body: JSON.stringify({
            ...body,
            sortOrder: tips.length + 1,
            published: true,
          }),
        });
        setSuccess("Tip published to the mobile Top Tips list.");
      }
      setForm(emptyForm);
      setEditingId(null);
      setAddOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save tip");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(tip: Tip) {
    await api(`/api/content/top-tips/${tip.id}`, {
      method: "PUT",
      body: JSON.stringify({ published: !tip.published }),
    });
    setSuccess(
      !tip.published
        ? `“${tip.title}” is visible on mobile.`
        : `“${tip.title}” is hidden.`
    );
    await load();
  }

  async function remove(tip: Tip) {
    if (!confirm(`Delete “${tip.title}”?`)) return;
    await api(`/api/content/top-tips/${tip.id}`, { method: "DELETE" });
    setSuccess("Tip deleted.");
    await load();
  }

  const published = tips.filter((t) => t.published).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Top Tips</h1>
          <p>Short tip videos, blurbs, and highlight words for the parent Top Tips tab.</p>
        </div>
        <div className="row-actions">
          <div className="stat-card mini-stat">
            <span className="muted">Published</span>
            <strong>
              {published}/{tips.length}
            </strong>
          </div>
          <button className="btn" type="button" onClick={() => (addOpen ? setAddOpen(false) : openCreate())}>
            {addOpen ? "Close form" : "Add tip"}
          </button>
        </div>
      </div>

      {error ? <div className="error">{error}</div> : null}
      {success ? <div className="alert success">{success}</div> : null}

      {addOpen ? (
        <div className="panel">
          <h2 className="section-title">{editingId ? "Edit tip" : "Add tip"}</h2>
          <form className="stack" onSubmit={onSave}>
            <div className="form-grid">
              <label>
                Title
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                  placeholder="Get face-to-face"
                />
              </label>
              <label>
                Highlight word (optional)
                <input
                  value={form.highlightWord}
                  onChange={(e) => setForm((f) => ({ ...f, highlightWord: e.target.value }))}
                  placeholder="face"
                />
              </label>
            </div>
            <label className="field-block">
              Short blurb for the tip card
              <textarea
                className="text-area-prose"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Drop to their level so talking feels shared."
              />
            </label>
            <VideoSourceField
              value={form.vimeoUrl}
              onChange={(vimeoUrl) => setForm((f) => ({ ...f, vimeoUrl }))}
            />
            <div className="row-actions">
              <button
                className="btn"
                type="submit"
                disabled={busy || !form.title.trim() || !form.vimeoUrl.trim()}
              >
                {busy ? "Saving…" : editingId ? "Save changes" : "Publish tip"}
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
          searchPlaceholder="Search tips…"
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
          {list.pageItems.map((tip) => (
            <div className="list-item" key={tip.id}>
              <div>
                <strong>
                  {tip.sortOrder}. {tip.title}
                </strong>
                {tip.description ? (
                  <div className="muted" style={{ marginTop: 4 }}>
                    {tip.description}
                  </div>
                ) : null}
                {tip.highlightWord ? (
                  <div className="muted" style={{ marginTop: 4 }}>
                    Highlight: {tip.highlightWord}
                  </div>
                ) : null}
                <div className="muted" style={{ marginTop: 4 }}>
                  {tip.vimeoUrl}
                </div>
              </div>
              <div className="row-actions">
                <span className={`badge ${tip.published ? "" : "draft"}`}>
                  {tip.published ? "Published" : "Draft"}
                </span>
                <button className="btn secondary small" onClick={() => openEdit(tip)}>
                  Edit
                </button>
                <button className="btn secondary small" onClick={() => toggle(tip)}>
                  {tip.published ? "Unpublish" : "Publish"}
                </button>
                <button className="btn danger small" onClick={() => remove(tip)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!tips.length ? (
            <div className="empty-state">
              <strong>No tips yet</strong>
              Add a tip above.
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
