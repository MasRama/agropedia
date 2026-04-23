<script lang="ts">
  import { fly } from 'svelte/transition';
  import { router } from '@inertiajs/svelte';
  import axios from 'axios';
  import { Save, UploadCloud, Image as ImageIcon, X } from 'lucide-svelte';
  import AdminLayout from '../../../Components/AdminLayout.svelte';
  import { api } from '$lib/api';
  import { Toast } from '$lib/toast';

  let { mode, plant } = $props<{
    mode: 'create' | 'edit';
    plant?: any;
  }>();

  let formData = $state({
    name_local: '',
    name_latin: '',
    category: '',
    description: '',
    fun_fact: '',
    location_at_school: '',
    image: null as string | null,
    status: 'draft',
    validated_source: false,
    validated_language: false,
    validated_photo: false,
  });

  $effect(() => {
    if (plant) {
      formData.name_local = plant.name_local ?? '';
      formData.name_latin = plant.name_latin ?? '';
      formData.category = plant.category ?? '';
      formData.description = plant.description ?? '';
      formData.fun_fact = plant.fun_fact ?? '';
      formData.location_at_school = plant.location_at_school ?? '';
      formData.image = plant.image ?? null;
      formData.status = plant.status ?? 'draft';
      formData.validated_source = plant.validated_source ?? false;
      formData.validated_language = plant.validated_language ?? false;
      formData.validated_photo = plant.validated_photo ?? false;
      // imagePreview needs a full URL; plant.image is a relative path like "plants/uuid.png"
      imagePreview = plant.image ? `/storage/${plant.image}` : '';
    }
  });

  let allValidated = $derived(
    formData.validated_source && formData.validated_language && formData.validated_photo
  );

  let submitting = $state(false);
  let uploadingImage = $state(false);
  let imagePreview = $state('');
  let descriptionChars = $derived(formData.description.length);
  let funFactChars = $derived(formData.fun_fact.length);
  let fileInput: HTMLInputElement;

  function triggerFileInput() {
    fileInput.click();
  }

  async function handleImageUpload(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      Toast('Harap upload file gambar', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) { 
      Toast('Ukuran gambar maksimal 2MB', 'error');
      return;
    }

    imagePreview = URL.createObjectURL(file);
    uploadingImage = true;

    try {
      const form = new FormData();
      form.append('image', file);

      const res = await axios.post('/admin/plants/upload-image', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success || res.status === 200) {
        // Store relative path (e.g. "plants/uuid.png"), NOT the full URL
        formData.image = (res.data.data && res.data.data.path) || res.data.path || res.data.url || res.data.image_path;
        Toast('Gambar berhasil diupload', 'success');
      } else {
        throw new Error('Gagal upload');
      }
    } catch (e) {
      console.error('Upload failed', e);
      Toast('Gagal mengupload gambar', 'error');
      imagePreview = formData.image ? `/storage/${formData.image}` : '';
    } finally {
      uploadingImage = false;
      if (fileInput) fileInput.value = '';
    }
  }

  function removeImage() {
    formData.image = null;
    imagePreview = '';
  }

  async function handleSubmit() {
    if (!formData.name_local || !formData.name_latin || !formData.category) {
      Toast('Mohon lengkapi Identitas Tanaman', 'error');
      return;
    }

    if (formData.status === 'published' && !allValidated) {
      Toast('Semua checklist validasi harus dicentang untuk publish', 'error');
      return;
    }

    submitting = true;
    try {
      const url = mode === 'create' ? '/admin/plants' : `/admin/plants/${plant.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';
      
      const res = await api(() => axios({
        method,
        url,
        data: formData
      }));

      if (res.success) {
        router.visit('/admin/plants');
      }
    } catch (e) {
      console.error('Save failed', e);
    } finally {
      submitting = false;
    }
  }

  $effect(() => {
    if (formData.status === 'published' && !allValidated) {
      formData.status = 'draft';
    }
  });

</script>

<AdminLayout title={mode === 'create' ? 'Tambah Tanaman' : 'Edit Tanaman'}>
  <div class="max-w-4xl mx-auto space-y-6" in:fly={{ y: 20, duration: 400 }}>
    
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div class="p-6 border-b border-green-100 dark:border-gray-700 bg-green-50/30 dark:bg-gray-800/50 transition-colors">
        <h2 class="text-lg font-bold text-green-900 dark:text-gray-100">1. Identitas Tanaman</h2>
      </div>
      <div class="p-6 space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-2">
            <label for="name_local" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Nama Lokal <span class="text-red-500">*</span></label>
            <input 
              type="text" 
              id="name_local" 
              bind:value={formData.name_local}
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
              placeholder="Contoh: Lidah Buaya"
            />
          </div>
          
          <div class="space-y-2">
            <label for="name_latin" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Nama Latin <span class="text-red-500">*</span></label>
            <input 
              type="text" 
              id="name_latin" 
              bind:value={formData.name_latin}
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors italic"
              placeholder="Contoh: Aloe vera"
            />
            <p class="text-xs text-gray-500 dark:text-gray-400">Slug akan otomatis dibuat dari nama latin</p>
          </div>
        </div>

        <div class="space-y-2">
          <label for="category" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Kategori <span class="text-red-500">*</span></label>
          <select 
            id="category" 
            bind:value={formData.category}
            class="w-full md:w-1/2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors"
          >
            <option value="" disabled>Pilih Kategori</option>
            <option value="obat">Tanaman Obat</option>
            <option value="hias">Tanaman Hias</option>
            <option value="pangan">Tanaman Pangan</option>
          </select>
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div class="p-6 border-b border-green-100 dark:border-gray-700 bg-green-50/30 dark:bg-gray-800/50 transition-colors">
        <h2 class="text-lg font-bold text-green-900 dark:text-gray-100">2. Informasi Tanaman</h2>
      </div>
      <div class="p-6 space-y-4">
        <div class="space-y-2">
          <div class="flex justify-between items-end">
            <label for="description" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Deskripsi Singkat (Maks 2 Paragraf)</label>
            <span class="text-xs text-gray-500 dark:text-gray-400 {descriptionChars > 2000 ? 'text-red-500 dark:text-red-400' : ''}">{descriptionChars}/2000</span>
          </div>
          <textarea 
            id="description" 
            bind:value={formData.description}
            rows="4"
            maxlength="2000"
            class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors resize-y"
            placeholder="Tuliskan deskripsi singkat tentang tanaman ini..."
          ></textarea>
        </div>

        <div class="space-y-2">
          <div class="flex justify-between items-end">
            <label for="fun_fact" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Fun Fact (Opsional)</label>
            <span class="text-xs text-gray-500 dark:text-gray-400 {funFactChars > 500 ? 'text-red-500 dark:text-red-400' : ''}">{funFactChars}/500</span>
          </div>
          <textarea 
            id="fun_fact" 
            bind:value={formData.fun_fact}
            rows="2"
            maxlength="500"
            class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors resize-y"
            placeholder="Tahukah kamu bahwa..."
          ></textarea>
        </div>

        <div class="space-y-2">
          <label for="location" class="block text-sm font-semibold text-green-900 dark:text-gray-300">Lokasi di Sekolah (Opsional)</label>
          <input 
            type="text" 
            id="location" 
            bind:value={formData.location_at_school}
            class="w-full md:w-1/2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
            placeholder="Contoh: Taman depan Lab IPA"
          />
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div class="p-6 border-b border-green-100 dark:border-gray-700 bg-green-50/30 dark:bg-gray-800/50 transition-colors">
        <h2 class="text-lg font-bold text-green-900 dark:text-gray-100">3. Gambar Tanaman</h2>
      </div>
      <div class="p-6">
        <input 
          type="file" 
          accept="image/*" 
          class="hidden" 
          bind:this={fileInput} 
          onchange={handleImageUpload}
        />
        
        {#if imagePreview}
          <div class="relative w-full max-w-sm rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600 group transition-colors">
            <img src={imagePreview} alt="Preview" class="w-full h-auto object-cover aspect-video" />
            
            <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                type="button"
                class="bg-white text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                onclick={removeImage}
                title="Hapus gambar"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
            
            {#if uploadingImage}
              <div class="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex flex-col items-center justify-center transition-colors">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 dark:border-green-500 mb-2"></div>
                <span class="text-sm font-medium text-green-900 dark:text-gray-100">Mengupload...</span>
              </div>
            {/if}
          </div>
        {:else}
          <button 
            type="button"
            class="w-full max-w-sm aspect-video rounded-xl border-2 border-dashed border-green-200 dark:border-gray-600 bg-green-50/30 dark:bg-gray-700 flex flex-col items-center justify-center text-green-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-600 hover:border-green-300 dark:hover:border-gray-500 transition-colors"
            onclick={triggerFileInput}
            disabled={uploadingImage}
          >
            {#if uploadingImage}
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 dark:border-green-500 mb-2"></div>
              <span class="font-medium">Mengupload...</span>
            {:else}
              <UploadCloud class="w-8 h-8 mb-2 opacity-50" />
              <span class="font-medium">Klik untuk upload gambar</span>
              <span class="text-xs text-gray-500 dark:text-gray-400 mt-1">Maks. 2MB (JPG, PNG)</span>
            {/if}
          </button>
        {/if}
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div class="p-6 border-b border-green-100 dark:border-gray-700 bg-green-50/30 dark:bg-gray-800/50 transition-colors">
        <h2 class="text-lg font-bold text-green-900 dark:text-gray-100">4. Checklist Validasi</h2>
      </div>
      <div class="p-6 space-y-4">
        <p class="text-sm text-gray-600 dark:text-gray-300 mb-4 transition-colors">Pastikan data yang dimasukkan akurat dengan mencentang kriteria berikut:</p>
        
        <label class="flex items-start gap-3 cursor-pointer group">
          <div class="relative flex items-center pt-0.5">
            <input 
              type="checkbox" 
              bind:checked={formData.validated_source}
              class="w-5 h-5 rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-600 focus:ring-green-500 cursor-pointer transition-colors"
            />
          </div>
          <div>
            <p class="font-medium text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">Sumber informasi jelas dan terpercaya</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 transition-colors">Nama ilmiah dan deskripsi telah diverifikasi</p>
          </div>
        </label>
        
        <label class="flex items-start gap-3 cursor-pointer group">
          <div class="relative flex items-center pt-0.5">
            <input 
              type="checkbox" 
              bind:checked={formData.validated_language}
              class="w-5 h-5 rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-600 focus:ring-green-500 cursor-pointer transition-colors"
            />
          </div>
          <div>
            <p class="font-medium text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">Bahasa sederhana dan mudah dipahami</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 transition-colors">Sesuai untuk dibaca oleh siswa tingkat SMP/SMA</p>
          </div>
        </label>

        <label class="flex items-start gap-3 cursor-pointer group">
          <div class="relative flex items-center pt-0.5">
            <input 
              type="checkbox" 
              bind:checked={formData.validated_photo}
              class="w-5 h-5 rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-green-600 focus:ring-green-500 cursor-pointer transition-colors"
            />
          </div>
          <div>
            <p class="font-medium text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">Foto adalah dokumentasi asli lingkungan sekolah</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 transition-colors">Bukan foto hasil unduhan dari internet</p>
          </div>
        </label>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-green-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div class="p-6 border-b border-green-100 dark:border-gray-700 bg-green-50/30 dark:bg-gray-800/50 transition-colors">
        <h2 class="text-lg font-bold text-green-900 dark:text-gray-100">5. Status</h2>
      </div>
      <div class="p-6">
        <div class="flex items-center gap-6">
          <label class="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              bind:group={formData.status} 
              value="draft"
              class="w-4 h-4 text-amber-600 focus:ring-amber-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 transition-colors"
            />
            <span class="font-medium text-gray-700 dark:text-gray-300 transition-colors">Simpan sebagai Draft</span>
          </label>
          
          <label class={`flex items-center gap-2 ${!allValidated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
            <input 
              type="radio" 
              bind:group={formData.status} 
              value="published"
              disabled={!allValidated}
              class="w-4 h-4 text-green-600 focus:ring-green-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 transition-colors"
            />
            <span class="font-medium text-gray-700 dark:text-gray-300 transition-colors">Publish ke Publik</span>
          </label>
        </div>
        
        {#if !allValidated}
          <p class="text-sm text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-100 dark:border-amber-800/50 transition-colors">
            <span class="font-bold">Info:</span> Untuk mengubah status menjadi Published, semua checklist validasi di atas harus dicentang.
          </p>
        {/if}
      </div>
    </div>

    <div class="flex justify-end gap-3 pb-8">
      <button 
        type="button"
        class="px-6 py-3 rounded-xl font-semibold border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        onclick={() => router.visit('/admin/plants')}
        disabled={submitting}
      >
        Batal
      </button>
      <button 
        type="button"
        class="px-6 py-3 rounded-xl font-semibold bg-green-600 hover:bg-green-700 text-white transition-colors flex items-center gap-2 disabled:opacity-50"
        onclick={handleSubmit}
        disabled={submitting}
      >
        {#if submitting}
          <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          Menyimpan...
        {:else}
          <Save class="w-5 h-5" />
          {mode === 'create' ? 'Simpan Tanaman' : 'Update Tanaman'}
        {/if}
      </button>
    </div>

  </div>
</AdminLayout>