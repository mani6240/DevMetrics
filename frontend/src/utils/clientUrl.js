const normalizeBasePath = (basePath = "/") => {
  if (!basePath || basePath === "/") {
    return "/";
  }

  const withLeadingSlash = basePath.startsWith("/") ? basePath : `/${basePath}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
};

export const getClientAppBasePath = () => normalizeBasePath(import.meta.env.BASE_URL || "/");

export const getRouterBasename = () => {
  const basePath = getClientAppBasePath();
  return basePath === "/" ? "/" : basePath.replace(/\/$/, "");
};

export const getClientAppUrl = () => {
  if (typeof window === "undefined") {
    return "";
  }

  return new URL(getClientAppBasePath(), window.location.origin).toString();
};
