<template>
  <q-page style="padding: 32px;">

    <!-- page header -->
    <div class="page-header">
      <div>
        <div class="page-title">Farmasi</div>
        <div class="page-subtitle">Kelola stok obat dan e-resep</div>
      </div>
      <q-btn
        color="primary"
        unelevated
        style="border-radius: 8px; font-size: 13px;"
        @click="dialogTambahObat = true"
      >
        <AppIcon name="add" size="18px" color="white" style="margin-right: 6px;" />
        Tambah Obat
      </q-btn>
    </div>

    <!-- stats -->
    <div class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card">
        <div class="stat-icon" :style="{ background: stat.iconBg }">
          <AppIcon :name="stat.icon" size="20px" :color="stat.iconColor" />
        </div>
        <div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <!-- tabs -->
    <q-tabs
      v-model="activeTab"
      dense
      align="left"
      style="margin-bottom: 16px;"
      active-color="primary"
      indicator-color="primary"
    >
      <q-tab name="resep" label="E-Resep Masuk" />
      <q-tab name="stok" label="Stok Obat" />
    </q-tabs>

    <!-- tab e-resep -->
    <div v-if="activeTab === 'resep'" class="content-card">
      <q-table
        :rows="resepMasuk"
        :columns="columnsResep"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25]"
        style="font-size: 13px;"
      >
        <template #body-cell-pasien="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="pasien-avatar">{{ props.row.pasien.charAt(0) }}</div>
              <div>
                <div style="font-weight: 500; color: #1A1A2E;">{{ props.row.pasien }}</div>
                <div style="font-size: 12px; color: #9CA3AF;">{{ props.row.noRM }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <div
              :style="{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: '500',
                width: 'fit-content',
                background: props.row.status === 'Selesai' ? '#F0FDF4' :
                            props.row.status === 'Diproses' ? '#EFF6FF' : '#FFFBEB',
                color: props.row.status === 'Selesai' ? '#16A34A' :
                       props.row.status === 'Diproses' ? '#1B4F8A' : '#D97706'
              }"
            >
              {{ props.row.status }}
            </div>
          </q-td>
        </template>

        <template #body-cell-aksi="props">
          <q-td :props="props">
            <div style="display: flex; gap: 4px; align-items: center;">
              <q-btn flat round dense @click="lihatDetailResep(props.row)">
                <AppIcon name="visibility" size="18px" color="#6B7280" />
              </q-btn>
              <q-btn
                v-if="props.row.status === 'Menunggu'"
                flat dense label="Proses"
                color="primary"
                style="font-size: 12px; border-radius: 6px;"
                @click="prosesResep(props.row)"
              />
              <q-btn
                v-if="props.row.status === 'Diproses'"
                flat dense label="Selesai"
                color="positive"
                style="font-size: 12px; border-radius: 6px;"
                @click="selesaikanResep(props.row)"
              />
              <span v-if="props.row.status === 'Selesai'" style="font-size: 12px; color: #9CA3AF;">
                Sudah diambil
              </span>
            </div>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- Tab Stok Obat -->
    <div v-if="activeTab === 'stok'" class="content-card">
      <q-table
        :rows="stokObat"
        :columns="columnsStok"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25]"
        style="font-size: 13px;"
      >

        <template #body-cell-stok="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="font-weight: 500; color: #1a1a2e;">{{ props.row.stok }}</div>
              <div
                v-if="props.row.stok <= props.row.minStock"
                style="background: fef2f2; color: #E74C3C; padding: 2px 8px; border-radius: 100px; font-size: 11px; font-weight: 500;"
              >
                Stok Rendah
              </div>
            </div>
          </q-td>
        </template>

        <template #body-cell-aksi="props">
          <q-td :props="props">
            <q-btn flat round dense @click="tambahStok(props.row)">
              <AppIcon name="add_circle" size="18px" color="#1B4F8A" />
            </q-btn>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- dialog tambah obat -->
    <q-dialog v-model="dialogTambahObat">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
              Tambah Obat Baru
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px;">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <q-input v-model="formObat.nama" label="Nama Obat" outlined dense color="primary"/>
            <div style="display: flex; gap: 12px;">
              <q-input v-model="formObat.kategori" label="Kategori" outlined dense color="primary" style="flex: 1;"/>
              <q-input v-model="formObat.satuan" label="Satuan" outlined dense color="primary" style="flex: 1;"/>
            </div>
            <div style="display: flex; gap: 12px;">
              <q-input v-model="formObat.stok" label="Stok Awal" type="number" outlined dense color="primary" style="flex: 1;" />
              <q-input v-model="formObat.minStok" label="Minimum Stok" type="number" outlined dense color="primary" style="flex: 1;" />
            </div>
            <q-input v-model="formObat.harga" label="Harga Satuan (Rp)" type="number" outlined dense color="primary" />
          </div>
        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px;">
          <q-space />
          <q-btn flat color="grey-6" label="Batal" v-close-popup style="border-radius: 8px; font-size: 13px;" />
          <q-btn
            color="primary" unelevated label="Simpan Obat"
            style="border-radius: 8px; font-size: 13px;"
            :disable="!formObatValid"
            @click="simpanObat"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Detail Resep -->
    <q-dialog v-model="dialogDetailResep">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
                Detail E-Resep
              </div>
              <div style="font-size: 13px; color: #9CA3AF; margin-top: 4px;">
                {{ resepDipilih.waktu }} — {{ resepDipilih.dokter }}
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px;">

          <!-- Info Pasien -->
          <div style="background: #F8FAFF; border-radius: 12px; padding: 16px; border: 1px solid #E0EAFF; margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: #1B4F8A; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
              Informasi Pasien
            </div>
            <div class="detail-row">
              <span class="detail-label">Nama Pasien</span>
              <span class="detail-value">{{ resepDipilih.pasien }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">No. RM</span>
              <span class="detail-value">{{ resepDipilih.noRM }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Dokter</span>
              <span class="detail-value">{{ resepDipilih.dokter }}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">Diagnosis</span>
              <span class="detail-value">{{ resepDipilih.diagnosis }}</span>
            </div>
          </div>

          <!-- Daftar Obat -->
          <div style="font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
            Daftar Obat
          </div>
          <div style="background: #F9FAFB; border-radius: 10px; border: 1px solid #E5E7EB; overflow: hidden;">
            <div
              v-for="(obat, index) in resepDipilih.daftarObat"
              :key="obat.nama"
              :style="{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                fontSize: '13px',
                borderBottom: index < resepDipilih.daftarObat?.length - 1 ? '1px solid #E5E7EB' : 'none',
                background: index % 2 === 0 ? 'white' : '#F9FAFB'
              }"
            >
              <div style="font-weight: 500; color: #1A1A2E;">{{ obat.nama }}</div>
              <div style="display: flex; gap: 12px; align-items: center;">
                <span style="color: #6B7280; font-size: 12px;">{{ obat.dosis }}</span>
                <span style="background: #EFF6FF; color: #1B4F8A; padding: 2px 8px; border-radius: 100px; font-size: 11px; font-weight: 500;">
                  {{ obat.aturan }}
                </span>
              </div>
            </div>
          </div>

        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px;">
          <q-space />
          <q-btn flat color="grey-6" label="Tutup" v-close-popup style="border-radius: 8px; font-size: 13px;" />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import AppIcon from 'components/AppIcon.vue'

const $q = useQuasar()
const activeTab = ref('resep')
const dialogTambahObat = ref(false)
const dialogDetailResep = ref(false)
const resepDipilih = ref({})

const formObat = ref({
  nama: '',
  kategori: '',
  satuan: '',
  stok: '',
  minStok: '',
  harga: ''
})

const formObatValid = computed(() => {
  return formObat.value.nama !== '' && formObat.value.stok !== ''
})

const stats = [
  { label: 'Total Obat', value: '248', icon: 'medication', iconBg: '#EFF6FF', iconColor: '#1B4F8A' },
  { label: 'Resep Menunggu', value: '8', icon: 'pending', iconBg: '#FFFBEB', iconColor: '#D97706' },
  { label: 'Stok Rendah', value: '5', icon: 'warning', iconBg: '#FEF2F2', iconColor: '#E74C3C' },
  { label: 'Resep Selesai Hari Ini', value: '24', icon: 'check_circle', iconBg: '#F0FDF4', iconColor: '#16A34A' },
]

const columnsResep = [
  { name: 'waktu', label: 'Waktu', field: 'waktu', align: 'left', sortable: true },
  { name: 'pasien', label: 'Pasien', field: 'pasien', align: 'left' },
  { name: 'dokter', label: 'Dokter', field: 'dokter', align: 'left' },
  { name: 'jumlahObat', label: 'Jumlah Obat', field: 'jumlahObat', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const columnsStok = [
  { name: 'nama', label: 'Nama Obat', field: 'nama', align: 'left', sortable: true },
  { name: 'kategori', label: 'Kategori', field: 'kategori', align: 'left' },
  { name: 'satuan', label: 'Satuan', field: 'satuan', align: 'left' },
  { name: 'stok', label: 'Stok', field: 'stok', align: 'left', sortable: true },
  { name: 'minStok', label: 'Min. Stok', field: 'minStok', align: 'left' },
  { name: 'harga', label: 'Harga', field: 'harga', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const resepMasuk = ref([
  {
    id: 1, waktu: '08:30', pasien: 'Budi Santoso', noRM: 'RM-001',
    dokter: 'dr. Dwi Santoso', jumlahObat: 2, status: 'Selesai',
    diagnosis: 'Hipertensi Grade I',
    daftarObat: [
      { nama: 'Amlodipine 5mg', dosis: '1x1', aturan: 'Pagi hari' },
      { nama: 'Captopril 25mg', dosis: '2x1', aturan: 'Pagi & Malam' }
    ]
  },
  {
    id: 2, waktu: '09:15', pasien: 'Siti Rahayu', noRM: 'RM-002',
    dokter: 'drg. Rina Putri', jumlahObat: 2, status: 'Diproses',
    diagnosis: 'Karies Gigi',
    daftarObat: [
      { nama: 'Amoxicillin 500mg', dosis: '3x1', aturan: 'Sesudah makan' },
      { nama: 'Paracetamol 500mg', dosis: '3x1', aturan: 'Jika nyeri' }
    ]
  },
  {
    id: 3, waktu: '10:00', pasien: 'Ahmad Fauzi', noRM: 'RM-003',
    dokter: 'dr. Andi Hermawan', jumlahObat: 2, status: 'Menunggu',
    diagnosis: 'ISPA',
    daftarObat: [
      { nama: 'Paracetamol Syrup', dosis: '3x5ml', aturan: 'Jika demam' },
      { nama: 'CTM', dosis: '3x1/2', aturan: 'Sesudah makan' }
    ]
  },
  {
    id: 4, waktu: '10:30', pasien: 'Dewi Lestari', noRM: 'RM-004',
    dokter: 'dr. Dwi Santoso', jumlahObat: 1, status: 'Menunggu',
    diagnosis: 'Gastritis',
    daftarObat: [
      { nama: 'Omeprazole 20mg', dosis: '1x1', aturan: 'Sebelum makan' }
    ]
  },
])

const stokObat = ref([
  { id: 1, nama: 'Amlodipine 5mg', kategori: 'Antihipertensi', satuan: 'Tablet', stok: 150, minStok: 50, harga: 'Rp 2.500' },
  { id: 2, nama: 'Captopril 25mg', kategori: 'Antihipertensi', satuan: 'Tablet', stok: 30, minStok: 50, harga: 'Rp 1.800' },
  { id: 3, nama: 'Amoxicillin 500mg', kategori: 'Antibiotik', satuan: 'Kapsul', stok: 200, minStok: 100, harga: 'Rp 3.200' },
  { id: 4, nama: 'Paracetamol 500mg', kategori: 'Analgesik', satuan: 'Tablet', stok: 500, minStok: 100, harga: 'Rp 800' },
  { id: 5, nama: 'CTM', kategori: 'Antihistamin', satuan: 'Tablet', stok: 20, minStok: 50, harga: 'Rp 500' },
  { id: 6, nama: 'Paracetamol Syrup', kategori: 'Analgesik', satuan: 'Botol', stok: 45, minStok: 30, harga: 'Rp 15.000' },
])

function lihatDetailResep(row) {
  resepDipilih.value = row
  dialogDetailResep.value = true
}

function prosesResep(row) {
  row.status = 'Diproses'
  $q.notify({ type: 'info', message: `Resep ${row.pasien} sedang diproses!`, position: 'top' })
}

function selesaikanResep(row) {
  row.status = 'Selesai'
  $q.notify({ type: 'positive', message: `Resep ${row.pasien} selesai!`, position: 'top' })
}

function tambahStok(row) {
  row.stok += 50
  $q.notify({ type: 'positive', message: `Stok ${row.nama} berhasil ditambah!`, position: 'top' })
}

function simpanObat() {
  stokObat.value.push({
    id: stokObat.value.length + 1,
    nama: formObat.value.nama,
    kategori: formObat.value.kategori,
    satuan: formObat.value.satuan,
    stok: Number(formObat.value.stok),
    minStok:Number(formObat.value.minStok),
    harga: `Rp ${Number(formObat.value.harga).toLocaleString('id-ID')}`
  })

  $q.notify({ type: 'positive', message: 'Obat berhasil ditambahkan!', position: 'top' })
  dialogTambahObat.value = false
  formObat.value = { nama: '', kategori: '', satuan: '', stok: '', minStok: '', harga: '' }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-family: 'plus Jakarta Sans', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #6B7280;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid #E5E7EB;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-value {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: #1A1A2E;
  line-height: 1;
  margin-bottom: 2px;
}

.stat-label { font-size: 12px; color: #6B7280; }

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
  overflow: hidden;
}

.pasien-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1B4F8A, #2D9596);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #F3F4F6;
  font-size: 13px;
}

.detail-label { color: #6B7280; }
.detail-value { font-weight: 500; color: #1A1A2E; }
</style>
