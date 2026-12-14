import type { UserValidateEvent } from "@netlify/functions";

import { verifyChallenge } from "../../src/contributions/verification";

export default {
  async userValidate(event: UserValidateEvent) {
    // OAuth redirects cannot carry a Turnstile token. Verify these accounts on first submission.
    if (event.user.invitedAt || event.user.provider === "github") return;
    if (!(await verifyChallenge(event.user.userMetadata?.signupChallenge))) return event.deny();
    const userMetadata = { ...event.user.userMetadata };
    delete userMetadata.signupChallenge;
    return {
      user: {
        ...event.user,
        userMetadata,
        appMetadata: { ...event.user.appMetadata, oadbVerified: true },
      },
    };
  },
};
