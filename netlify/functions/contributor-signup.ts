import type { UserValidateEvent } from "@netlify/functions";

import { connect } from "../../src/contributions/profiles";
import { verifyChallenge } from "../../src/contributions/verification";

export default {
  async userValidate(event: UserValidateEvent) {
    // OAuth redirects cannot carry a proof. Verify these accounts on first submission.
    if (event.user.invitedAt) return;
    if (event.user.provider === "github") {
      // Only the provider-supplied avatar at account creation is trustworthy.
      // Subsequent profile metadata can be changed by the account owner.
      const avatar = event.user.pictureUrl ?? event.user.userMetadata?.avatar_url;
      const id =
        typeof avatar === "string" &&
        avatar.match(/^https:\/\/avatars\.githubusercontent\.com\/u\/([1-9]\d*)(?:\?.*)?$/)?.[1];
      if (id && Number.isSafeInteger(Number(id)))
        await connect(event.user.id, { githubId: Number(id) }, true);
      return;
    }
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
