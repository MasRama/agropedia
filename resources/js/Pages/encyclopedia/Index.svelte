<script lang="ts">
  import { onMount } from 'svelte';
  import { Leaf, Search, Grid, List, MapPin, ChevronLeft, ChevronRight, Sparkles } from '@lucide/svelte';
  import { router } from '@inertiajs/svelte';
  import DarkModeToggle from '../../Components/DarkModeToggle.svelte';
  
  // State
  let plants = $state<any[]>([]);
  let loading = $state(true);
  let search = $state('');
  let category = $state('all');
  let page = $state(1);
  let meta = $state({ total: 0, hasNext: false, hasPrev: false });
  let viewMode = $state<'grid' | 'list'>('grid');
  let searchTimeout: ReturnType<typeof setTimeout>;
  
  // Derived
  let filteredEmpty = $derived(plants.length === 0 && !loading);
  
  async function loadPlants() {
    loading = true;
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        ...(search ? { search } : {}),
        ...(category !== 'all' ? { category } : {}),
      });
      const res = await fetch(`/plants/data?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      plants = json.data || [];
      meta = json.meta || { total: 0, hasNext: false, hasPrev: false };
    } catch (e) {
      console.error(e);
      plants = [];
    } finally {
      loading = false;
    }
  }
  
  function onSearchInput(e: Event) {
    search = (e.target as HTMLInputElement).value;
    page = 1;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(loadPlants, 300);
  }
  
  function setCategory(cat: string) {
    category = cat;
    page = 1;
    loadPlants();
  }

  function goToPage(newPage: number) {
    page = newPage;
    loadPlants();
  }
  
  onMount(loadPlants);

  const categoryLabels: Record<string, string> = {
    obat: 'Tanaman Obat',
    hias: 'Tanaman Hias',
    pangan: 'Tanaman Pangan',
  };

  const categoryColors: Record<string, string> = {
    obat: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    hias: 'bg-pink-100 text-pink-800 border-pink-200',
    pangan: 'bg-amber-100 text-amber-800 border-amber-200',
  };
</script>

<svelte:head>
  <title>Agropedia - Ensiklopedia Tanaman Digital</title>
</svelte:head>

<div class="min-h-screen bg-green-50 dark:bg-gray-900 font-body text-green-900 dark:text-gray-100 selection:bg-green-200 selection:text-green-900 transition-colors">
  <header class="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-green-100 dark:border-gray-700 shadow-sm transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2 cursor-pointer" onclick={() => router.visit('/')} role="button" tabindex="0" onkeydown={(e) => e.key === 'Enter' && router.visit('/')}>
        <div class="bg-green-600 p-1.5 rounded-xl shadow-inner">
          <Leaf class="w-6 h-6 text-white" />
        </div>
        <span class="font-heading font-bold text-2xl text-green-800 dark:text-green-300 tracking-tight">Agropedia</span>
      </div>
      <div class="flex items-center gap-3">
        <DarkModeToggle />
        <button
          onclick={() => router.visit('/login')}
          class="px-5 py-2 rounded-full border-2 border-green-600 text-green-700 dark:border-green-400 dark:text-green-400 font-semibold hover:bg-green-50 dark:hover:bg-green-900/30 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          Masuk
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-green-600 to-green-800 text-white">
      <div class="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
        <Leaf class="absolute top-[-5%] left-[-5%] w-64 h-64 -rotate-12" />
        <Leaf class="absolute bottom-[-10%] right-[-5%] w-96 h-96 rotate-45" />
        <Leaf class="absolute top-[20%] right-[15%] w-32 h-32 rotate-12" />
      </div>

      <div class="relative max-w-3xl mx-auto text-center z-10 space-y-6">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium text-green-50 mb-2 border border-white/10">
          <Sparkles class="w-4 h-4" /> Program Adiwiyata Sekolah
        </span>
        <h1 class="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight drop-shadow-sm">
          Kenali Tanaman di <span class="text-green-300">Sekolahmu</span>
        </h1>
        <p class="text-lg sm:text-xl text-green-100 max-w-2xl mx-auto font-medium">
          Pindai QR code pada tanaman atau cari langsung di sini untuk mempelajari berbagai flora di lingkungan kita.
        </p>

        <div class="mt-8 max-w-2xl mx-auto relative group">
          <div class="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
            <Search class="h-6 w-6 text-green-600/60 group-focus-within:text-green-600 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Cari nama tanaman, khasiat, atau lokasi..."
            value={search}
            oninput={onSearchInput}
            class="block w-full pl-14 pr-4 py-4 md:py-5 border-0 rounded-full text-green-900 dark:text-gray-100 placeholder:text-green-800/50 dark:placeholder:text-gray-400 bg-white dark:bg-gray-700 shadow-lg focus:ring-4 focus:ring-green-300/50 transition-all duration-300 text-lg sm:text-xl"
          />
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      <div class="flex flex-col sm:flex-row justify-between items-center gap-4 mb-10">
        <div class="flex flex-wrap gap-2 justify-center">
          <button
            onclick={() => setCategory('all')}
            class="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 {category === 'all' ? 'bg-green-600 text-white shadow-md shadow-green-600/20' : 'bg-white dark:bg-gray-700 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-gray-600 border border-green-200 dark:border-gray-600'}"
          >
            Semua Tanaman
          </button>
          <button
            onclick={() => setCategory('obat')}
            class="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 {category === 'obat' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-gray-600 border border-emerald-200 dark:border-gray-600'}"
          >
            Tanaman Obat
          </button>
          <button
            onclick={() => setCategory('hias')}
            class="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 {category === 'hias' ? 'bg-pink-600 text-white shadow-md shadow-pink-600/20' : 'bg-white dark:bg-gray-700 text-pink-700 dark:text-pink-300 hover:bg-pink-50 dark:hover:bg-gray-600 border border-pink-200 dark:border-gray-600'}"
          >
            Tanaman Hias
          </button>
          <button
            onclick={() => setCategory('pangan')}
            class="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 {category === 'pangan' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-white dark:bg-gray-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-gray-600 border border-amber-200 dark:border-gray-600'}"
          >
            Tanaman Pangan
          </button>
        </div>

        <div class="hidden sm:flex items-center gap-2 bg-white dark:bg-gray-700 rounded-full p-1 border border-green-200 dark:border-gray-600 shadow-sm">
          <button 
            onclick={() => viewMode = 'grid'} 
            class="p-2 rounded-full transition-colors {viewMode === 'grid' ? 'bg-green-100 dark:bg-gray-600 text-green-700 dark:text-green-300' : 'text-gray-400 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300'}"
            aria-label="Grid view"
          >
            <Grid class="w-5 h-5" />
          </button>
          <button 
            onclick={() => viewMode = 'list'} 
            class="p-2 rounded-full transition-colors {viewMode === 'list' ? 'bg-green-100 dark:bg-gray-600 text-green-700 dark:text-green-300' : 'text-gray-400 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300'}"
            aria-label="List view"
          >
            <List class="w-5 h-5" />
          </button>
        </div>
      </div>

      {#if loading}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {#each Array(8) as _}
            <div class="bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-soft animate-pulse flex flex-col h-full border border-green-50 dark:border-gray-700">
              <div class="w-full aspect-[4/3] bg-green-100 dark:bg-gray-700 rounded-2xl mb-4"></div>
              <div class="h-4 bg-green-100 dark:bg-gray-700 rounded-full w-1/3 mb-4"></div>
              <div class="h-6 bg-green-200 dark:bg-gray-600 rounded-full w-3/4 mb-2"></div>
              <div class="h-4 bg-green-100 dark:bg-gray-700 rounded-full w-1/2 mb-4"></div>
              <div class="mt-auto pt-4 flex justify-between items-center">
                 <div class="h-4 bg-green-100 dark:bg-gray-700 rounded-full w-1/4"></div>
                 <div class="h-10 bg-green-100 dark:bg-gray-700 rounded-xl w-1/3"></div>
              </div>
            </div>
          {/each}
        </div>
      {:else if filteredEmpty}
        <div class="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div class="bg-white dark:bg-gray-800 p-6 rounded-full shadow-soft mb-6 border border-green-100 dark:border-gray-700">
             <Leaf class="w-16 h-16 text-green-300 dark:text-gray-600 opacity-50 grayscale" />
          </div>
          <h3 class="font-heading text-2xl font-bold text-green-800 dark:text-gray-200 mb-2">Tanaman Tidak Ditemukan</h3>
          <p class="text-green-600/80 dark:text-gray-400 max-w-md">
            Maaf, kami tidak dapat menemukan tanaman yang sesuai dengan pencarian atau filter Anda. Coba kata kunci lain.
          </p>
          {#if search || category !== 'all'}
            <button 
              onclick={() => { search = ''; setCategory('all'); }}
              class="mt-6 px-6 py-2.5 bg-green-100 dark:bg-gray-700 text-green-700 dark:text-green-300 font-semibold rounded-full hover:bg-green-200 dark:hover:bg-gray-600 transition-colors"
            >
              Hapus Filter
            </button>
          {/if}
        </div>
      {:else}
        <div class={viewMode === 'grid' 
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
          : "flex flex-col gap-4"}>
          
          {#each plants as plant}
            <div class="group bg-white dark:bg-gray-800 rounded-[24px] overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 border border-green-50 dark:border-gray-700 flex {viewMode === 'list' ? 'flex-row' : 'flex-col'}">
              
              <div class="{viewMode === 'list' ? 'w-48 h-full min-h-[160px] shrink-0' : 'w-full aspect-[16/9]'} relative bg-green-100 dark:bg-gray-700 overflow-hidden">
                   {#if plant.image}
                     <img 
                       src={`/storage/${plant.image}`} 
                       alt={plant.name_local} 
                       class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                       loading="lazy"
                     />
                   {:else}
                     <div class="w-full h-full flex items-center justify-center">
                       <Leaf class="w-16 h-16 text-green-200 dark:text-gray-500" />
                     </div>
                   {/if}
                   
                   <div class="absolute top-3 left-3">
                     <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-md bg-white/90 dark:bg-gray-900/80 shadow-sm {
                        plant.category === 'obat' ? 'text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-700' :
                        plant.category === 'hias' ? 'text-pink-700 border-pink-200 dark:text-pink-400 dark:border-pink-700' :
                        'text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-700'
                     }">
                       {categoryLabels[plant.category] || plant.category}
                     </span>
                   </div>
              </div>

              <div class="p-5 flex flex-col flex-grow">
                 <div class="mb-3">
                   <h3 class="font-heading font-bold text-xl text-green-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors line-clamp-1" title={plant.name_local}>
                     {plant.name_local}
                   </h3>
                   <p class="text-sm text-green-700/70 dark:text-gray-400 italic line-clamp-1" title={plant.name_latin}>
                     {plant.name_latin}
                   </p>
                 </div>
                 
                 <p class="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-4 leading-relaxed">
                   {plant.description}
                 </p>

                 <div class="mt-auto pt-4 border-t border-green-50 dark:border-gray-700 flex items-center justify-between">
                   <div class="flex items-center gap-1.5 text-xs font-medium text-green-600/70 dark:text-gray-400">
                     <MapPin class="w-3.5 h-3.5" />
                     <span class="truncate max-w-[100px]">{plant.location_at_school || 'Area Sekolah'}</span>
                   </div>
                   
                   <button 
                     onclick={() => router.visit(`/plants/${plant.slug}`)}
                     class="px-4 py-2 bg-green-50 dark:bg-gray-700 text-green-700 dark:text-green-300 hover:bg-green-600 hover:text-white dark:hover:bg-green-700 rounded-xl text-sm font-semibold transition-colors duration-200"
                   >
                     Detail
                   </button>
                 </div>
              </div>

            </div>
          {/each}
        </div>

        {#if meta.hasNext || meta.hasPrev}
          <div class="mt-12 flex items-center justify-center gap-4">
            <button
              disabled={!meta.hasPrev}
              onclick={() => goToPage(page - 1)}
              class="p-2 rounded-full border-2 border-green-200 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft class="w-6 h-6" />
            </button>
            <span class="text-green-800 dark:text-gray-200 font-medium font-heading">
              Halaman {page} dari {Math.ceil(meta.total / 12) || 1}
            </span>
            <button
              disabled={!meta.hasNext}
              onclick={() => goToPage(page + 1)}
              class="p-2 rounded-full border-2 border-green-200 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight class="w-6 h-6" />
            </button>
          </div>
        {/if}
      {/if}
    </section>
  </main>

  <footer class="bg-white dark:bg-gray-900 border-t border-green-100 dark:border-gray-700 mt-auto transition-colors">
    <div class="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-2 opacity-80">
         <Leaf class="w-5 h-5 text-green-600 dark:text-green-400" />
         <span class="font-heading font-semibold text-green-800 dark:text-gray-200">Agropedia © 2026</span>
      </div>
      <p class="text-sm text-green-600/70 dark:text-gray-400 font-medium">Program Adiwiyata Sekolah</p>
    </div>
  </footer>
</div>
