import type { UserValidateEvent } from "@netlify/functions";

import { verifyChallenge } from "../../src/contributions/verification";

export default {
  userValidate(event: UserValidateEvent) {
    // OAuth redirects cannot carry a proof. Verify these accounts on first submission.
    if (event.user.invitedAt || event.user.provider === "github") return;
    const email = event.user.email?.trim().toLowerCase();
    if (!email || !verifyChallenge("signup", email, event.user.userMetadata?.signupChallenge))
      return event.deny();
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
