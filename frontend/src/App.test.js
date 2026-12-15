import { render, screen } from "@testing-library/react";
import App from "./App";

const previousFetch = global.fetch;
afterEach(() => { global.fetch = previousFetch; });

test("redirects a signed-out deep link to login without fetching a user list", async () => {
  window.history.replaceState({}, "", "/photos/123");
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 401,
    text: async () => "Please Login.",
  });
  render(<App />);
  expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch.mock.calls[0][0]).toBe("/api/admin/session");
});
