import "./PostComposer.css";
import { useState, useEffect } from "react";
import getValidator from "../strategies/ValidationFactory";
import { saveDraftApi } from "../services/mockApi";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function PostComposer() {
  const limits = {
    Twitter: 280,
    LinkedIn: 3000,
    Instagram: 2200,
  };

  const [platform, setPlatform] = useState("Twitter");
  const [post, setPost] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedDrafts = JSON.parse(localStorage.getItem("drafts")) || [];
    setDrafts(savedDrafts);
  }, []);

  const validator = getValidator(platform);
  const isValid = validator(post);
  const remaining = limits[platform] - post.length;
  const percentage = Math.min(
    (post.length / limits[platform]) * 100,
    100
  );

  const saveDraft = async () => {
    if (!isValid) {
      toast.error("Character limit exceeded!");
      return;
    }

    if (post.trim() === "") {
      toast.warning("Write something first!");
      return;
    }

    setLoading(true);

    let success = false;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await saveDraftApi(post);
        success = true;
        break;
      } catch (error) {
        console.log("Retry:", attempt);
      }
    }

    if (!success) {
      toast.error("Failed after 3 retries");
      setLoading(false);
      return;
    }

    const newDraft = {
      id: Date.now(),
      platform,
      post,
    };

    const updatedDrafts = [...drafts, newDraft];

    setDrafts(updatedDrafts);

    localStorage.setItem("drafts", JSON.stringify(updatedDrafts));

    toast.success("Draft Saved Successfully");

    setPost("");

    setLoading(false);
  };

  const deleteDraft = (id) => {
    const updatedDrafts = drafts.filter((draft) => draft.id !== id);

    setDrafts(updatedDrafts);

    localStorage.setItem("drafts", JSON.stringify(updatedDrafts));

    toast.info("Draft Deleted");
  };

  const editDraft = (draft) => {
    setPlatform(draft.platform);
    setPost(draft.post);

    deleteDraft(draft.id);

    toast.success("Draft Loaded");
  };

  return (
    <div className="container">

      <div className="card">

        <h1 className="title">
          🚀 Social Media Post Composer
        </h1>

        <div className="field">

          <label>Select Platform</label>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option>Twitter</option>
            <option>LinkedIn</option>
            <option>Instagram</option>
          </select>

        </div>

        <div className="field">

          <label>Write Your Post</label>

          <textarea
            value={post}
            placeholder="Share your thoughts..."
            onChange={(e) => setPost(e.target.value)}
          ></textarea>

        </div>

        <div className="counter">

          <span>
            {post.length}/{limits[platform]}
          </span>

          <span>
            Remaining : {remaining}
          </span>

        </div>

        <div className="progress">

          <div
            className="progress-fill"
            style={{ width: `${percentage}%` }}
          ></div>

        </div>

        {!isValid && (
          <p className="error">
            Character limit exceeded!
          </p>
        )}

        <button
          className="save-btn"
          onClick={saveDraft}
          disabled={loading}
        >
          {loading ? "Saving..." : "💾 Save Draft"}
        </button>

        <h2 className="draft-heading">
          📂 Saved Drafts
        </h2>
                {drafts.length === 0 ? (
          <div className="empty-state">
            <h3>No Drafts Yet</h3>
            <p>Start writing and save your first draft.</p>
          </div>
        ) : (
          drafts.map((draft) => (
            <div key={draft.id} className="draft-card">

              <div className="draft-header">

                <span
                  className={`badge ${
                    draft.platform === "Twitter"
                      ? "twitter"
                      : draft.platform === "LinkedIn"
                      ? "linkedin"
                      : "instagram"
                  }`}
                >
                  {draft.platform}
                </span>

              </div>

              <p className="draft-text">
                {draft.post}
              </p>

              <div className="button-group">

                <button
                  className="edit-btn"
                  onClick={() => editDraft(draft)}
                >
                  ✏ Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteDraft(draft.id)}
                >
                  🗑 Delete
                </button>

              </div>

            </div>
          ))
        )}

      </div>

      <ToastContainer
        position="top-right"
        autoClose={2500}
        theme="colored"
      />

    </div>
  );
}

export default PostComposer;