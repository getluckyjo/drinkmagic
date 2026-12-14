import type { Instrumentation } from "next";

/**
 * Logs every server error as one JSON line, so Vercel's logs can be searched and alerted on
 * ("[server-error]"). A hosted error tracker (Sentry) can hook in here later. The query string
 * is dropped because confirmation links carry secret tokens there.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const e = err as { message?: unknown; digest?: unknown; stack?: unknown };
  console.error(
    "[server-error]",
    JSON.stringify({
      message: typeof e?.message === "string" ? e.message : String(err),
      digest: typeof e?.digest === "string" ? e.digest : undefined,
      method: request.method,
      path: request.path.split("?")[0],
      route: context.routePath,
      kind: context.routeType,
      stack: typeof e?.stack === "string" ? e.stack.split("\n").slice(0, 6).join("\n") : undefined,
    }),
  );
};
