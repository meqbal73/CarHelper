import React, { useEffect, useMemo, useState } from "react";
import { deleteHistory, getHistory, updateProfile } from "../api/api";
import { useApp } from "../context/AppContext";
import { validatePassword, validateUsername } from "../utils/validation";

/**
 * Profile page (protected route):
 *  1. account settings – change username and password
 *  2. history of past AI results with search, feature filter and sorting
 */
export default function Profile() {
  const { text, user } = useApp();

  return (
    <main className="container">
      <section className="panel">
        <h1>{text.profile}</h1>
        <p className="profile-info">
          {user.username} — {user.email}
        </p>

        <AccountSettings />
        <HistorySection />
      </section>
    </main>
  );
}

function AccountSettings() {
  const { text, user, saveUser } = useApp();
  const [form, setForm] = useState({ username: user.username || "", currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  function update(name, value) {
    setForm({ ...form, [name]: value });
  }

  function validate() {
    const usernameError = validateUsername(form.username);
    if (usernameError) return usernameError;
    if (form.newPassword) {
      if (!form.currentPassword) return "errCurrentPassword";
      return validatePassword(form.newPassword);
    }
    return "";
  }

  async function submit(event) {
    event.preventDefault();

    const error = validate();
    if (error) {
      setIsError(true);
      setMessage(text[error]);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile(user.id, form);
      saveUser({ id: updated.id, username: updated.username, email: updated.email });
      setForm({ ...form, currentPassword: "", newPassword: "" });
      setIsError(false);
      setMessage(text.profileUpdated);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-section" aria-labelledby="settings-title">
      <h2 id="settings-title">{text.accountSettings}</h2>

      <form onSubmit={submit} className="grid-form" noValidate>
        <input
          className="full"
          placeholder={text.username}
          aria-label={text.username}
          autoComplete="username"
          value={form.username}
          onChange={(e) => update("username", e.target.value)}
        />
        <input
          type="password"
          placeholder={text.currentPassword}
          aria-label={text.currentPassword}
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={(e) => update("currentPassword", e.target.value)}
        />
        <input
          type="password"
          placeholder={text.newPassword}
          aria-label={text.newPassword}
          autoComplete="new-password"
          value={form.newPassword}
          onChange={(e) => update("newPassword", e.target.value)}
        />
        <p className="hint full">{text.passwordHint}</p>

        <button className="main-button full" disabled={saving} aria-busy={saving}>
          {saving ? text.saving : text.saveChanges}
        </button>
      </form>

      {message && (
        <p className={`message ${isError ? "error" : ""}`} role={isError ? "alert" : "status"}>
          {message}
        </p>
      )}
    </section>
  );
}

function HistorySection() {
  const { text, user } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Search / filter / sort controls
  const [query, setQuery] = useState("");
  const [feature, setFeature] = useState("all");
  const [sort, setSort] = useState("newest");

  // Ids of the history items the user ticked for deletion.
  const [selected, setSelected] = useState([]);

  function toggleSelect(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function removeItems(ids) {
    if (ids.length === 0) return;
    if (!window.confirm(`Delete ${ids.length} item(s) from your history?`)) return;
    try {
      await deleteHistory(user.id, ids);
      setHistory((prev) => prev.filter((item) => !ids.includes(item.id)));
      setSelected([]);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    let cancelled = false; // ignore the answer if the component was closed meanwhile

    async function loadHistory() {
      setLoading(true);
      setMessage("");
      try {
        const data = await getHistory(user.id);
        if (!cancelled) setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setMessage(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  // Feature names that exist in this user's history, for the filter dropdown.
  const features = useMemo(
    () => [...new Set(history.map((item) => item.featureName).filter(Boolean))],
    [history]
  );

  // useMemo so filtering only re-runs when the data or a control changes.
  const visible = useMemo(() => {
    const words = query.trim().toLowerCase();

    return history
      .filter((item) => feature === "all" || item.featureName === feature)
      .filter((item) => {
        if (!words) return true;
        const haystack = `${item.featureName} ${item.inputText} ${item.resultText}`.toLowerCase();
        return haystack.includes(words);
      })
      .sort((a, b) => {
        const diff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        return sort === "newest" ? diff : -diff;
      });
  }, [history, query, feature, sort]);

  return (
    <section className="profile-section" aria-labelledby="history-title">
      <h2 id="history-title">{text.history}</h2>

      <div className="history-toolbar">
        <input
          type="search"
          placeholder={text.searchHistory}
          aria-label={text.searchHistory}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <select aria-label={text.allFeatures} value={feature} onChange={(e) => setFeature(e.target.value)}>
          <option value="all">{text.allFeatures}</option>
          {features.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select aria-label={text.newestFirst} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">{text.newestFirst}</option>
          <option value="oldest">{text.oldestFirst}</option>
        </select>
      </div>

      {loading && (
        <p role="status">
          <span className="spinner inline" aria-hidden="true" /> {text.loadingHistory}
        </p>
      )}

      {message && (
        <p className="message error" role="alert">
          {message}
        </p>
      )}

      {!loading && !message && (
        <p className="hint" aria-live="polite">
          {visible.length === 0 ? text.noHistory : `${text.showing} ${visible.length} ${text.of} ${history.length}`}
        </p>
      )}

      {history.length > 0 && (
        <div className="history-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              setSelected(selected.length === visible.length ? [] : visible.map((item) => item.id))
            }
          >
            {selected.length === visible.length && visible.length > 0 ? "Unselect all" : "Select all"}
          </button>
          <button type="button" className="danger-button" disabled={selected.length === 0} onClick={() => removeItems(selected)}>
            Delete selected ({selected.length})
          </button>
          <button type="button" className="danger-button" onClick={() => removeItems(history.map((item) => item.id))}>
            Delete all
          </button>
        </div>
      )}

      <div className="history-list">
        {visible.map((item) => (
          <article className="history-card" key={item.id}>
            <div className="history-card-head">
              <label className="history-check">
                <input
                  type="checkbox"
                  checked={selected.includes(item.id)}
                  onChange={() => toggleSelect(item.id)}
                  aria-label={`Select ${item.featureName}`}
                />
                <h3>{item.featureName}</h3>
              </label>
              <button type="button" className="danger-button small" onClick={() => removeItems([item.id])}>
                Delete
              </button>
            </div>

            <p>
              <strong>{text.input}:</strong> {item.inputText}
            </p>

            <p className="report-text">
              <strong>{text.result}:</strong>
              {"\n"}
              {item.resultText}
            </p>

            {item.createdAt && (
              <small>
                <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time>
              </small>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
