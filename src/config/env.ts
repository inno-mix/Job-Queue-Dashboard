const env = {
  apiUrl: import.meta.env["VITE_API_URL"] as string,
  wsUrl: import.meta.env["VITE_WS_URL"] as string,
} as const;

if (!env.apiUrl) {
  throw new Error("VITE_API_URL is not defined");
}

if (!env.wsUrl) {
  throw new Error("VITE_WS_URL is not defined");
}

export { env };
