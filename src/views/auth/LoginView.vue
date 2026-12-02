<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/auth";
import { translateError } from "@/i18n";

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();

const email = ref("superadmin@example.com");
const password = ref("password");
const error = ref("");
const showPassword = ref(false);

const passwordInputType = computed(() =>
  showPassword.value ? "text" : "password",
);

// const demoAccounts = {
//   admin: { email: "admin@mfi.com", password: "password" },
//   it: { email: "it.manager@mfi.com", password: "password" },
//   finance: { email: "finance.manager@mfi.com", password: "password" },
//   hr: { email: "hr.manager@mfi.com", password: "password" },
// };

// const demoAccountLabels = {
//   admin: "Admin",
//   it: "IT Manager",
//   finance: "Finance Manager",
//   hr: "HR Manager",
// };

// function useDemoAccount(key) {
//   const account = demoAccounts[key];
//   if (!account) return;
//   email.value = account.email;
//   password.value = account.password;
// }

async function submit() {
  error.value = "";
  try {
    await auth.login({
      email: email.value.trim(),
      password: password.value,
    });
    await auth.fetchMe();
    router.replace({ name: "dashboard" });
  } catch (e) {
    error.value = e.status === 400 ? t("login.invalid") : translateError(e);
  }
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center bg-secondary bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[size:18px_18px] px-4 py-8"
  >
    <div
      class="w-full max-w-[530px] rounded-[28px] bg-accent p-7 shadow-[0_20px_36px_rgba(0,0,0,0.22)] ring-1 ring-slate-200"
    >
      <div
        class="mx-auto mb-5 flex h-[100px] w-[80px] items-center justify-center rounded-[18px] bg-btn "
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-9 w-9 stroke-accent"
          fill="none"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          role="img"
          aria-label="Asset logo"
        >
          <path
            d="M7.5 6.75A2.25 2.25 0 0 1 9.75 4.5h4.5a2.25 2.25 0 0 1 2.25 2.25v.75H18a2.25 2.25 0 0 1 2.25 2.25v7.5A2.25 2.25 0 0 1 18 17.25H6a2.25 2.25 0 0 1-2.25-2.25v-7.5A2.25 2.25 0 0 1 6 7.5h1.5v-.75Zm3.75 0v.75h4.5v-.75a1.5 1.5 0 0 0-1.5-1.5h-1.5a1.5 1.5 0 0 0-1.5 1.5Z"
          />
          <path d="M9 12.75h6M9 15.75h4.5" />
        </svg>
      </div>

      <div class="mb-6 text-center">
        <h1
          class="text-[2.2rem] font-bold leading-[1.08] tracking-[-0.06em] text-secondary"
        >
          Asset Management System
        </h1>
        <p class="mt-2 flex items-center justify-center gap-2 text-[0.96rem] text-slate-500">
          <span class="font-semibold text-slate-700">Microfinance Institution</span>
          <span class="text-slate-400">•</span>
          <span class="font-medium text-slate-600">Sign in to continue</span>
        </p>
      </div>

      <form class="space-y-1" @submit.prevent="submit">
        <div>
          <label
            for="email"
            class="mb-2 block text-sm font-semibold text-slate-700"
            >Email Address</label
          >
          <div
            class="flex h-[48px] items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50 transition focus-within:border-secondary focus-within:bg-white focus-within:ring-2 focus-within:ring-secondary/15"
          >
            <div
              class="flex h-full w-[46px] items-center justify-center text-slate-500"
            >
              <svg
                viewBox="0 0 24 24"
                class="h-4 w-4 stroke-current"
                fill="none"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M3.75 6.75A1.75 1.75 0 0 1 5.5 5h13a1.75 1.75 0 0 1 1.75 1.75v10.5A1.75 1.75 0 0 1 18.5 19h-13A1.75 1.75 0 0 1 3.75 17.25V6.75Zm1.75.2 6.5 4.75 6.5-4.75"
                />
              </svg>
            </div>
            <input
              id="email"
              v-model="email"
              autocomplete="email"
              required
              class="h-full w-full border-0 bg-transparent px-3 text-base text-slate-800 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            for="password"
            class="mb-2 block text-sm font-semibold text-slate-700"
            >Password</label
          >
          <div
            class="flex h-[48px] items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50 transition focus-within:border-secondary focus-within:bg-white focus-within:ring-2 focus-within:ring-secondary/15"
          >
            <div
              class="flex h-full w-[46px] items-center justify-center text-slate-500"
            >
              <svg
                viewBox="0 0 24 24"
                class="h-4 w-4 stroke-current"
                fill="none"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M7.5 10V8.25A4.5 4.5 0 1 1 16.5 8.25V10M6 10h12a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 18 19H6a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 6 10Zm6 2.25v3"
                />
              </svg>
            </div>
            <input
              id="password"
              v-model="password"
              :type="passwordInputType"
              autocomplete="current-password"
              required
              class="h-full w-full border-0 bg-transparent px-3 text-base text-slate-800 outline-none"
            />
            <button
              type="button"
              class="flex h-full w-[46px] items-center justify-center text-slate-500 transition hover:text-slate-700"
              @click="showPassword = !showPassword"
              aria-label="Toggle password visibility"
            >
              <svg
                viewBox="0 0 24 24"
                class="h-4 w-4 stroke-current"
                fill="none"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M2.25 12s3.5-6.75 9.75-6.75S21.75 12 21.75 12 18.25 18.75 12 18.75 2.25 12 2.25 12Zm9.75 3.75A3.75 3.75 0 1 0 12 8.25a3.75 3.75 0 0 0 0 7.5Z"
                />
              </svg>
            </button>
          </div>
        </div>

        <p v-if="error" class="text-sm font-medium text-red-600" role="alert">
          {{ error }}
        </p>

        <div class="flex items-center justify-between gap-3 pt-1">
          <label class="inline-flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" class="h-4 w-4 accent-btn" />
            <span>Remember me</span>
          </label>
          <a
            href="#"
            class="text-sm font-semibold text-btn hover:text-secondary/80"
            >Forgot Password?</a
          >
        </div>

        <button
          type="submit"
          class="mt-2 h-[50px] w-full rounded-xl bg-btn text-[0.98rem] font-bold text-accent transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          :disabled="auth.loading"
        >
          {{ auth.loading ? t("login.submitting") : "Sign In" }}
        </button>

        <p class="pt-1 text-center text-[0.95rem] text-slate-500">
          Don’t have an account?
          <a href="#" class="font-semibold text-btn hover:text-secondary/80"
            >Register Now</a
          >
        </p>
      </form>

      <!-- <div
        class="mt-6 rounded-xl border border-secondary/30 bg-secondary/10 px-4 py-4 shadow-inner"
      >
        <p class="mb-3 text-[0.74rem] font-bold uppercase tracking-[0.12em] text-slate-700">
          Demo Accounts
          <span class="ml-2 text-[0.7rem] font-medium normal-case tracking-normal text-slate-500">(password: password)</span>
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="(account, key) in demoAccounts"
            :key="key"
            type="button"
            class="rounded-lg border border-secondary/20 bg-secondary px-3 py-2 text-xs font-semibold text-accent transition hover:bg-secondary/10"
            @click="useDemoAccount(key)"
          >
            {{ demoAccountLabels[key] }}
          </button>
        </div>
      </div> -->
    </div>
  </div>
</template>
