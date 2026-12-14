import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { storeFCMTokenToCurrentUser } from "../services/fcmTokenPersistance";

export async function fetchFcmToken() {
  if (!(await isSupported())) return;
  const token = await getToken(getMessaging(), {
    vapidKey: "BGrAALqbXgLxsAQlzzQ5CSU7xOgYCYdHAHm4zbLT4Zs0rxUTpAR7JGLOZhFH1Qq6w1zGoQLZHLKXXDMelJv5PGY",
  });
  await storeFCMTokenToCurrentUser(token);
}
