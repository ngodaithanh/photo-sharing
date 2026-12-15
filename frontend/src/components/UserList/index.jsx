import { Link } from "react-router-dom";
import useModel from "../../lib/useModel";

export default function UserList({ version }) {
  const { data: users, error } = useModel("/user/list");
  const { data: counts, error: countError } = useModel("/user/counts", version);
  return (
    <nav aria-label="People">
      <h2>People</h2>
      {error && <p role="alert">{error.message}</p>}
      {countError && <p role="alert">{countError.message}</p>}
      {!users && !error && <p>Loading people…</p>}
      <ul className="people">
        {users?.map((user) => {
          const name = `${user.first_name} ${user.last_name}`;
          const photoCount = counts?.photos[user._id] ?? 0;
          const commentCount = counts?.comments[user._id] ?? 0;
          return (
            <li key={user._id}>
              <Link className="person" to={`/users/${user._id}`}>{name}</Link>
              {counts && <>
                <span className="bubble photos" aria-label={`${photoCount} photos`} title="Photos">{photoCount}</span>
                <Link className="bubble comments" to={`/comments/${user._id}`} aria-label={`${commentCount} comments by ${name}`} title="View comments">{commentCount}</Link>
              </>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
