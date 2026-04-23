<script lang="ts">
  import { router } from '@inertiajs/svelte'
  import { password_generator } from '$lib/utils/password';
  import { Toast } from '$lib/toast';
  import { fly } from 'svelte/transition';

  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Alert, AlertDescription } from '$lib/components/ui/alert';
  import { Eye, EyeOff, Leaf } from '@lucide/svelte';

  interface RegisterForm {
    email: string;
    password: string;
    name: string;
    phone: string;
    password_confirmation: string;
  }

  let form: RegisterForm = $state({
    email: '',
    password: '',
    name: '',
    phone: '',
    password_confirmation: '',
  });

  let showPassword = $state(false);
  let showConfirm = $state(false);

  let { error }: { error?: string } = $props();

  $effect(() => {
    if (error) Toast(error, 'error');
  });

  function submitForm(): void {
    if (form.password != form.password_confirmation) {
      Toast("Password dan konfirmasi password harus sama", "error");
      return;
    }
    form.phone = form.phone.toString()
    router.post("/register", form as Record<string, unknown>, {})
  }

  function generatePassword(): void {
    const retVal = password_generator(10);
    form.password = retVal;
    form.password_confirmation = retVal;
  }
</script>

<div class="min-h-screen bg-green-50 dark:bg-gray-900 text-green-900 dark:text-gray-100 font-sans relative overflow-hidden transition-colors">

  <div class="absolute top-0 right-0 w-96 h-96 bg-green-200/40 dark:bg-green-900/20 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
  <div class="absolute bottom-0 left-0 w-64 h-64 bg-green-300/30 dark:bg-green-900/10 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

  <nav class="fixed top-0 left-0 right-0 z-50 px-6 sm:px-12 flex justify-between items-center py-4 bg-green-50/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-green-100 dark:border-gray-700 transition-colors">
    <button onclick={() => router.visit('/')} class="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer">
      <div class="w-8 h-8 bg-green-700 rounded-lg flex items-center justify-center">
        <Leaf class="w-5 h-5 text-white" />
      </div>
      <span class="text-xl font-heading font-bold text-green-800 dark:text-green-300">Agropedia</span>
    </button>
  </nav>

  <div class="flex items-center justify-center min-h-screen px-6 py-24">
    <div class="w-full max-w-sm" in:fly={{ y: 20, duration: 600, delay: 100 }}>

      <div class="mb-8 text-center">
        <div class="w-16 h-16 bg-green-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Leaf class="w-9 h-9 text-white" />
        </div>
        <h1 class="text-3xl font-heading font-bold text-green-900 dark:text-gray-100">Daftar Akun</h1>
        <p class="text-green-600 dark:text-gray-400 mt-2 text-sm">Buat akun admin untuk mengelola data tanaman</p>
      </div>

      {#if error}
        <Alert variant="destructive" class="mb-6 rounded-xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      {/if}

      <div class="mb-6">
        <a href="/google/redirect"
           class="w-full flex items-center justify-center px-6 py-3 border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-green-400 dark:hover:border-gray-500 hover:bg-green-50 dark:hover:bg-gray-700 rounded-xl transition-all duration-200 cursor-pointer shadow-sm">
          <svg class="h-4 w-4 mr-3 shrink-0" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          <span class="font-medium text-gray-700 dark:text-gray-300 text-sm">Daftar dengan Google</span>
        </a>

        <div class="relative py-4">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-green-200 dark:border-gray-600"></div>
          </div>
          <div class="relative flex justify-center">
            <span class="bg-green-50 dark:bg-gray-900 px-4 text-green-500 dark:text-gray-400 text-xs uppercase tracking-widest">atau</span>
          </div>
        </div>
      </div>

      <form class="space-y-4" onsubmit={(e) => { e.preventDefault(); submitForm(); }}>
        <div class="space-y-2">
          <Label for="name" class="text-green-800 dark:text-gray-200 font-medium">Nama Lengkap</Label>
          <Input bind:value={form.name} required type="text" name="name" id="name"
                 placeholder="Budi Santoso"
                 class="rounded-xl border-green-200 dark:border-gray-600 focus:border-green-500 bg-white dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500" />
        </div>

        <div class="space-y-2">
          <Label for="email" class="text-green-800 dark:text-gray-200 font-medium">Email</Label>
          <Input bind:value={form.email} required type="text" name="email" id="email"
                 placeholder="guru@sekolah.sch.id"
                 class="rounded-xl border-green-200 dark:border-gray-600 focus:border-green-500 bg-white dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-2">
            <Label for="password" class="text-green-800 dark:text-gray-200 font-medium">Password</Label>
            <div class="relative">
              <Input bind:value={form.password} required type={showPassword ? 'text' : 'password'}
                     name="password" id="password" placeholder="••••••••"
                     class="pr-10 rounded-xl border-green-200 dark:border-gray-600 focus:border-green-500 bg-white dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500" />
              <button type="button" onclick={() => showPassword = !showPassword}
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 hover:text-green-700 transition-colors cursor-pointer">
                {#if showPassword}
                  <EyeOff class="w-4 h-4" />
                {:else}
                  <Eye class="w-4 h-4" />
                {/if}
              </button>
            </div>
          </div>
          <div class="space-y-2">
            <Label for="confirm-password" class="text-green-800 dark:text-gray-200 font-medium">Konfirmasi</Label>
            <div class="relative">
              <Input bind:value={form.password_confirmation} required type={showConfirm ? 'text' : 'password'}
                     name="confirm-password" id="confirm-password" placeholder="••••••••"
                     class="pr-10 rounded-xl border-green-200 dark:border-gray-600 focus:border-green-500 bg-white dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500" />
              <button type="button" onclick={() => showConfirm = !showConfirm}
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 hover:text-green-700 transition-colors cursor-pointer">
                {#if showConfirm}
                  <EyeOff class="w-4 h-4" />
                {:else}
                  <Eye class="w-4 h-4" />
                {/if}
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <button type="button" onclick={generatePassword}
                  class="text-xs text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 transition-colors flex items-center gap-1.5 cursor-pointer">
            <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12V7C21 6.46957 20.7893 5.96086 20.4142 5.58579C20.0391 5.21071 19.5304 5 19 5H5C4.46957 5 3.96086 5.21071 3.58579 5.58579C3.21071 5.96086 3 6.46957 3 7V17C3 17.5304 3.21071 18.0391 3.58579 18.4142C3.96086 18.7893 4.46957 19 5 19H12" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Buat password otomatis
          </button>
        </div>

        <button type="submit"
                class="w-full bg-green-700 hover:bg-green-800 text-white font-heading font-semibold py-3 px-6 rounded-xl transition-all duration-200 hover:shadow-lg active:scale-[0.98] cursor-pointer text-base mt-2">
          Buat Akun
        </button>

        <p class="text-center text-green-600 dark:text-gray-400 text-sm">
          Sudah punya akun?
          <button onclick={() => router.visit('/login')} class="font-semibold text-green-700 dark:text-green-400 hover:underline cursor-pointer">Masuk</button>
        </p>
      </form>
    </div>
  </div>

  <footer class="absolute bottom-0 left-0 right-0 px-6 py-4 flex justify-center">
    <span class="text-xs text-green-400 dark:text-gray-500">&copy; {new Date().getFullYear()} Agropedia — Program Adiwiyata Sekolah</span>
  </footer>

</div>
