import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import TopBar from "./components/TopBar";
import LoginRegister from "./components/LoginRegister";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import fetchModel from "./lib/fetchModelData";
import "./App.css";

function PhotoApp() {
  const navigate = useNavigate();
  const [session, setSession] = useState(undefined);
  const [error, setError] = useState("");
  const [countVersion, setCountVersion] = useState(0);
  const [photoVersion, setPhotoVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchModel("/admin/session", { signal: controller.signal })
      .then(setSession)
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) setSession(null);
        else setError(failure.message);
      });
    return () => controller.abort();
  }, []);

  const lab2 = Boolean(session?.lab2);
  const user = session?._id ? session : null;
  const canBrowse = lab2 || user;
  const updateCounts = () => setCountVersion((value) => value + 1);

  return (
    <>
      <TopBar user={user} lab2={lab2}
        onLogout={() => { setSession(null); navigate("/login", { replace: true }); }}
        onUpload={(photo) => {
          updateCounts();
          setPhotoVersion((value) => value + 1);
          navigate(`/photos/${photo.user_id}/${photo._id}`);
        }} />
      {error && <main><p role="alert">{error}</p></main>}
      {session === undefined && !error && <main><p>Loading…</p></main>}
      {session === null && <main>
        <Routes>
          <Route path="/login" element={<LoginRegister onLogin={(account) => {
            setSession(account);
            navigate(`/users/${account._id}`, { replace: true });
          }} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>}
      {canBrowse && <div className="layout">
        <aside><UserList version={countVersion} /></aside>
        <main>
          <Routes>
            <Route path="/users/:userId" element={<UserDetail />} />
            <Route path="/photos/:userId/:photoId?" element={<UserPhotos lab2={lab2} version={photoVersion} onComment={updateCounts} />} />
            <Route path="/comments/:userId" element={<UserComments />} />
            <Route path="/users" element={<p>Select a person to see their profile.</p>} />
            <Route path="*" element={<Navigate to={user ? `/users/${user._id}` : "/users"} replace />} />
          </Routes>
        </main>
      </div>}
    </>
  );
}

export default function App() {
  return <BrowserRouter><PhotoApp /></BrowserRouter>;
}
