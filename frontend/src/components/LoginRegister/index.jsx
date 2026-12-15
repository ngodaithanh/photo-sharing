import { useState } from "react";
import fetchModel from "../../lib/fetchModelData";

const fields = [
  ["login_name", "Login name"], ["first_name", "First name"], ["last_name", "Last name"],
  ["location", "Location"], ["description", "Description"], ["occupation", "Occupation"],
  ["password", "Password"], ["confirmation", "Confirm password"],
];

export default function LoginRegister({ onLogin }) {
  const [loginError, setLoginError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [registering, setRegistering] = useState(false);

  async function login(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setLoginError("");
    setLoggingIn(true);
    try {
      onLogin(await fetchModel("/admin/login", { method: "POST", body }));
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoggingIn(false);
    }
  }

  async function register(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { confirmation, ...body } = Object.fromEntries(new FormData(form));
    if (confirmation !== body.password) {
      setRegistration({ error: true, message: "The passwords do not match." });
      return;
    }
    setRegistration(null);
    setRegistering(true);
    try {
      const user = await fetchModel("/user", { method: "POST", body });
      form.reset();
      setRegistration({ message: `Account ${user.login_name} created. You can now log in.` });
    } catch (error) {
      setRegistration({ error: true, message: error.message });
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div className="auth-forms">
      <form onSubmit={login}>
        <h2>Log in</h2>
        <label>Login name<input name="login_name" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button disabled={loggingIn}>Login</button>
        {loginError && <p role="alert">{loginError}</p>}
      </form>
      <form onSubmit={register}>
        <h2>Create an account</h2>
        {fields.map(([name, label]) => {
          const passwordField = name === "password" || name === "confirmation";
          const required = passwordField || ["login_name", "first_name", "last_name"].includes(name);
          return (
            <label key={name}>{label}
              {name === "description" ? <textarea name={name} /> :
                <input name={name} type={passwordField ? "password" : "text"} required={required}
                  autoComplete={passwordField ? "new-password" : name === "login_name" ? "username" : undefined} />}
            </label>
          );
        })}
        <button disabled={registering}>Register Me</button>
        {registration && <p role={registration.error ? "alert" : "status"}>{registration.message}</p>}
      </form>
    </div>
  );
}
