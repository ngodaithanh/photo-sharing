import { Link, useParams } from "react-router-dom";
import useModel from "../../lib/useModel";

export default function UserDetail() {
  const { userId } = useParams();
  const { data: user, error } = useModel(`/user/${userId}`);
  if (error) return <p role="alert">{error.message}</p>;
  if (!user) return <p>Loading profile…</p>;
  return (
    <section>
      <h2>{user.first_name} {user.last_name}</h2>
      <dl>
        <dt>Location</dt><dd>{user.location || "—"}</dd>
        <dt>Occupation</dt><dd>{user.occupation || "—"}</dd>
        <dt>Description</dt><dd>{user.description || "—"}</dd>
      </dl>
      <Link to={`/photos/${user._id}`}>View photos</Link>
    </section>
  );
}
