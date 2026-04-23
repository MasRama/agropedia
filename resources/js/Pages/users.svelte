<script lang="ts">
  import { page as inertiaPage, router } from '@inertiajs/svelte';
  import UserModal from '../Components/UserModal.svelte';
  import AdminLayout from '../Components/AdminLayout.svelte';
  import axios from 'axios';
  import { api } from '$lib/api';
  import { Toast } from '$lib/toast';
  import type { User, UserForm, PaginationMeta } from '../types';
  import { createEmptyUserForm, userToForm } from '../types';
  import { Users, UserPlus, Search, Pencil, Trash2, ShieldCheck, Clock } from 'lucide-svelte';

  interface Props {
    users?: User[];
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
    search?: string;
    filter?: string;
  }

  let {
    users = [],
    total = 0,
    page = 1,
    limit = 10,
    totalPages = 1,
    hasNext = false,
    hasPrev = false,
    search = '',
    filter = 'all'
  }: Props = $props();

  const currentUser = $inertiaPage.props.user as User | undefined;

  let paginationMeta = $derived({ total, page, limit, totalPages, hasNext, hasPrev } as PaginationMeta);

  let showUserModal = $state(false);
  let isSubmitting = $state(false);
  let mode: 'create' | 'edit' = $state('create');
  let form: UserForm = $state(createEmptyUserForm());

  function openCreateUser(): void {
    mode = 'create';
    form = createEmptyUserForm();
    showUserModal = true;
  }

  function openEditUser(userItem: User): void {
    mode = 'edit';
    form = userToForm(userItem);
    showUserModal = true;
  }

  function closeUserModal(): void {
    showUserModal = false;
    form = createEmptyUserForm();
  }

  async function handleSubmit(event: CustomEvent<UserForm>): Promise<void> {
    const formData = event.detail;
    if (!formData.name || !formData.email) {
      Toast('Nama dan email wajib diisi', 'error');
      return;
    }

    isSubmitting = true;

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone || null,
      roles: formData.roles || ['user'],
      is_verified: formData.is_verified,
      password: formData.password || undefined
    };

    const result = mode === 'create'
      ? await api(() => axios.post('/admin/users', payload))
      : await api(() => axios.put(`/admin/users/${formData.id}`, payload));

    if (result.success) {
      closeUserModal();
      router.visit('/admin/users', { preserveScroll: true, preserveState: true });
    }

    isSubmitting = false;
  }

  async function deleteUser(id: string): Promise<void> {
    if (!confirm('Yakin ingin menghapus pengguna ini?')) return;

    isSubmitting = true;
    const result = await api(() => axios.delete('/admin/users', { data: { ids: [id] } }));
    if (result.success) {
      router.visit('/admin/users', { preserveScroll: true, preserveState: true });
    }
    isSubmitting = false;
  }
</script>

<AdminLayout title="Pengguna">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div>
      <p class="text-sm text-gray-500 dark:text-gray-400">Total {total} pengguna terdaftar</p>
    </div>
    {#if currentUser?.roles?.includes('admin')}
      <button
        onclick={openCreateUser}
        disabled={isSubmitting}
        class="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
      >
        <UserPlus class="w-4 h-4" />
        Tambah Pengguna
      </button>
    {/if}
  </div>

  <div class="bg-white dark:bg-gray-800 rounded-2xl border border-green-100 dark:border-gray-700 overflow-hidden shadow-sm">
    {#if users && users.length > 0}
      <div class="grid grid-cols-12 gap-4 px-6 py-3 bg-green-50 dark:bg-gray-700/50 border-b border-green-100 dark:border-gray-700 text-xs font-semibold text-green-700 dark:text-gray-400 uppercase tracking-wider">
        <div class="col-span-5">Pengguna</div>
        <div class="col-span-2 hidden sm:block">Status</div>
        <div class="col-span-2 hidden sm:block">Role</div>
        <div class="col-span-3 text-right">Aksi</div>
      </div>

      {#each users as userItem}
        <div class="grid grid-cols-12 gap-4 px-6 py-4 border-b border-green-50 dark:border-gray-700/50 last:border-0 hover:bg-green-50/50 dark:hover:bg-gray-700/30 transition-colors items-center">
          <div class="col-span-9 sm:col-span-5 flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-full bg-green-100 dark:bg-green-900/40 border-2 border-green-200 dark:border-green-800 flex items-center justify-center text-green-700 dark:text-green-400 font-bold text-sm shrink-0">
              {userItem.name.charAt(0).toUpperCase()}
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-sm text-green-900 dark:text-gray-100 truncate">{userItem.name}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{userItem.email}</p>
            </div>
          </div>

          <div class="col-span-2 hidden sm:flex items-center">
            {#if userItem.is_verified}
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400">
                <ShieldCheck class="w-3 h-3" />
                Verified
              </span>
            {:else}
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                <Clock class="w-3 h-3" />
                Pending
              </span>
            {/if}
          </div>

          <div class="col-span-2 hidden sm:flex items-center">
            <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold {userItem.roles?.includes('admin') ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}">
              {userItem.roles?.includes('admin') ? 'Admin' : 'User'}
            </span>
          </div>

          <div class="col-span-3 flex items-center justify-end gap-2">
            {#if currentUser?.roles?.includes('admin')}
              <button
                onclick={() => openEditUser(userItem)}
                disabled={isSubmitting}
                class="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-green-100 dark:hover:bg-gray-700 hover:text-green-700 dark:hover:text-green-400 transition-colors disabled:opacity-50 cursor-pointer"
                title="Edit"
              >
                <Pencil class="w-4 h-4" />
              </button>
              <button
                onclick={() => deleteUser(userItem.id)}
                disabled={isSubmitting}
                class="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50 cursor-pointer"
                title="Hapus"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            {/if}
          </div>
        </div>
      {/each}

      {#if totalPages > 1}
        <div class="px-6 py-4 border-t border-green-50 dark:border-gray-700 flex items-center justify-between">
          <span class="text-xs text-gray-500 dark:text-gray-400">
            Halaman {page} dari {totalPages} ({total} total)
          </span>
          <div class="flex items-center gap-2">
            <button
              disabled={!hasPrev}
              onclick={() => router.visit(`/admin/users?page=${page - 1}`, { preserveState: true })}
              class="px-3 py-1.5 rounded-lg text-sm font-medium border border-green-200 dark:border-gray-600 text-green-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              ←
            </button>
            <button
              disabled={!hasNext}
              onclick={() => router.visit(`/admin/users?page=${page + 1}`, { preserveState: true })}
              class="px-3 py-1.5 rounded-lg text-sm font-medium border border-green-200 dark:border-gray-600 text-green-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              →
            </button>
          </div>
        </div>
      {/if}

    {:else}
      <div class="flex flex-col items-center justify-center py-16 px-8 text-center">
        <div class="w-16 h-16 rounded-2xl bg-green-50 dark:bg-gray-700 flex items-center justify-center mb-4 border border-green-100 dark:border-gray-600">
          <Users class="w-8 h-8 text-green-300 dark:text-gray-500" />
        </div>
        <h3 class="font-heading font-bold text-lg text-green-900 dark:text-gray-100 mb-2">Belum ada pengguna</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs">Tambahkan pengguna pertama untuk mulai mengelola akses sistem.</p>
        {#if currentUser?.roles?.includes('admin')}
          <button
            onclick={openCreateUser}
            class="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-sm transition-colors cursor-pointer"
          >
            <UserPlus class="w-4 h-4" />
            Tambah Pengguna
          </button>
        {/if}
      </div>
    {/if}
  </div>
</AdminLayout>

<UserModal
  show={showUserModal}
  {mode}
  {form}
  {isSubmitting}
  on:close={closeUserModal}
  on:submit={handleSubmit}
/>
