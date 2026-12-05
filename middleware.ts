import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Admin and API routes are not localized.
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
