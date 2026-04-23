<script lang="ts">
  import { Leaf, ArrowLeft } from '@lucide/svelte';
  import { router } from '@inertiajs/svelte';
</script>

<svelte:head>
  <title>Tanaman Tidak Ditemukan - Agropedia</title>
</svelte:head>

<div class="min-h-screen bg-green-50 dark:bg-gray-900 font-body flex items-center justify-center p-4 selection:bg-green-200 selection:text-green-900 transition-colors">
  <div class="bg-white dark:bg-gray-800 max-w-md w-full p-8 rounded-3xl shadow-soft text-center border border-green-100 dark:border-gray-700 relative overflow-hidden transition-colors">
    <Leaf class="absolute top-4 left-4 w-12 h-12 text-green-50 dark:text-gray-700 -rotate-45 pointer-events-none" />
    <Leaf class="absolute bottom-4 right-4 w-16 h-16 text-green-50 dark:text-gray-700 rotate-12 pointer-events-none" />

    <div class="relative z-10 flex flex-col items-center">
      <div class="bg-green-50 dark:bg-gray-700 p-6 rounded-full mb-6 transition-colors">
        <Leaf class="w-16 h-16 text-green-300 dark:text-gray-500 opacity-80 grayscale rotate-[120deg]" />
      </div>
      
      <h1 class="font-heading font-extrabold text-3xl text-green-900 dark:text-gray-100 mb-3">Tanaman Tidak Ditemukan</h1>
      
      <p class="text-green-700/80 dark:text-gray-400 mb-8 max-w-[280px]">
        Maaf, data tanaman yang Anda cari tidak tersedia atau mungkin telah dipindahkan.
      </p>

      <button 
        onclick={() => router.visit('/')}
        class="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-full hover:bg-green-700 active:scale-95 transition-all shadow-md shadow-green-600/20"
      >
        <ArrowLeft class="w-5 h-5" />
        Kembali ke Katalog
      </button>
    </div>
  </div>
</div>
