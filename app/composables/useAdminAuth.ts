export const useAdminAuth = () => {
  const config = useRuntimeConfig();

  const login = async (email: string, password: string) => {
    const response: any = await $fetch(
      `${config.public.baseUrl}/public/user/login`,
      {
        method: "POST",
        params: {
          email: email,
          password: password,
        },
      },
    );
  };

  const logout = async () => {
    const response: any = await $fetch(`${config.public.baseUrl}/user/logout`, {
      method: "POST",
      credentials: "include",
    });
  };

  const verifyToken = async () => {
    try {
      await $fetch(`${config.public.baseUrl}/user/verify`, {
        method: "GET",
        credentials: "include",
      });

      return true;
    } catch {
      return false;
    }
  };

  return {
    login,
    logout,
    verifyToken,
  };
};
