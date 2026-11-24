import { context, User } from "@devvit/web/server";
import { T2 } from "@devvit/web/shared";
import { UserAboutResponse } from "@devvit/protos/types/devvit/plugin/redditapi/users/users_msg.js";
import { getExtendedDevvit } from "./extendedDevvit.js";

async function getRawUserData (username: string): Promise<UserAboutResponse | undefined> {
    let userAboutResponse: UserAboutResponse | undefined;

    try {
        userAboutResponse = await getExtendedDevvit().redditAPIPlugins.Users.UserAbout({ username }, context.metadata);
    } catch (error) {
        if (error instanceof Error && (error.message.includes("404 Not Found") || error.message.includes("403 Forbidden"))) {
            return;
        }
        throw error; // Rethrow the error if it's not a 404 or 403
    }

    return userAboutResponse;
}

export interface UserExtended {
    createdAt: Date;
    commentKarma: number;
    displayName?: string;
    hasVerifiedEmail: boolean;
    id: T2;
    isAdmin: boolean;
    isGold: boolean;
    isModerator: boolean;
    linkKarma: number;
    nsfw: boolean;
    username: string;
    userDescription?: string;
    isSuspended?: boolean;
}

export async function getUserExtended (username: string): Promise<UserExtended | undefined> {
    const rawUserData = await getRawUserData(username);
    if (!rawUserData?.data) {
        return;
    }

    const userExtendedVal = {
        createdAt: new Date((rawUserData.data.created ?? 0) * 1000),
        commentKarma: rawUserData.data.commentKarma ?? 0,
        displayName: rawUserData.data.subreddit?.title,
        hasVerifiedEmail: rawUserData.data.hasVerifiedEmail ?? false,
        id: `t2_${rawUserData.data.id ?? ""}`,
        isAdmin: rawUserData.data.isEmployee ?? false,
        isGold: rawUserData.data.isGold ?? false,
        isModerator: rawUserData.data.isMod ?? false,
        linkKarma: rawUserData.data.linkKarma ?? 0,
        nsfw: rawUserData.data.subreddit?.over18 ?? false,
        username: rawUserData.data.name ?? "",
        userDescription: rawUserData.data.subreddit?.publicDescription,
        isSuspended: rawUserData.data.isSuspended ?? false,
    } satisfies UserExtended;

    return userExtendedVal;
}

export function getUserExtendedFromUser (user: User): UserExtended {
    return {
        createdAt: user.createdAt,
        commentKarma: user.commentKarma,
        hasVerifiedEmail: user.hasVerifiedEmail,
        id: user.id,
        isAdmin: user.isAdmin,
        isGold: user.hasRedditPremium,
        isModerator: user.isModerator,
        linkKarma: user.linkKarma,
        nsfw: user.nsfw,
        username: user.username,
        displayName: user.displayName,
        userDescription: user.about,
        isSuspended: false,
    };
}
