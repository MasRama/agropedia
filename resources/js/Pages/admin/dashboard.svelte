<script lang="ts">
  import { fly } from 'svelte/transition';
  import { router } from '@inertiajs/svelte';
  import axios from 'axios';
  import { Leaf, CheckCircle, Clock, Eye, Plus, Download, CloudUpload } from 'lucide-svelte';
  import AdminLayout from '../../Components/AdminLayout.svelte';
  import { api } from '$lib/api';

  let stats = $state<any>({
    totalPlants: 0,
    published: 0,
    draft: 0,
    recentPlants: [],
    topPlants: []
  });
  let loading = $state(true);

  async function loadStats() {
    loading = true;
    try {
      const result = await api(() => axios.get('/admin/dashboard/stats'), { showSuccessToast: false });
      if (result.success && result.data) {
        stats = result.data;
      }
    } catch (e) {
      console.error('Failed to load stats', e);
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    loadStats();
  });

  async function backupDrive() {
    await api(() => axios.post('/admin/backup/drive'));
  }
</script>

<AdminLayout title="Dashboard">
  {#if loading}
    <div class="flex items-center justify-center h-64">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
    </div>
  {:else}
    <div class="space-y-6" in:fly={{ y: 20, duration: 400 }}>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
          <div class="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 flex items-center justify-center shrink-0 transition-colors">
            <Leaf class="w-6 h-6" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors">Total Tanaman</p>
            <p class="text-2xl font-bold text-green-900 dark:text-gray-100 transition-colors">{stats.totalPlants}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
          <div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 transition-colors">
            <CheckCircle class="w-6 h-6" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors">Published</p>
            <p class="text-2xl font-bold text-green-900 dark:text-gray-100 transition-colors">{stats.published}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
          <div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 transition-colors">
            <Clock class="w-6 h-6" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors">Draft</p>
            <p class="text-2xl font-bold text-green-900 dark:text-gray-100 transition-colors">{stats.draft}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
          <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 transition-colors">
            <Eye class="w-6 h-6" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors">Top Tanaman</p>
            <p class="text-2xl font-bold text-green-900 dark:text-gray-100 transition-colors">{stats.topPlants?.length ?? 0}</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 transition-colors">
            <h2 class="text-lg font-bold text-green-900 dark:text-gray-100 mb-4 transition-colors">Tanaman Terbaru</h2>
            
            {#if stats.recentPlants && stats.recentPlants.length > 0}
              <div class="space-y-4">
                {#each stats.recentPlants as plant}
                  <div class="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <div class="flex items-center gap-4">
                      {#if plant.image}
                        <img src={`/storage/${plant.image}`} alt={plant.name_local} class="w-12 h-12 rounded-lg object-cover" />
                      {:else}
                        <div class="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/40 flex items-center justify-center text-green-700 dark:text-green-400 transition-colors">
                          <Leaf class="w-6 h-6" />
                        </div>
                      {/if}
                      <div>
                        <p class="font-medium text-green-900 dark:text-gray-100 transition-colors">{plant.name_local}</p>
                        <p class="text-sm text-gray-500 dark:text-gray-400 italic transition-colors">{plant.name_latin}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3">
                      {#if plant.category === 'obat'}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 transition-colors">Obat</span>
                      {:else if plant.category === 'hias'}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-400 transition-colors">Hias</span>
                      {:else if plant.category === 'pangan'}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 transition-colors">Pangan</span>
                      {:else}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">{plant.category}</span>
                      {/if}
                      
                      {#if plant.status === 'published'}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 transition-colors">Published</span>
                      {:else}
                        <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 transition-colors">Draft</span>
                      {/if}
                    </div>
                  </div>
                {/each}
              </div>
            {:else}
              <p class="text-sm text-gray-500 dark:text-gray-400 py-4 text-center transition-colors">Belum ada tanaman yang ditambahkan.</p>
            {/if}
          </div>
          
          <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 transition-colors">
            <h2 class="text-lg font-bold text-green-900 dark:text-gray-100 mb-4 transition-colors">Paling Banyak Dikunjungi</h2>
            
            {#if stats.topPlants && stats.topPlants.length > 0}
              <div class="space-y-4">
                {#each stats.topPlants as plant, i}
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3 flex-1">
                      <div class="w-8 h-8 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center text-green-700 dark:text-green-400 text-xs font-bold transition-colors">
                        {i + 1}
                      </div>
                      <span class="font-medium text-green-900 dark:text-gray-100 truncate w-32 transition-colors">{plant.name_local}</span>
                      <div class="flex-1 ml-2">
                        <div class="h-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden transition-colors">
                          <div
                            class="h-full bg-green-500 dark:bg-green-600 rounded-full transition-colors"
                            style={`width: ${Math.max(5, (plant.view_count / (stats.topPlants[0].view_count || 1)) * 100)}%`}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <span class="text-sm font-bold text-gray-500 dark:text-gray-400 w-12 text-right transition-colors">{plant.view_count}</span>
                  </div>
                {/each}
              </div>
            {:else}
              <p class="text-sm text-gray-500 dark:text-gray-400 py-4 text-center transition-colors">Belum ada data kunjungan.</p>
            {/if}
          </div>
        </div>

        <div>
          <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-green-100 dark:border-gray-700 sticky top-24 transition-colors">
            <h2 class="text-lg font-bold text-green-900 dark:text-gray-100 mb-4 transition-colors">Aksi Cepat</h2>
            
            <div class="space-y-3">
              <button 
                class="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-xl font-medium transition-colors"
                onclick={() => router.visit('/admin/plants/create')}
              >
                <Plus class="w-5 h-5" />
                Tambah Tanaman
              </button>
              
              <a 
                href="/admin/export/excel"
                class="w-full flex items-center justify-center gap-2 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-green-700 dark:text-green-400 border border-green-200 dark:border-gray-600 px-4 py-3 rounded-xl font-medium transition-colors"
              >
                <Download class="w-5 h-5" />
                Export Excel
              </a>
              
              <button 
                class="w-full flex items-center justify-center gap-2 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-green-700 dark:text-green-400 border border-green-200 dark:border-gray-600 px-4 py-3 rounded-xl font-medium transition-colors"
                onclick={backupDrive}
              >
                <CloudUpload class="w-5 h-5" />
                Backup ke Drive
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  {/if}
</AdminLayout>