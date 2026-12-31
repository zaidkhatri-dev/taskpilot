import { generateRandomToken, hashToken } from "@/utils/crypto/crypto.js";
import {
  getHValue,
  getHValueByToken,
  setHValue,
  delKey,
  getUserByEmail,
  createUser,
  setKeyValue,
} from "./repository.js";
import { getEmailQueue } from "@repo/email/queue";
import { serverConfig } from "@/config.js";
import { getMagicLinkKey, getWSTokenKey } from "@/utils/redis/redis.js";
import { generateMagicLink, getLinkEmailBody } from "@/utils/auth/auth.js";
import { EmailJobData } from "@repo/shared/contracts/jobs/email";
import { MagicLinkPayload } from "@app-types/redis.js";
import { AppError } from "@/errors/app-error/app-error.js";

export const generateMagicLinkService = async (email: string) => {
  const rawToken = generateRandomToken();

  const hashedToken = hashToken(rawToken);

  const MAGIC_KEY = getMagicLinkKey(email);

  const payload: MagicLinkPayload = {
    token: hashedToken,
    count: 1,
  };

  const val = await getHValue(MAGIC_KEY);

  if (val && Object.keys(val).length > 0) {
    payload.count = Number(val.count) + 1;
  }

  await setHValue(MAGIC_KEY, payload, serverConfig.AUTH_TOKEN_EXPIRY_TIME);

  const link = generateMagicLink(rawToken);
  const emailBody = getLinkEmailBody(email, link);

  const jobData: EmailJobData = {
    from: `${serverConfig.APP_NAME} <${serverConfig.SIGNIN_EMAIL}>`,
    to: email,
    subject: `Your sign-in link for ${serverConfig.APP_NAME}`,
    html: emailBody,
  };

  const emailQueue = getEmailQueue({
    redisUrl: serverConfig.REDIS_URL,
    maxRetries: serverConfig.EMAIL_WORKER_MAX_RETRY,
    attemptDelay: serverConfig.EMAIL_WORKER_ATTEMPT_DELAY,
  });
  await emailQueue.add("send-email", jobData);
};

export const verifyMagicLinkService = async (rawToken: string) => {
  const hashedToken = hashToken(rawToken);

  const result = await getHValueByToken(hashedToken);
  if (!result) {
    throw new AppError("The link is invalid or has expired", 400);
  }

  const { key, value } = result;

  if (hashedToken !== value.token) {
    throw new AppError("The link is invalid or has expired", 400);
  }

  const email = key.split(":")[1]!;

  const sessionData: {
    userId: string;
    email: string;
    isOnboarded: boolean;
  } = {
    userId: "",
    email: "",
    isOnboarded: false,
  };

  const fetchedUser = await getUserByEmail(email);

  if (!fetchedUser) {
    const user = await createUser(email);

    sessionData.userId = user.userId;
    sessionData.email = user.email;
    sessionData.isOnboarded = false;
  } else if (
    !fetchedUser.avatarId &&
    !fetchedUser.username &&
    !fetchedUser.firstName &&
    !fetchedUser.lastName
  ) {
    sessionData.userId = fetchedUser.userId;
    sessionData.email = fetchedUser.email;
    sessionData.isOnboarded = false;
  } else {
    sessionData.userId = fetchedUser.userId;
    sessionData.email = fetchedUser.email;
    sessionData.isOnboarded = true;
  }

  await delKey(key);

  return sessionData;
};

export const generateWSTokenService = async (userId: string) => {
  const rawToken = generateRandomToken();
  const hashedToken = hashToken(rawToken);
  const WS_KEY = getWSTokenKey(hashedToken);
  await setKeyValue(WS_KEY, userId, serverConfig.WS_TOKEN_EXPIRY_TIME);
  return rawToken;
};
