import { useRef, useState } from "react";
import fetchModel from "../../lib/fetchModelData";

export default function TopBar({ user, lab2, onLogout, onUpload }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    const body = new FormData();
    body.append("photo", file);
    try {
      onUpload(await fetchModel("/photos/new", { method: "POST", body }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setUploading(false);
    }
  }

  async function logout() {
    setError("");
    try {
      await fetchModel("/admin/logout", { method: "POST" });
      onLogout();
    } catch (failure) {
      if (failure.status === 400) onLogout();
      else setError(failure.message);
    }
  }

  return (
    <header className="toolbar">
      <h1>Photo Sharing</h1>
      {lab2 ? <span>Lab 2</span> : <span>{user ? `Hi ${user.first_name}` : "Please Login"}</span>}
      {user && <>
        <input ref={fileInput} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={upload} />
        <button disabled={uploading} onClick={() => fileInput.current.click()}>{uploading ? "Uploading…" : "Add Photo"}</button>
        <button disabled={uploading} onClick={logout}>Logout</button>
      </>}
      {error && <p role="alert">{error}</p>}
    </header>
  );
}
