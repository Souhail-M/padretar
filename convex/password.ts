import { ConvexError, v } from "convex/values";
import {
  getAuthSessionId,
  invalidateSessions,
  modifyAccountCredentials,
  retrieveAccount,
} from "@convex-dev/auth/server";
import { action, internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { requireActive, requireAdmin, requireTarget } from "./lib/auth";

/**
 * Forgotten passwords.
 *
 * One door, on purpose: the in-person reset. An employee and the responsable
 * stand in the same room, so the responsable resets it from the employee's
 * fiche and says the new password out loud.
 *
 * There is no emailed self-service reset, so the responsable's own password is
 * the one case with nobody above them — `resetByEmail` below is the only way
 * back in for it, run from a terminal that already holds the deployment's
 * admin key. See convex/auth.ts for why the Password provider's `reset` is left
 * unset.
 */

/** The rule the Password provider applies on sign-up; a reset must not be a way around it. */
function checkPassword(password: string) {
  if (password.trim().length < 8) {
    throw new ConvexError("Mot de passe trop court (8 caractères minimum)");
  }
}

/**
 * The target's login email, which is also their credential's account id.
 *
 * Separate from the action because credentials can only be changed from an
 * action, and an action has no database — the admin check has to happen in a
 * query. Convex passes the caller's identity through `runQuery`, so
 * `requireAdmin` guards this exactly as it guards every other admin function.
 */
export const emailOf = internalQuery({
  args: { userId: v.id("users") },
  returns: v.string(),
  handler: async (ctx, { userId }) => {
    const admin = await requireAdmin(ctx);
    const user = await requireTarget(ctx, admin, userId);
    if (!user.email) throw new ConvexError("Employé introuvable");
    return user.email;
  },
});

/** Set an employee's password. Admin only. */
export const resetForEmployee = action({
  args: { userId: v.id("users"), password: v.string() },
  returns: v.null(),
  handler: async (ctx, { userId, password }) => {
    checkPassword(password);
    const email = await ctx.runQuery(internal.password.emailOf, { userId });

    await modifyAccountCredentials<DataModel>(ctx, {
      provider: "password",
      account: { id: email, secret: password.trim() },
    });

    // The old password is gone, so the sessions opened with it should go too:
    // a phone left signed in would otherwise keep the access this reset was
    // meant to take back. An admin resetting their own password is signed out
    // here as well, which is correct — they sign back in with the new one.
    await invalidateSessions<DataModel>(ctx, { userId });
    return null;
  },
});

/** The signed-in user's own id and login email, for changeMine. */
export const myAccount = internalQuery({
  args: {},
  returns: v.object({ userId: v.id("users"), email: v.string() }),
  handler: async (ctx) => {
    const user = await requireActive(ctx);
    if (!user.email) throw new ConvexError("Utilisateur introuvable");
    return { userId: user._id, email: user.email };
  },
});

/**
 * Change one's own password — the follow-up to an in-person reset, so the
 * password the responsable read out loud stops working.
 *
 * The current password is checked first: a phone left unlocked must not be
 * enough to lock its owner out. Every other session is closed, this one is
 * kept, so whoever saw the old password is out and the employee is not.
 */
export const changeMine = action({
  args: { current: v.string(), next: v.string() },
  returns: v.null(),
  handler: async (ctx, { current, next }) => {
    checkPassword(next);
    const { userId, email } = await ctx.runQuery(internal.password.myAccount, {});

    try {
      await retrieveAccount<DataModel>(ctx, {
        provider: "password",
        account: { id: email, secret: current },
      });
    } catch (error) {
      // Convex Auth's own rate limit on failed checks applies here too.
      throw new ConvexError(
        String(error).includes("TooManyFailedAttempts")
          ? "Trop d'essais. Réessayez dans une heure."
          : "Mot de passe actuel incorrect",
      );
    }

    await modifyAccountCredentials<DataModel>(ctx, {
      provider: "password",
      account: { id: email, secret: next.trim() },
    });

    const sessionId = await getAuthSessionId(ctx);
    await invalidateSessions<DataModel>(ctx, {
      userId,
      except: sessionId ? [sessionId] : [],
    });
    return null;
  },
});

/**
 * The way back in for the responsable locked out of their own account, since
 * nobody can reset it for them and there is no email to fall back on.
 *
 *   npx convex run password:resetByEmail '{"email":"vous@example.com","password":"…"}'
 *   npx convex run password:resetByEmail '{...}' --prod    # production
 *
 * `internalAction` is unreachable from the browser: only the CLI and the
 * Convex dashboard can call it, and both already hold the deployment's admin
 * key. That key is the credential here — there is no second door to guard.
 *
 * Practical consequence worth stating plainly: this requires shell access to
 * the deployment. Losing the responsable's password without it means the shop
 * has no way in through the app, and recovery starts from the Convex dashboard.
 */
export const resetByEmail = internalAction({
  args: { email: v.string(), password: v.string() },
  returns: v.null(),
  handler: async (ctx, { email, password }) => {
    checkPassword(password);
    await modifyAccountCredentials<DataModel>(ctx, {
      provider: "password",
      // Accounts are stored under the lowercased email (convex/auth.ts
      // `profile`), so the address typed at the terminal is normalised the
      // same way rather than silently missing the account.
      account: { id: email.trim().toLowerCase(), secret: password.trim() },
    });
    return null;
  },
});
