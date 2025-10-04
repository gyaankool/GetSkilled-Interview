// No authentication middleware needed - app works without login
export default function middleware() {
  // Allow all requests to pass through
  return;
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
