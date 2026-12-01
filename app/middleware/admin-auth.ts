export default defineNuxtRouteMiddleware(async () => {
  const { verifyToken } = useAdminAuth();

  const valid = await verifyToken();

  if (!valid) {
    return navigateTo("/admin");
  }
});
