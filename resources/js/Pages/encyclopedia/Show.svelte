<script lang="ts">
  import { Leaf, MapPin, Eye, FlaskConical, Star, ArrowLeft, Download } from '@lucide/svelte';
  import QRCode from 'qrcode';
  import { router } from '@inertiajs/svelte';
  import DarkModeToggle from '../../Components/DarkModeToggle.svelte';

  let { plant } = $props<{ 
    plant: {
      id: string;
      name_local: string;
      name_latin: string;
      slug: string;
      category: 'obat' | 'hias' | 'pangan';
      description: string;
      fun_fact: string | null;
      location_at_school: string | null;
      image: string | null;
      status: string;
      view_count: number;
    }
  }>();

  let qrDataUrl = $state('');

  $effect(() => {
    if (typeof window !== 'undefined') {
      QRCode.toDataURL(window.location.href, { 
        width: 256, 
        margin: 2, 
        color: { dark: '#14532D', light: '#ffffff' } 
      })
      .then(url => { qrDataUrl = url; })
      .catch(err => console.error('Error generating QR', err));
    }
  });

  function downloadQR() {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qr-${plant.slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const categoryLabels: Record<string, string> = {
    obat: 'Tanaman Obat',
    hias: 'Tanaman Hias',
    pangan: 'Tanaman Pangan',
  };
</script>

<svelte:head>
  <title>{plant.name_local} - Agropedia</title>
</svelte:head>

<div class="min-h-screen bg-green-50 dark:bg-gray-900 font-body text-green-900 dark:text-gray-100 pb-20 selection:bg-green-200 selection:text-green-900 transition-colors">
  
  <header class="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-green-100/50 dark:border-gray-700/50 transition-colors">
    <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
      <button 
        onclick={() => router.visit('/')}
        class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-gray-700 transition-colors font-medium text-sm"
      >
        <ArrowLeft class="w-4 h-4" />
        <span class="hidden sm:inline">Kembali ke Katalog</span>
        <span class="sm:hidden">Kembali</span>
      </button>
      <DarkModeToggle />
    </div>
  </header>

  <main class="max-w-4xl mx-auto pt-16 px-4 sm:px-6 lg:px-0">
    <div class="h-6 sm:h-8"></div>
    <section class="relative bg-white dark:bg-gray-800 rounded-[2rem] shadow-soft overflow-hidden transition-colors">
      <div class="w-full aspect-[16/9] sm:aspect-[2/1] relative bg-green-100 dark:bg-gray-700">
        {#if plant.image}
          <img 
            src={`/storage/${plant.image}`} 
            alt={plant.name_local} 
            class="w-full h-full object-cover"
          />
        {:else}
          <div class="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
            <Leaf class="w-32 h-32 text-white/20" />
          </div>
        {/if}
        <div class="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/40 to-transparent"></div>
        
        <div class="absolute bottom-0 left-0 w-full p-6 sm:p-10">
          <span class="inline-block px-3 py-1 mb-4 rounded-full text-sm font-bold border backdrop-blur-md shadow-sm {
            plant.category === 'obat' ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/50' :
            plant.category === 'hias' ? 'bg-pink-500/20 text-pink-100 border-pink-400/50' :
            'bg-amber-500/20 text-amber-100 border-amber-400/50'
          }">
            {categoryLabels[plant.category] || plant.category}
          </span>
          <h1 class="font-heading font-extrabold text-4xl sm:text-5xl text-white drop-shadow-md mb-1">{plant.name_local}</h1>
          <p class="text-xl sm:text-2xl text-green-100 italic font-medium opacity-90">{plant.name_latin}</p>
        </div>
      </div>
    </section>

    <div class="mt-6 space-y-8">
      
      <section class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div class="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <Leaf class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-green-600/70 dark:text-green-400/70 uppercase tracking-wider mb-1">Nama Lokal</p>
            <p class="font-semibold text-lg text-green-900 dark:text-gray-100">{plant.name_local}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div class="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <FlaskConical class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-green-600/70 dark:text-green-400/70 uppercase tracking-wider mb-1">Nama Latin</p>
            <p class="font-semibold text-lg text-green-900 dark:text-gray-100 italic">{plant.name_latin}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div class="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <MapPin class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-green-600/70 dark:text-green-400/70 uppercase tracking-wider mb-1">Lokasi di Sekolah</p>
            <p class="font-semibold text-lg text-green-900 dark:text-gray-100">{plant.location_at_school || 'Belum ditentukan'}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div class="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <Eye class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-green-600/70 dark:text-green-400/70 uppercase tracking-wider mb-1">Dilihat</p>
            <p class="font-semibold text-lg text-green-900 dark:text-gray-100">{plant.view_count || 0} kali</p>
          </div>
        </div>
      </section>

      {#if plant.fun_fact}
        <section class="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-3xl border border-amber-200 dark:border-amber-700/50 shadow-sm relative overflow-hidden transition-colors">
          <div class="absolute top-0 right-0 p-4 opacity-10">
            <Star class="w-24 h-24 text-amber-600" />
          </div>
          <div class="relative z-10 flex gap-4 items-start">
             <div class="bg-amber-400 dark:bg-amber-600 p-2 rounded-full text-amber-900 shrink-0 shadow-sm mt-1">
               <Star class="w-6 h-6 fill-amber-900" />
             </div>
             <div>
               <h3 class="font-heading font-bold text-amber-900 dark:text-amber-300 text-xl mb-2">Fun Fact!</h3>
               <p class="text-amber-800 dark:text-amber-200 leading-relaxed font-medium">{plant.fun_fact}</p>
             </div>
          </div>
        </section>
      {/if}

      <section class="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl shadow-soft border border-green-50 dark:border-gray-700 transition-colors">
        <h2 class="font-heading font-bold text-2xl text-green-900 dark:text-gray-100 mb-6 flex items-center gap-2">
          Deskripsi
        </h2>
        <div class="prose prose-green dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-loose">
          {#each plant.description.split('\n') as paragraph}
            {#if paragraph.trim()}
              <p class="mb-4">{paragraph}</p>
            {/if}
          {/each}
        </div>
      </section>

      <section class="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl shadow-soft border border-green-50 dark:border-gray-700 flex flex-col sm:flex-row items-center gap-8 text-center sm:text-left transition-colors">
        <div class="shrink-0 p-4 bg-green-50 dark:bg-gray-700 rounded-2xl border border-green-100 dark:border-gray-600">
          {#if qrDataUrl}
            <img src={qrDataUrl} alt="QR Code" class="w-40 h-40 rounded-xl" />
          {:else}
            <div class="w-40 h-40 bg-gray-100 dark:bg-gray-600 rounded-xl animate-pulse flex items-center justify-center">
              <span class="text-gray-400 dark:text-gray-400 text-sm">Generating...</span>
            </div>
          {/if}
        </div>
        <div class="flex-grow">
          <h3 class="font-heading font-bold text-xl text-green-900 dark:text-gray-100 mb-2">QR Code Tanaman</h3>
          <p class="text-green-700/80 dark:text-gray-400 mb-6 max-w-sm">
            Scan QR code ini untuk mengakses halaman ini dengan cepat di masa mendatang.
          </p>
          <button 
            onclick={downloadQR}
            disabled={!qrDataUrl}
            class="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-full hover:bg-green-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-green-600/20"
          >
            <Download class="w-5 h-5" />
            Unduh QR Code
          </button>
        </div>
      </section>
      
    </div>
  </main>
</div>
