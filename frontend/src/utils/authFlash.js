const FLASH_KEY = "devmetrics_auth_flash";

export const setAuthFlash = (payload) => {
  sessionStorage.setItem(FLASH_KEY, JSON.stringify(payload));
};

export const consumeAuthFlash = () => {
  const raw = sessionStorage.getItem(FLASH_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(FLASH_KEY);

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
