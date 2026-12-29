import { AvatarId } from "../user/avatar.js";
import { WSResponse } from "./common.js";

export interface ActiveUserData {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  avatarId: AvatarId | null;
}

export type ActiveUsersResponse = WSResponse<"active-users", ActiveUserData[]>;
