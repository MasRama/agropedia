<script lang="ts">
  import { page, router } from '@inertiajs/svelte';
  import {
    LayoutDashboard,
    Leaf,
    Users,
    User as UserIcon,
    LogOut,
    Menu,
  } from 'lucide-svelte';
  import DarkModeToggle from './DarkModeToggle.svelte';

  let { title = 'Dashboard', children } = $props<{ title?: string; children?: any }>();

  let auth = $derived($page.props.user as any);
  let url = $derived($page.url);

  let isMobileMenuOpen = $state(false);

  function toggleMobileMenu() {
    isMobileMenuOpen = !isMobileMenuOpen;
  }
</script>

<div class="min-h-screen bg-green-50 dark:bg-gray-900 flex font-body text-green-900 dark:text-gray-100 transition-colors">
  {#if isMobileMenuOpen}
    <div
      class="fixed inset-0 bg-green-900/50 dark:bg-black/60 z-40 lg:hidden"
      onclick={toggleMobileMenu}
      onkeydown={(e) => e.key === 'Escape' && toggleMobileMenu()}
      role="button"
      tabindex="0"
    ></div>
  {/if}

  <aside
    class={`fixed lg:sticky top-0 h-screen w-64 bg-green-900 dark:bg-gray-950 border-r border-green-800 dark:border-gray-700 text-green-50 flex flex-col transition-all duration-300 z-50
    ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
  >
    <div class="p-6 flex items-center gap-3">
      <div class="bg-green-50 dark:bg-gray-800 text-green-900 dark:text-gray-100 p-2 rounded-xl">
        <Leaf class="w-6 h-6" />
      </div>
      <span class="text-xl font-heading font-bold tracking-wide">Agropedia</span>
    </div>

    <nav class="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
      <button
        onclick={() => router.visit('/admin/dashboard')}
        class="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors cursor-pointer {url.startsWith('/admin/dashboard') ? 'bg-green-700 text-white' : 'text-green-100 hover:bg-green-800 dark:hover:bg-gray-800'}"
      >
        <LayoutDashboard class="w-5 h-5" />
        <span class="font-medium">Dashboard</span>
      </button>

      <button
        onclick={() => router.visit('/admin/plants')}
        class="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors cursor-pointer {url.startsWith('/admin/plants') ? 'bg-green-700 text-white' : 'text-green-100 hover:bg-green-800 dark:hover:bg-gray-800'}"
      >
        <Leaf class="w-5 h-5" />
        <span class="font-medium">Tanaman</span>
      </button>

      <button
        onclick={() => router.visit('/admin/users')}
        class="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors cursor-pointer {url.startsWith('/admin/users') ? 'bg-green-700 text-white' : 'text-green-100 hover:bg-green-800 dark:hover:bg-gray-800'}"
      >
        <Users class="w-5 h-5" />
        <span class="font-medium">Pengguna</span>
      </button>

      <button
        onclick={() => router.visit('/profile')}
        class="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors cursor-pointer {url.startsWith('/profile') ? 'bg-green-700 text-white' : 'text-green-100 hover:bg-green-800 dark:hover:bg-gray-800'}"
      >
        <UserIcon class="w-5 h-5" />
        <span class="font-medium">Profil</span>
      </button>
    </nav>

    <div class="p-4 border-t border-green-800 dark:border-gray-700">
      <button
        type="button"
        onclick={() => router.post('/logout')}
        class="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-green-100 hover:bg-green-800 dark:hover:bg-gray-800 hover:text-white transition-colors text-left cursor-pointer"
      >
        <LogOut class="w-5 h-5" />
        <span class="font-medium">Logout</span>
      </button>
    </div>
  </aside>

  <main class="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
    <header class="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-green-100 dark:border-gray-700 px-6 py-4 flex items-center justify-between transition-colors">
      <div class="flex items-center gap-4">
        <button
          class="lg:hidden p-2 text-green-900 dark:text-gray-100 hover:bg-green-50 dark:hover:bg-gray-700 rounded-lg transition-colors cursor-pointer"
          onclick={toggleMobileMenu}
          aria-label="Toggle Menu"
        >
          <Menu class="w-6 h-6" />
        </button>
        <h1 class="text-2xl font-heading font-bold text-green-900 dark:text-gray-100">{title}</h1>
      </div>

      <div class="flex items-center gap-3">
        <DarkModeToggle />
        <div class="hidden sm:block text-right">
          <p class="text-sm font-semibold text-green-900 dark:text-gray-100">{auth?.name || 'Admin'}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">{auth?.email || ''}</p>
        </div>
        <div class="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/40 border-2 border-green-200 dark:border-green-800 flex items-center justify-center text-green-700 dark:text-green-400 font-bold">
          {auth?.name?.charAt(0).toUpperCase() || 'A'}
        </div>
      </div>
    </header>

    <div class="p-6">
      {@render children?.()}
    </div>
  </main>
</div>
