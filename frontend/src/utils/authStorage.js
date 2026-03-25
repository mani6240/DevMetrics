const TOKEN_KEY = "devmetrics_token";
const USER_KEY = "devmetrics_user";

const readJson = (key) => {
  const rawValue = sessionStorage.getItem(key);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
};

export const getStoredToken = () => sessionStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => readJson(USER_KEY);

export const setStoredAuth = (token, user) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const setStoredUser = (user) => {
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearStoredAuth = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};
