export const getMagicLinkKey = (email: string) => {
  return `link:${email}`;
};

export const getSessionKey = (token: string) => {
  return `session:${token}`;
};

export const getWSTokenKey = (token: string) => {
  return `ws:${token}`;
};
