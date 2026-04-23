<script lang="ts">
  import axios from 'axios';
  import AdminLayout from '../Components/AdminLayout.svelte';
  import { api } from '$lib/api';
  import { Toast } from '$lib/toast';
  import { Loader2, Camera, User, Lock, ShieldCheck, Phone } from 'lucide-svelte';

  interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    roles: string[];
    permissions: string[];
    is_verified: boolean;
  }

  interface Props {
    user: User;
  }

  let { user }: Props = $props();

  let current_password = $state('');
  let new_password = $state('');
  let confirm_password = $state('');
  let isLoading = $state(false);
  let activeTab = $state<'personal' | 'security'>('personal');
  let previewUrl = $state<string | null>(user.avatar || null);

  function handleAvatarChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    isLoading = true;

    axios.post('/assets/avatar', formData)
      .then((response) => {
        setTimeout(() => {
          isLoading = false;
          previewUrl = response.data.data.url + '?v=' + Date.now();
        }, 500);
        user.avatar = response.data.data.url + '?v=' + Date.now();
        Toast('Avatar berhasil diupload', 'success');
      })
      .catch(() => {
        isLoading = false;
        Toast('Gagal mengupload avatar', 'error');
      });
  }

  async function changeProfile(): Promise<void> {
    isLoading = true;
    await api(() => axios.post('/change-profile', user));
    isLoading = false;
  }

  async function changePassword(): Promise<void> {
    if (new_password !== confirm_password) {
      Toast('Password tidak cocok', 'error');
      return;
    }
    if (!current_password || !new_password) {
      Toast('Mohon isi semua field', 'error');
      return;
    }
    isLoading = true;
    const result = await api(() => axios.post('/change-password', { current_password, new_password }));
    if (result.success) {
      current_password = '';
      new_password = '';
      confirm_password = '';
    }
    isLoading = false;
  }
</script>

<AdminLayout title="Profil Saya">
  <div class="max-w-4xl mx-auto space-y-6">

    <div class="bg-white dark:bg-gray-800 rounded-2xl border border-green-100 dark:border-gray-700 p-6 shadow-sm">
      <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div class="relative shrink-0">
          <div class="w-20 h-20 rounded-2xl bg-green-100 dark:bg-green-900/40 border-2 border-green-200 dark:border-green-800 overflow-hidden flex items-center justify-center">
            {#if previewUrl}
              <img src={previewUrl} alt="Avatar" class="w-full h-full object-cover" />
            {:else}
              <span class="text-2xl font-bold text-green-700 dark:text-green-400">
                {user.name.charAt(0).toUpperCase()}
              </span>
            {/if}
          </div>
          <label class="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-green-600 hover:bg-green-700 text-white rounded-full flex items-center justify-center cursor-pointer transition-colors shadow-md">
            <Camera class="w-3.5 h-3.5" />
            <input type="file" accept="image/*" onchange={handleAvatarChange} class="hidden" />
          </label>
        </div>

        <div class="text-center sm:text-left">
          <h2 class="text-xl font-heading font-bold text-green-900 dark:text-gray-100">{user.name}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{user.email}</p>
          <div class="flex items-center justify-center sm:justify-start gap-2 mt-3">
            <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400">
              {user.roles?.includes('admin') ? 'Admin' : 'User'}
            </span>
            {#if user.is_verified}
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400">
                <ShieldCheck class="w-3 h-3" />
                Verified
              </span>
            {/if}
          </div>
        </div>
      </div>
    </div>

    <div class="flex gap-2">
      <button
        onclick={() => activeTab = 'personal'}
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer {activeTab === 'personal' ? 'bg-green-600 text-white shadow-sm' : 'bg-white dark:bg-gray-800 text-green-700 dark:text-gray-300 border border-green-200 dark:border-gray-600 hover:bg-green-50 dark:hover:bg-gray-700'}"
      >
        <User class="w-4 h-4" />
        Info Pribadi
      </button>
      <button
        onclick={() => activeTab = 'security'}
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer {activeTab === 'security' ? 'bg-green-600 text-white shadow-sm' : 'bg-white dark:bg-gray-800 text-green-700 dark:text-gray-300 border border-green-200 dark:border-gray-600 hover:bg-green-50 dark:hover:bg-gray-700'}"
      >
        <Lock class="w-4 h-4" />
        Keamanan
      </button>
    </div>

    {#if activeTab === 'personal'}
      <div class="bg-white dark:bg-gray-800 rounded-2xl border border-green-100 dark:border-gray-700 p-6 shadow-sm">
        <h3 class="font-heading font-bold text-lg text-green-900 dark:text-gray-100 mb-1">Informasi Pribadi</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">Perbarui nama, email, dan nomor telepon Anda.</p>
        <div class="h-px bg-green-100 dark:bg-gray-700 mb-6"></div>

        <form onsubmit={(e) => { e.preventDefault(); changeProfile(); }} class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label for="name" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Nama Lengkap</label>
              <input
                id="name" type="text" bind:value={user.name}
                placeholder="Nama lengkap"
                class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
              />
            </div>
            <div class="space-y-1.5">
              <label for="phone" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Nomor Telepon</label>
              <input
                id="phone" type="text" bind:value={user.phone}
                placeholder="+62 xxx xxxx xxxx"
                class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="email" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Alamat Email</label>
            <input
              id="email" type="email" bind:value={user.email}
              placeholder="email@contoh.com"
              class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              class="inline-flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 cursor-pointer text-sm"
            >
              {#if isLoading}
                <Loader2 class="w-4 h-4 animate-spin" />
                Menyimpan...
              {:else}
                Simpan Perubahan
              {/if}
            </button>
          </div>
        </form>
      </div>
    {:else}
      <div class="bg-white dark:bg-gray-800 rounded-2xl border border-green-100 dark:border-gray-700 p-6 shadow-sm">
        <h3 class="font-heading font-bold text-lg text-green-900 dark:text-gray-100 mb-1">Ganti Password</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">Gunakan password yang kuat dan unik untuk keamanan akun.</p>
        <div class="h-px bg-green-100 dark:bg-gray-700 mb-6"></div>

        <form onsubmit={(e) => { e.preventDefault(); changePassword(); }} class="space-y-5">
          <div class="space-y-1.5">
            <label for="current_password" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Password Saat Ini</label>
            <input
              id="current_password" type="password" bind:value={current_password}
              placeholder="••••••••"
              class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label for="new_password" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Password Baru</label>
              <input
                id="new_password" type="password" bind:value={new_password}
                placeholder="••••••••"
                class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
              />
            </div>
            <div class="space-y-1.5">
              <label for="confirm_password" class="block text-sm font-semibold text-green-800 dark:text-gray-200">Konfirmasi Password</label>
              <input
                id="confirm_password" type="password" bind:value={confirm_password}
                placeholder="••••••••"
                class="w-full px-4 py-2.5 rounded-xl border border-green-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors text-sm"
              />
            </div>
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              class="inline-flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 cursor-pointer text-sm"
            >
              {#if isLoading}
                <Loader2 class="w-4 h-4 animate-spin" />
                Memperbarui...
              {:else}
                Perbarui Password
              {/if}
            </button>
          </div>
        </form>
      </div>
    {/if}

  </div>
</AdminLayout>
