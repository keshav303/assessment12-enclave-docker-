import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({
    title: "",
    category: "General",
    description: "",
  });
  const [message, setMessage] = useState("");

  const loadNotices = async () => {
    try {
      const response = await fetch("/api/notices");
      const data = await response.json();
      setNotices(data);
    } catch {
      setMessage("Unable to load notices.");
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/notices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to add notice.");
        return;
      }

      setForm({
        title: "",
        category: "General",
        description: "",
      });

      setMessage("Notice added successfully.");
      loadNotices();
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  };

  const deleteNotice = async (id) => {
    try {
      await fetch(`/api/notices/${id}`, {
        method: "DELETE",
      });

      setMessage("Notice deleted successfully.");
      loadNotices();
    } catch {
      setMessage("Unable to delete notice.");
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="tag">DOCKERIZED COMMUNITY PLATFORM</p>
          <h1>Enclave Portal</h1>
          <p className="subtitle">
            A simple notice management portal powered by React, Express,
            MongoDB, Docker and Docker Compose.
          </p>
        </div>
      </header>

      <main className="container">
        <section className="panel form-panel">
          <h2>Create Notice</h2>

          <form onSubmit={handleSubmit}>
            <label>
              Title
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter notice title"
                required
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>General</option>
                <option>Maintenance</option>
                <option>Security</option>
                <option>Event</option>
                <option>Emergency</option>
              </select>
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter notice description"
                rows="5"
                required
              />
            </label>

            <button type="submit">Publish Notice</button>
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="panel notice-panel">
          <div className="section-heading">
            <div>
              <p className="tag dark">COMMUNITY UPDATES</p>
              <h2>Latest Notices</h2>
            </div>

            <span className="count">{notices.length}</span>
          </div>

          {notices.length === 0 ? (
            <div className="empty-state">
              <h3>No notices available</h3>
              <p>Create your first notice using the form.</p>
            </div>
          ) : (
            <div className="notice-list">
              {notices.map((notice) => (
                <article className="notice-card" key={notice._id}>
                  <div>
                    <span className="category">{notice.category}</span>
                    <h3>{notice.title}</h3>
                    <p>{notice.description}</p>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => deleteNotice(notice._id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App; 