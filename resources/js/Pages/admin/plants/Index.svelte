<script lang="ts">
  import { fly } from 'svelte/transition';
  import { router } from '@inertiajs/svelte';
  import axios from 'axios';
  import { 
    Plus, 
    Download, 
    Search, 
    Pencil, 
    QrCode, 
    FileText, 
    Trash2, 
    X,
    Image as ImageIcon
  } from 'lucide-svelte';
  import AdminLayout from '../../../Components/AdminLayout.svelte';
  import Pagination from '../../../Components/Pagination.svelte';
  import { api } from '$lib/api';
  import { Toast } from '$lib/toast';

  let plants = $state<any[]>([]);
  let total = $state(0);
  let page = $state(1);
  let limit = $state(10);
  let totalPages = $state(1);
  let hasNext = $state(false);
  let hasPrev = $state(false);
  
  let search = $state('');
  let filterCategory = $state('all');
  let filterStatus = $state('all');
  let loading = $state(true);
  
  let showQrModal = $state(false);
  let currentQrImage = $state('');
  let currentPlantName = $state('');

  let paginationMeta = $derived({ total, page, limit, totalPages, hasNext, hasPrev });

  let searchTimeout: ReturnType<typeof setTimeout>;

  function handleSearch(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    search = value;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      page = 1;
      loadPlants();
    }, 300);
  }

  function handleFilterCategory(e: Event) {
    filterCategory = (e.target as HTMLSelectElement).value;
    page = 1;
    loadPlants();
  }

  function handleFilterStatus(e: Event) {
    filterStatus = (e.target as HTMLSelectElement).value;
    page = 1;
    loadPlants();
  }

  async function loadPlants() {
    loading = true;
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (search) params.append('search', search);
      if (filterCategory !== 'all') params.append('category', filterCategory);
      if (filterStatus !== 'all') params.append('status', filterStatus);

      const result = await api(() => axios.get(`/admin/plants/data?${params.toString()}`), { showSuccessToast: false });
      if (result.success && result.data) {
        // Handle pagination structure
        const dataPayload = (result.data as any).data ? (result.data as any).data : result.data;
        plants = dataPayload;
        
        const metaPayload = (result.data as any).meta ? (result.data as any).meta : result.meta;
        if (metaPayload) {
          total = metaPayload.total;
          page = metaPayload.page;
          limit = metaPayload.limit;
          totalPages = metaPayload.totalPages;
          hasNext = metaPayload.hasNext;
          hasPrev = metaPayload.hasPrev;
        }
      }
    } catch (e) {
      console.error('Failed to load plants', e);
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    loadPlants();
  });

  async function deletePlant(id: string, name: string) {
    if (!confirm(`Hapus tanaman "${name}"?`)) return;
    
    const result = await api(() => axios.delete(`/admin/plants/${id}`));
    if (result.success) {
      loadPlants();
    }
  }

  async function openQrModal(id: string, name: string) {
    currentPlantName = name;
    showQrModal = true;
    currentQrImage = '';
    
    try {
      const result = await api(() => axios.get(`/admin/plants/${id}/qr`), { showSuccessToast: false });
      if (result.success && result.data) {
        currentQrImage = (result.data as any).qr_image || result.data;
      }
    } catch (e) {
      console.error('Failed to load QR', e);
      Toast('Gagal memuat QR Code', 'error');
      showQrModal = false;
    }
  }
</script>

<AdminLayout title="Manajemen Tanaman">
  <div class="space-y-6" in:fly={{ y: 20, duration: 400 }}>
    <div class="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
      <div class="flex items-center gap-3 w-full md:w-auto">
        <button 
          class="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors w-full md:w-auto"
          onclick={() => router.visit('/admin/plants/create')}
        >
          <Plus class="w-5 h-5" />
          Tambah Tanaman
        </button>
        <a 
          href="/admin/export/excel"
          class="flex items-center justify-center bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-green-700 dark:text-green-400 border border-green-200 dark:border-gray-600 p-2.5 rounded-xl transition-colors shrink-0"
          title="Export Excel"
        >
          <Download class="w-5 h-5" />
        </a>
      </div>

      <div class="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
        <div class="relative w-full sm:w-64">
          <Search class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input 
            type="text" 
            placeholder="Cari tanaman..." 
            class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-shadow"
            oninput={handleSearch}
          />
        </div>
        
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select 
            class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
            onchange={handleFilterCategory}
          >
            <option value="all">Semua Kategori</option>
            <option value="obat">Obat</option>
            <option value="hias">Hias</option>
            <option value="pangan">Pangan</option>
          </select>
          
          <select 
            class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
            onchange={handleFilterStatus}
          >
            <option value="all">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden transition-colors">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-green-50/50 dark:bg-gray-700 border-b border-green-100 dark:border-gray-600 text-xs font-semibold text-green-800 dark:text-gray-300 uppercase tracking-wider transition-colors">
              <th class="px-6 py-4">Gambar</th>
              <th class="px-6 py-4">Nama Tanaman</th>
              <th class="px-6 py-4">Kategori</th>
              <th class="px-6 py-4">Status</th>
              <th class="px-6 py-4 text-center">Kunjungan</th>
              <th class="px-6 py-4 text-center">Validasi</th>
              <th class="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700 text-sm transition-colors">
            {#if loading}
              <tr>
                <td colspan="7" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <div class="flex justify-center mb-4">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 dark:border-green-500"></div>
                  </div>
                  Memuat data tanaman...
                </td>
              </tr>
            {:else if plants.length === 0}
              <tr>
                <td colspan="7" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  Tidak ada tanaman yang ditemukan.
                </td>
              </tr>
            {:else}
              {#each plants as plant}
                <tr class="hover:bg-green-50/30 dark:hover:bg-gray-700 transition-colors">
                  <td class="px-6 py-4">
                    {#if plant.image}
                      <img src={`/storage/${plant.image}`} alt={plant.name_local} class="w-12 h-12 rounded-lg object-cover border border-gray-100 dark:border-gray-600" />
                    {:else}
                      <div class="w-12 h-12 rounded-lg bg-green-50 dark:bg-gray-700 flex items-center justify-center border border-green-100 dark:border-gray-600 text-green-600 dark:text-gray-400 transition-colors">
                        <ImageIcon class="w-5 h-5" />
                      </div>
                    {/if}
                  </td>
                  <td class="px-6 py-4">
                    <p class="font-bold text-green-900 dark:text-gray-100 transition-colors">{plant.name_local}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 italic transition-colors">{plant.name_latin}</p>
                  </td>
                  <td class="px-6 py-4">
                    {#if plant.category === 'obat'}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 transition-colors">Obat</span>
                    {:else if plant.category === 'hias'}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-400 transition-colors">Hias</span>
                    {:else if plant.category === 'pangan'}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 transition-colors">Pangan</span>
                    {:else}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">{plant.category}</span>
                    {/if}
                  </td>
                  <td class="px-6 py-4">
                    {#if plant.status === 'published'}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 transition-colors">Published</span>
                    {:else}
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 transition-colors">Draft</span>
                    {/if}
                  </td>
                  <td class="px-6 py-4 text-center font-medium text-gray-600 dark:text-gray-400 transition-colors">
                    {plant.views || 0}
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex items-center justify-center gap-1.5">
                      <div class="w-5 h-5 rounded-full flex items-center justify-center transition-colors {plant.validated_source ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'}" title="Sumber Jelas">
                        <span class="text-[10px]">S</span>
                      </div>
                      <div class="w-5 h-5 rounded-full flex items-center justify-center transition-colors {plant.validated_language ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'}" title="Bahasa Sederhana">
                        <span class="text-[10px]">B</span>
                      </div>
                      <div class="w-5 h-5 rounded-full flex items-center justify-center transition-colors {plant.validated_photo ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'}" title="Foto Asli">
                        <span class="text-[10px]">F</span>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex items-center justify-end gap-2">
                      <button 
                        class="p-2 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Edit"
                        onclick={() => router.visit(`/admin/plants/${plant.id}/edit`)}
                      >
                        <Pencil class="w-4 h-4" />
                      </button>
                      <button 
                        class="p-2 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="QR Code"
                        onclick={() => openQrModal(plant.id, plant.name_local)}
                      >
                        <QrCode class="w-4 h-4" />
                      </button>
                      <a 
                        href={`/admin/export/word/${plant.id}`}
                        class="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Download Word"
                      >
                        <FileText class="w-4 h-4" />
                      </a>
                      <button 
                        class="p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Hapus"
                        onclick={() => deletePlant(plant.id, plant.name_local)}
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
      
      {#if !loading && plants.length > 0}
        <div class="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between transition-colors">
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Halaman <span class="font-medium dark:text-gray-300">{page}</span> dari <span class="font-medium dark:text-gray-300">{totalPages}</span>
          </p>
          <div class="flex gap-2">
            <button 
              class="px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={!hasPrev}
              onclick={() => { page--; loadPlants(); }}
            >
              Sebelumnya
            </button>
            <button 
              class="px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={!hasNext}
              onclick={() => { page++; loadPlants(); }}
            >
              Selanjutnya
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
</AdminLayout>

{#if showQrModal}
  <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-green-900/40 dark:bg-black/70 backdrop-blur-sm transition-colors" in:fly={{ duration: 200, opacity: 0 }}>
    <div 
      class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden transition-colors"
      in:fly={{ y: 20, duration: 300, delay: 100 }}
    >
      <div class="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-green-50/50 dark:bg-gray-800/80 transition-colors">
        <h3 class="font-bold text-green-900 dark:text-gray-100">QR Code: {currentPlantName}</h3>
        <button 
          class="p-1 text-gray-400 hover:text-green-900 dark:hover:text-gray-100 hover:bg-green-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          onclick={() => showQrModal = false}
        >
          <X class="w-5 h-5" />
        </button>
      </div>
      
      <div class="p-8 flex flex-col items-center justify-center">
        {#if currentQrImage}
          <div class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6">
            <img src={currentQrImage} alt="QR Code" class="w-48 h-48 object-contain" />
          </div>
          <a 
            href={currentQrImage} 
            download={`QR_${currentPlantName.replace(/\s+/g, '_')}.png`}
            class="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors w-full"
          >
            <Download class="w-4 h-4" />
            Download QR Code
          </a>
        {:else}
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 dark:border-green-500 mb-4"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Memuat QR Code...</p>
        {/if}
      </div>
    </div>
  </div>
{/if}