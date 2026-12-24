import register from "./register.service.js";
import login from "./login.service.js";
import refreshAuthentication from "./refresh.service.js";
import authenticateAccessToken from "./authenticate.service.js";

import {
  createAuthenticationSession,
  revokeUserSession,
  getSessions,
} from "./session.service.js";

import { logout, logoutAll } from "./logout.service.js";

export {
  register,
  login,
  refreshAuthentication,
  authenticateAccessToken,
  createAuthenticationSession,
  revokeUserSession,
  getSessions,
  logout,
  logoutAll,
};
