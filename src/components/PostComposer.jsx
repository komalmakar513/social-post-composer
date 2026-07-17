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
    <div
      style={{
        width: "700px",
        margin: "30px auto",
        background: "white",
        padding: "20px",
        borderRadius: "10px",
      }}
    >
      <h1>Social Media Post Composer</h1>

      <br />

      <label>Select Platform</label>

      <br />
      <br />

      <select
        value={platform}
        onChange={(e) => setPlatform(e.target.value)}
      >
        <option>Twitter</option>
        <option>LinkedIn</option>
        <option>Instagram</option>
      </select>

      <br />
      <br />

      <textarea
        rows="8"
        cols="70"
        value={post}
        placeholder="Write your post..."
        onChange={(e) => setPost(e.target.value)}
      ></textarea>

      <br />
      <br />

      <p>
        Characters : {post.length}/{limits[platform]}
      </p>

      <p>Remaining : {remaining}</p>

      {!isValid && (
        <p style={{ color: "red" }}>
          Character limit exceeded!
        </p>
      )}

      <button onClick={saveDraft} disabled={loading}>
        {loading ? "Saving..." : "Save Draft"}
      </button>

      <hr />

      <h2>Saved Drafts</h2>

      {drafts.length === 0 ? (
        <p>No drafts available.</p>
      ) : (
        drafts.map((draft) => (
          <div
            key={draft.id}
            style={{
              border: "1px solid gray",
              padding: "15px",
              marginBottom: "15px",
              borderRadius: "8px",
            }}
          >
            <h3>{draft.platform}</h3>

            <p>{draft.post}</p>

            <button onClick={() => editDraft(draft)}>
              Edit
            </button>

            <button
              onClick={() => deleteDraft(draft.id)}
              style={{ marginLeft: "10px" }}
            >
              Delete
            </button>
          </div>
        ))
      )}

      <ToastContainer />
    </div>
  );
}

export default PostComposer;