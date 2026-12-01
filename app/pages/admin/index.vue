<script setup lang="ts">
import { EyeIcon, EyeOffIcon, LockKeyholeIcon } from "@lucide/vue";

definePageMeta({
  layout: false,
});

const { verifyToken, login } = useAdminAuth();

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const loading = ref(false);
const errorMessage = ref("");

onMounted(async () => {
  if (await verifyToken()) {
    await navigateTo("/admin/dashboard");
  }
});

const submitLogin = async () => {
  errorMessage.value = "";
  loading.value = true;

  try {
    await login(email.value, password.value);
    await navigateTo("/admin/dashboard");
  } catch (error: any) {
    errorMessage.value = "Unable to sign in. Please check your credentials.";
    console.error("Login error:", errorMessage.value);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <main
    class="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-5 py-10"
  >
    <div class="w-full max-w-md">
      <div class="mb-9 text-center">
        <div
          class="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl bg-primary text-white"
        >
          <LockKeyholeIcon class="size-6" />
        </div>

        <h1 class="font-display text-3xl text-[#20211F]">Vinteque Admin</h1>

        <p class="mt-2 text-sm text-[#676961]">
          Sign in to manage your submissions.
        </p>
      </div>

      <UiCard class="border-[#D7D5CE] bg-white shadow-sm">
        <UiCardHeader>
          <UiCardTitle class="font-display text-xl"> Welcome back </UiCardTitle>
          <UiCardDescription>
            Enter your administrator credentials to continue.
          </UiCardDescription>
        </UiCardHeader>

        <UiCardContent>
          <form class="space-y-5" @submit.prevent="submitLogin">
            <div class="space-y-2">
              <UiLabel for="email">Email address</UiLabel>
              <UiInput
                id="email"
                v-model="email"
                type="email"
                placeholder="admin@example.com"
                autocomplete="username"
                required
              />
            </div>

            <div class="space-y-2">
              <UiLabel for="password">Password</UiLabel>

              <div class="relative">
                <UiInput
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  class="pr-11"
                  required
                />

                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-[#676961] hover:text-primary"
                  @click="showPassword = !showPassword"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  <EyeOffIcon v-if="showPassword" class="size-4" />
                  <EyeIcon v-else class="size-4" />
                </button>
              </div>
            </div>

            <p v-if="errorMessage" class="text-sm text-destructive">
              {{ errorMessage }}
            </p>

            <UiButton
              type="submit"
              class="h-11 w-full bg-primary text-white hover:bg-primary/90"
              :disabled="loading"
            >
              {{ loading ? "Signing in..." : "Sign in" }}
            </UiButton>
          </form>
        </UiCardContent>
      </UiCard>

      <p class="mt-8 text-center text-xs text-[#85867F]">
        Vinteque Administration · Secure access
      </p>
    </div>
  </main>
</template>
