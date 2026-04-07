<template>
  <q-page style="padding: 32px;">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Laboratorium</div>
        <div class="page-subtitle">Kelola permintaan dan hasil pemeriksaan lab</div>
      </div>
      <q-btn
        color="primary"
        unelevated
        style="border-radius: 8px; font-size: 13px;"
        @click="dialogTambah = true"
      >
        <AppIcon name="add" size="18px" color="white" style="margin-right: 6px;" />
        Tambah Permintaan Lab
      </q-btn>
    </div>

    <!-- Stats -->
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

    <!-- Tabs -->
    <q-tabs
      v-model="activeTab"
      dense
      align="left"
      style="margin-bottom: 16px;"
      active-color="primary"
      indicator-color="primary"
    >
      <q-tab name="permintaan" label="Permintaan Lab" />
      <q-tab name="hasil" label="Hasil Lab" />
    </q-tabs>

    <!-- Tab Permintaan -->
    <div v-if="activeTab === 'permintaan'" class="content-card">
      <q-table
        :rows="permintaanLab"
        :columns="columnsPermintaan"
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
            <q-btn
              v-if="props.row.status === 'Menunggu'"
              flat dense label="Proses"
              color="primary"
              style="font-size: 12px; border-radius: 6px;"
              @click="prosesLab(props.row)"
            />
            <q-btn
              v-if="props.row.status === 'Diproses'"
              flat dense label="Input Hasil"
              color="positive"
              style="font-size: 12px; border-radius: 6px;"
              @click="inputHasil(props.row)"
            />
            <span
              v-if="props.row.status === 'Selesai'"
              style="font-size: 12px; color: #9CA3AF;"
            >
              Selesai
            </span>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- Tab Hasil -->
    <div v-if="activeTab === 'hasil'" class="content-card">
      <q-table
        :rows="hasilLab"
        :columns="columnsHasil"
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

        <template #body-cell-hasil="props">
          <q-td :props="props">
            <div
              :style="{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: '500',
                width: 'fit-content',
                background: props.row.hasil === 'Normal' ? '#F0FDF4' : '#FEF2F2',
                color: props.row.hasil === 'Normal' ? '#16A34A' : '#E74C3C'
              }"
            >
              {{ props.row.hasil }}
            </div>
          </q-td>
        </template>

        <template #body-cell-aksi="props">
          <q-td :props="props">
            <q-btn flat round dense @click="lihatHasil(props.row)">
              <AppIcon name="visibility" size="18px" color="#6B7280" />
            </q-btn>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- Dialog Tambah Permintaan Lab -->
    <q-dialog v-model="dialogTambah">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
              Tambah Permintaan Lab
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px;">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <q-input
              v-model="formLab.noRM"
              label="No. Rekam Medis"
              outlined dense color="primary"
            />
            <q-input
              v-model="formLab.pasien"
              label="Nama Pasien"
              outlined dense color="primary"
            />
            <q-select
              v-model="formLab.dokter"
              :options="dokterOptions"
              label="Dokter Pengirim"
              outlined dense color="primary"
            />
            <q-select
              v-model="formLab.jenisPemeriksaan"
              :options="jenisPemeriksaanOptions"
              label="Jenis Pemeriksaan"
              outlined dense color="primary"
              multiple
              use-chips
            />
            <q-input
              v-model="formLab.catatan"
              label="Catatan"
              outlined dense color="primary"
              type="textarea" rows="2"
            />
          </div>
        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px;">
          <q-space />
          <q-btn flat color="grey-6" label="Batal" v-close-popup style="border-radius: 8px; font-size: 13px;" />
          <q-btn
            color="primary" unelevated label="Simpan"
            style="border-radius: 8px; font-size: 13px;"
            :disable="!formLabValid"
            @click="simpanLab"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Input Hasil -->
    <q-dialog v-model="dialogHasil">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
                Input Hasil Lab
              </div>
              <div style="font-size: 13px; color: #9CA3AF; margin-top: 4px;">
                {{ labDipilih.pasien }} — {{ labDipilih.jenisPemeriksaan }}
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px;">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <q-input
              v-model="formHasil.nilaiHasil"
              label="Nilai Hasil"
              outlined dense color="primary"
            />
            <q-input
              v-model="formHasil.nilaiNormal"
              label="Nilai Normal"
              outlined dense color="primary"
            />
            <q-select
              v-model="formHasil.hasil"
              :options="['Normal', 'Tidak Normal']"
              label="Kesimpulan"
              outlined dense color="primary"
            />
            <q-input
              v-model="formHasil.catatan"
              label="Catatan Tambahan"
              outlined dense color="primary"
              type="textarea" rows="2"
            />
          </div>
        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px;">
          <q-space />
          <q-btn flat color="grey-6" label="Batal" v-close-popup style="border-radius: 8px; font-size: 13px;" />
          <q-btn
            color="primary" unelevated label="Simpan Hasil"
            style="border-radius: 8px; font-size: 13px;"
            :disable="!formHasilValid"
            @click="simpanHasil"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Lihat Hasil -->
    <q-dialog v-model="dialogLihatHasil">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
              Detail Hasil Lab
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
              <span class="detail-label">Nama</span>
              <span class="detail-value">{{ hasilDipilih.pasien }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">No. RM</span>
              <span class="detail-value">{{ hasilDipilih.noRM }}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">Pemeriksaan</span>
              <span class="detail-value">{{ hasilDipilih.jenisPemeriksaan }}</span>
            </div>
          </div>

          <!-- Hasil -->
          <div style="background: #F9FAFB; border-radius: 12px; padding: 16px; border: 1px solid #E5E7EB;">
            <div style="font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
              Hasil Pemeriksaan
            </div>
            <div class="detail-row">
              <span class="detail-label">Nilai Hasil</span>
              <span class="detail-value">{{ hasilDipilih.nilaiHasil }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Nilai Normal</span>
              <span class="detail-value">{{ hasilDipilih.nilaiNormal }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Kesimpulan</span>
              <div
                :style="{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '100px',
                  fontSize: '12px',
                  fontWeight: '500',
                  background: hasilDipilih.hasil === 'Normal' ? '#F0FDF4' : '#FEF2F2',
                  color: hasilDipilih.hasil === 'Normal' ? '#16A34A' : '#E74C3C'
                }"
              >
                {{ hasilDipilih.hasil }}
              </div>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">Catatan</span>
              <span class="detail-value">{{ hasilDipilih.catatan }}</span>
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
const activeTab = ref('permintaan')
const dialogTambah = ref(false)
const dialogHasil = ref(false)
const dialogLihatHasil = ref(false)
const labDipilih = ref({})
const hasilDipilih = ref({})

const dokterOptions = ['dr. Dwi Santoso', 'drg. Rina Putri', 'dr. Andi Hermawan', 'dr. Sari Dewi']
const jenisPemeriksaanOptions = [
  'Darah Lengkap', 'Urine Lengkap', 'Gula Darah', 'Kolesterol',
  'Asam Urat', 'SGOT/SGPT', 'Kreatinin', 'HbA1c'
]

const formLab = ref({
  noRM: '', pasien: '', dokter: '', jenisPemeriksaan: [], catatan: ''
})

const formHasil = ref({
  nilaiHasil: '', nilaiNormal: '', hasil: '', catatan: ''
})

const formLabValid = computed(() => {
  return formLab.value.noRM !== '' &&
    formLab.value.pasien !== '' &&
    formLab.value.jenisPemeriksaan.length > 0
})

const formHasilValid = computed(() => {
  return formHasil.value.nilaiHasil !== '' && formHasil.value.hasil !== ''
})

const stats = [
  { label: 'Total Permintaan', value: '18', icon: 'biotech', iconBg: '#EFF6FF', iconColor: '#1B4F8A' },
  { label: 'Menunggu', value: '5', icon: 'hourglass_empty', iconBg: '#FFFBEB', iconColor: '#D97706' },
  { label: 'Diproses', value: '8', icon: 'science', iconBg: '#F0FDF4', iconColor: '#16A34A' },
  { label: 'Selesai', value: '5', icon: 'check_circle', iconBg: '#F0FDFA', iconColor: '#2D9596' },
]

const columnsPermintaan = [
  { name: 'waktu', label: 'Waktu', field: 'waktu', align: 'left', sortable: true },
  { name: 'pasien', label: 'Pasien', field: 'pasien', align: 'left' },
  { name: 'dokter', label: 'Dokter', field: 'dokter', align: 'left' },
  { name: 'jenisPemeriksaan', label: 'Pemeriksaan', field: 'jenisPemeriksaan', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const columnsHasil = [
  { name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left', sortable: true },
  { name: 'pasien', label: 'Pasien', field: 'pasien', align: 'left' },
  { name: 'jenisPemeriksaan', label: 'Pemeriksaan', field: 'jenisPemeriksaan', align: 'left' },
  { name: 'nilaiHasil', label: 'Nilai', field: 'nilaiHasil', align: 'left' },
  { name: 'hasil', label: 'Hasil', field: 'hasil', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const permintaanLab = ref([
  { id: 1, waktu: '08:30', pasien: 'Budi Santoso', noRM: 'RM-001', dokter: 'dr. Dwi Santoso', jenisPemeriksaan: 'Darah Lengkap', status: 'Selesai' },
  { id: 2, waktu: '09:00', pasien: 'Siti Rahayu', noRM: 'RM-002', dokter: 'dr. Dwi Santoso', jenisPemeriksaan: 'Gula Darah', status: 'Diproses' },
  { id: 3, waktu: '09:30', pasien: 'Ahmad Fauzi', noRM: 'RM-003', dokter: 'dr. Andi Hermawan', jenisPemeriksaan: 'Urine Lengkap', status: 'Menunggu' },
  { id: 4, waktu: '10:00', pasien: 'Dewi Lestari', noRM: 'RM-004', dokter: 'dr. Sari Dewi', jenisPemeriksaan: 'Kolesterol', status: 'Menunggu' },
])

const hasilLab = ref([
  { id: 1, tanggal: '2025-04-01', pasien: 'Budi Santoso', noRM: 'RM-001', jenisPemeriksaan: 'Darah Lengkap', nilaiHasil: 'Hb: 13.5 g/dL', nilaiNormal: '13-17 g/dL', hasil: 'Normal', catatan: 'Hasil dalam batas normal' },
  { id: 2, tanggal: '2025-04-01', pasien: 'Roni Hidayat', noRM: 'RM-005', jenisPemeriksaan: 'Gula Darah', nilaiHasil: '210 mg/dL', nilaiNormal: '70-100 mg/dL', hasil: 'Tidak Normal', catatan: 'Perlu konsultasi dokter' },
])

function prosesLab(row) {
  row.status = 'Diproses'
  $q.notify({ type: 'info', message: `Pemeriksaan ${row.pasien} sedang diproses!`, position: 'top' })
}

function inputHasil(row) {
  labDipilih.value = row
  formHasil.value = { nilaiHasil: '', nilaiNormal: '', hasil: '', catatan: '' }
  dialogHasil.value = true
}

function lihatHasil(row) {
  hasilDipilih.value = row
  dialogLihatHasil.value = true
}

function simpanHasil() {
  labDipilih.value.status = 'Selesai'
  hasilLab.value.push({
    id: hasilLab.value.length + 1,
    tanggal: new Date().toISOString().split('T')[0],
    pasien: labDipilih.value.pasien,
    noRM: labDipilih.value.noRM,
    jenisPemeriksaan: labDipilih.value.jenisPemeriksaan,
    nilaiHasil: formHasil.value.nilaiHasil,
    nilaiNormal: formHasil.value.nilaiNormal,
    hasil: formHasil.value.hasil,
    catatan: formHasil.value.catatan
  })
  $q.notify({ type: 'positive', message: 'Hasil lab berhasil disimpan!', position: 'top' })
  dialogHasil.value = false
  activeTab.value = 'hasil'
}

function simpanLab() {
  permintaanLab.value.push({
    id: permintaanLab.value.length + 1,
    waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    pasien: formLab.value.pasien,
    noRM: formLab.value.noRM,
    dokter: formLab.value.dokter,
    jenisPemeriksaan: formLab.value.jenisPemeriksaan.join(', '),
    status: 'Menunggu'
  })
  $q.notify({ type: 'positive', message: 'Permintaan lab berhasil ditambahkan!', position: 'top' })
  dialogTambah.value = false
  formLab.value = { noRM: '', pasien: '', dokter: '', jenisPemeriksaan: [], catatan: '' }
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
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #1A1A2E;
  margin-bottom: 4px;
}

.page-subtitle { font-size: 14px; color: #6B7280; }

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