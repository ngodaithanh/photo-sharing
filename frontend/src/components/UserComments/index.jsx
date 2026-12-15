import { Link, useParams } from "react-router-dom";
import useModel from "../../lib/useModel";
import { imageUrl } from "../../lib/fetchModelData";

export default function UserComments() {
  const { userId } = useParams();
  const { data: comments, error } = useModel(`/commentsByUser/${userId}`);
  if (error) return <p role="alert">{error.message}</p>;
  if (!comments) return <p>Loading comments…</p>;
  return (
    <section>
      <h2>Comments by this user</h2>
      <Link to={`/users/${userId}`}>Back to profile</Link>
      {comments.length === 0 && <p>No comments yet.</p>}
      <ul className="history">
        {comments.map((item) => (
          <li key={item._id}>
            <Link to={`/photos/${item.user_id}/${item.photo_id}`}>
              <img src={imageUrl(item.file_name)} alt="" />
              <span>{item.comment}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
