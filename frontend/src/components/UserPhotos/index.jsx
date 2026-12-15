import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import fetchModel, { imageUrl } from "../../lib/fetchModelData";
import useModel from "../../lib/useModel";

function PhotoCard({ photo, lab2, onComment, selected }) {
  const ref = useRef(null);
  const [comment, setComment] = useState("");
  const [added, setAdded] = useState([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: "start" });
  }, [selected]);
  const storedIds = new Set(photo.comments.map(({ _id }) => _id));

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      const entry = await fetchModel(`/commentsOfPhoto/${photo._id}`, { method: "POST", body: { comment } });
      setAdded((items) => [...items, entry]);
      setComment("");
      onComment();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <article id={`photo-${photo._id}`} ref={ref} className={selected ? "photo-card selected" : "photo-card"}>
      <img className="photo" src={imageUrl(photo.file_name)} alt={photo.file_name} />
      <p><time dateTime={photo.date_time}>{new Date(photo.date_time).toLocaleString()}</time></p>
      <h3>Comments</h3>
      {photo.comments.length === 0 && added.length === 0 && <p>No comments yet.</p>}
      <ul className="photo-comments">
        {[...photo.comments, ...added.filter(({ _id }) => !storedIds.has(_id))].map((item) => (
          <li key={item._id}>
            {item.user ? <Link to={`/users/${item.user._id}`}>{item.user.first_name} {item.user.last_name}</Link> : "Unknown user"}
            <time dateTime={item.date_time}>{new Date(item.date_time).toLocaleString()}</time>
            <p>{item.comment}</p>
          </li>
        ))}
      </ul>
      {!lab2 && <form className="comment-form" onSubmit={submit}>
        <label htmlFor={`comment-${photo._id}`}>Add a comment</label>
        <textarea id={`comment-${photo._id}`} value={comment} onChange={(event) => setComment(event.target.value)} required />
        <button disabled={sending || !comment.trim()}>Post comment</button>
        {error && <p role="alert">{error}</p>}
      </form>}
    </article>
  );
}

export default function UserPhotos({ lab2, version, onComment }) {
  const { userId, photoId } = useParams();
  const { data: photos, error } = useModel(`/photosOfUser/${userId}`, version);
  if (error) return <p role="alert">{error.message}</p>;
  if (!photos) return <p>Loading photos…</p>;
  return (
    <section>
      <h2>Photos</h2>
      <Link to={`/users/${userId}`}>Back to profile</Link>
      {photos.length === 0 && <p>No photos yet.</p>}
      {photoId && !photos.some((photo) => photo._id === photoId) && <p role="alert">Photo not found.</p>}
      {photos.map((photo) => <PhotoCard key={photo._id} photo={photo} lab2={lab2} onComment={onComment} selected={photoId === photo._id} />)}
    </section>
  );
}
