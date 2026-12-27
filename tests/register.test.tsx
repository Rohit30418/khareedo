// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Register from "@/features/auth/Register";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  push.mockClear();
});

function stubFetch(status: number, body: object) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function fillForm(confirmPassword = "secret123") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name *"), "Rohit Pant");
  await user.type(screen.getByLabelText("Email address *"), "Rohit@Example.com");
  await user.type(screen.getByLabelText("Password *"), "secret123");
  await user.type(screen.getByLabelText("Confirm password *"), confirmPassword);
  await user.click(screen.getByRole("checkbox"));
  await user.click(screen.getByRole("button", { name: /create account/i }));
}

describe("Register form", () => {
  it("shows errors and does not call the API when empty", async () => {
    const fetchMock = stubFetch(201, {});
    render(<Register />);

    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText("Please enter your full name.")).toBeTruthy();
    expect(screen.getByText("Please enter your email.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows an error when passwords do not match", async () => {
    const fetchMock = stubFetch(201, {});
    render(<Register />);

    await fillForm("different123");

    expect(screen.getByText("Passwords do not match.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the data and goes to login on success", async () => {
    const fetchMock = stubFetch(201, { success: true });
    render(<Register />);

    await fillForm();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/login"));
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent.email).toBe("rohit@example.com");
    expect(sent).not.toHaveProperty("confirmPassword");
  });

  it("shows the server message for a duplicate email", async () => {
    stubFetch(409, { success: false, message: "Email already registered" });
    render(<Register />);

    await fillForm();

    expect(await screen.findByText("Email already registered")).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });
});
