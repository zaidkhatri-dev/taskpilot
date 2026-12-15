import { describe, expect, test } from "bun:test";
import { serverConfig } from "@/config.js";
import { getWorkspaceInvitationEmailBody } from "./workspace.js";

describe("workspace utils", () => {
  test("getWorkspaceInvitationEmailBody includes email, link, uppercased workspace name, and app name", () => {
    const email = "invitee@example.com";
    const link = "https://example.com/invite?token=xyz";
    const workspaceName = "Acme Corp";

    const html = getWorkspaceInvitationEmailBody(email, link, workspaceName);

    expect(html).toContain(email);
    expect(html).toContain(link);
    expect(html).toContain("ACME CORP");
    expect(html).toContain(serverConfig.APP_NAME);
  });
});
