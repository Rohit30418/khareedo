// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Login from "@/features/auth/Login";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email/i, { selector: "input" }), "rohit@example.com");
  await user.type(screen.getByLabelText(/password/i, { selector: "input" }), "wrongpass");
  await user.click(screen.getByRole("button", { name: /^sign in$/i }));
}

describe("Login form", () => {
  it("shows errors and does not call the API when empty", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Login />);

    await userEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(screen.getByText("Please enter your email.")).toBeTruthy();
    expect(screen.getByText("Please enter your password.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the server message for a wrong password", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Invalid email or password" }), { status: 401 })
      )
    );
    render(<Login />);

    await fillAndSubmit();

    expect(await screen.findByText("Invalid email or password")).toBeTruthy();
  });

  it("disables the button while signing in", async () => {
    // A promise that never resolves keeps the form in its loading state.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<Login />);

    await fillAndSubmit();

    const button = screen.getByRole("button", { name: /signing in/i });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});