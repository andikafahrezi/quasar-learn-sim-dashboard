<template>
  <q-page style="padding: 32px;">

    <!-- page header -->
    <div class="page-header">
      <div>
        <div class="page-title">Antrian</div>
        <div class="page-subtitle">Kelola antrian pasien hari ini</div>
      </div>
      <div style="display: flex; gap: 10px;">
        <q-btn
          outline
          color="primary"
          style="border-radius: 8px; font-size: 13px;"
        >
          <AppIcon name="print" size="18px" color="#1B4F8A" style="margin-right: 6px;" />
            Cetak Antrian
        </q-btn>
        <q-btn
          color="primary"
          unelevated
          style="border-radius: 8px; font-size: 13px;"
          @click="dialogTambah = true"
        >
          <AppIcon name="add" size="18px" color="white" style="margin-right: 6px;" />
          Tambah Antrian
        </q-btn>
      </div>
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

    <!-- filter poli -->
    <div style="display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;">
      <q-btn
        v-for="poli in poliList"
        :key="poli"
        :outline="filterPoli !== poli"
        :color="filterPoli === poli ? 'primary' : 'grey-5'"
        :unelevated="filterPoli === poli"
        dense
        :label="poli"
        style="border-radius: 100px; font-size: 12px; padding: 6px 16px;"
        @click="filterPoli = poli"
      />
    </div>

    <!-- antrian table -->
    <div class="content-card">
      <q-table
        :rows="filteredAntrian"
        :columns="columns"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25, 50]"
        style="font-size: 13px;"
      >
        <!-- no antrian -->
        <template #body-cell-noAntrian="props">
          <q-td :props="props">
            <div class="no-antrian" :style="{ background: getPoliColor(props.row.poli).bg, color: getPoliColor(props.row.poli).text }">
              {{ props.row.noAntrian }}
            </div>
          </q-td>
        </template>

        <!-- nama pasien -->
        <template #body-cell-nama="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="pasien-avatar">{{ props.row.nama.charAt(0) }}</div>
              <div>
                <div style="font-weight: 500; color: #1A1A2E;">{{ props.row.nama }}</div>
                <div style="font-size: 12px; color: #9CA3AF;">{{ props.row.noRM }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <!-- status -->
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
                background: getStatusStyle(props.row.status).bg,
                color: getStatusStyle(props.row.status).text
              }"
            >
              {{ props.row.status }}
            </div>
          </q-td>
        </template>

        <!-- aksi -->
        <template #body-cell-aksi="props">
          <q-td :props="props">
            <div style="display: flex; gap: 4px;">
              <q-btn
                v-if="props.row.status === 'Menunggu'"
                flat round dense
                @click="panggilPasien(props.row)"
              >
                <AppIcon name="campaign" size="18px" color="#1B4F8A" />
              </q-btn>
              <q-btn
                v-if="props.row.status === 'Dipanggil'"
                flat round dense
                @click="mulaiPeriksa(props.row)"
              >
                <AppIcon name="play_circle" size="18px" color="#16A34A"/>
              </q-btn>
              <q-btn
                v-if="props.row.status === 'Sedang Diperiksa'"
                flat round dense
                @click="selesaikanAntrian(props.row)"
              >
                <AppIcon name="check_circle" size="18px" color="#2D9596"/>
              </q-btn>
              <q-btn
                flat round dense
                @click="batalAntrian(props.row)"
              >
                <AppIcon name="cancel" size="18px" color="#E74C3C"/>
              </q-btn>
            </div>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- dialog tambah antrian -->
    <q-dialog v-model="dialogTambah">
      <q-card style="min-width: 480px; border-radius: 16px;">
        <q-card-section style="padding: 28px 28px 20px;">
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E; margin-bottom: 20px;">
            Tambah Antrian Baru
          </div>

          <div style="display: flex; flex-direction: column; gap: 16px;">
            <q-input
              v-model="formAntrian.noRM"
              label="No. Rekam Medis / Nama Pasien"
              outlined dense
              color="primary"
            />

            <q-select
              v-model="formAntrian.poli"
              :options="poliList.filter(p => p !== 'semua')"
              label="Poli Tujuan"
              outlined dense
              color="primary"
            />

            <q-select
              v-model="formAntrian.dokter"
              :options="dokterList"
              label="Dokter"
              outlined dense
              color="primary"
            />

            <q-select
              v-model="formAntrian.jaminan"
              :options="['BPJS', 'Umum']"
              label="Jaminan"
              outlined dense
              color="primary"
            />
          </div>
        </q-card-section>

        <q-card-actions style="padding: 16px 28px 24px;">
          <q-space />
          <q-btn
            flat
            color="grey-6"
            label="Batal"
            v-close-popup
            style="border-radius: 8px; font-size: 13px;"
          />

          <q-btn
            color="primary"
            unelevated
            label="Tambah Antrian"
            style="border-radius: 8px; font-size: 13px;"
            @click="simpanAntrian"
            :disable="!formAntrianValid"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<script setup>
import {ref, computed} from 'vue'
import { useQuasar } from 'quasar'
import AppIcon from 'src/components/AppIcon.vue'

const $q = useQuasar()

const filterPoli = ref('Semua')
const dialogTambah = ref(false)

const formAntrianValid = computed(() => {
  return (
    formAntrian.value.noRM !== '' &&
    formAntrian.value.poli !== '' &&
    formAntrian.value.dokter !== '' &&
    formAntrian.value.jaminan !== ''
  )
})

const formAntrian = ref({
  noRM: '',
  poli: '',
  dokter: '',
  jaminan: ''
})

const poliList = ['Semua', 'Poli Umum', 'Poli Gigi', 'Poli Anak', 'Poli Kandungan']
const dokterList = ['dr. Dwi Santoso', 'drg. Rina Putri', 'dr. Andi Hermawan', 'dr. Sari Dewi']

const stats = [
  { label: 'Total Antrian', value: '24', icon: 'groups', iconBg: '#EFF6FF', iconColor: '#1B4F8A' },
  { label: 'Menunggu', value: '12', icon: 'hourglass_empty', iconBg: '#FFFBEB', iconColor: '#D97706' },
  { label: 'Sedang Diperiksa', value: '8', icon: 'medical_services', iconBg: '#F0FDF4', iconColor: '#16A34A' },
  { label: 'Selesai', value: '4', icon: 'check_circle', iconBg: '#F0FDFA', iconColor: '#2D9596' },
]

const columns = [
  { name: 'noAntrian', label: 'No.', field: 'noAntrian', align: 'left', style: 'width: 80px' },
  { name: 'nama', label: 'Nama Pasien', field: 'nama', align: 'left' },
  { name: 'poli', label: 'Poli', field: 'poli', align: 'left' },
  { name: 'dokter', label: 'Dokter', field: 'dokter', align: 'left' },
  { name: 'jaminan', label: 'Jaminan', field: 'jaminan', align: 'left' },
  { name: 'waktuDaftar', label: 'Waktu Daftar', field: 'waktuDaftar', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const antrian = ref ([
  { id: 1, noAntrian: 'A-001', noRM: 'RM-001', nama: 'Budi Santoso', poli: 'Poli Umum', dokter: 'dr. Dwi Santoso', jaminan: 'BPJS', waktuDaftar: '07:45', status: 'Sedang Diperiksa' },
  { id: 2, noAntrian: 'A-002', noRM: 'RM-002', nama: 'Siti Rahayu', poli: 'Poli Gigi', dokter: 'drg. Rina Putri', jaminan: 'Umum', waktuDaftar: '08:00', status: 'Dipanggil' },
  { id: 3, noAntrian: 'A-003', noRM: 'RM-003', nama: 'Ahmad Fauzi', poli: 'Poli Anak', dokter: 'dr. Andi Hermawan', jaminan: 'BPJS', waktuDaftar: '08:15', status: 'Menunggu' },
  { id: 4, noAntrian: 'A-004', noRM: 'RM-004', nama: 'Dewi Lestari', poli: 'Poli Umum', dokter: 'dr. Dwi Santoso', jaminan: 'Umum', waktuDaftar: '08:30', status: 'Menunggu' },
  { id: 5, noAntrian: 'B-001', noRM: 'RM-005', nama: 'Roni Hidayat', poli: 'Poli Gigi', dokter: 'drg. Rina Putri', jaminan: 'BPJS', waktuDaftar: '08:45', status: 'Selesai' },
  { id: 6, noAntrian: 'C-001', noRM: 'RM-002', nama: 'Sari Dewi', poli: 'Poli Kandungan', dokter: 'dr. Sari Dewi', jaminan: 'BPJS', waktuDaftar: '09:00', status: 'Menunggu' },
])

const filteredAntrian = computed(() => {
  if (filterPoli.value === 'Semua') return antrian.value
  return antrian.value.filter(a => a.poli === filterPoli.value)
})

function getPoliColor(poli) {
  const colors = {
    'Poli Umum': { bg: '#EFF6FF', text: '#1B4F8A' },
    'Poli Gigi': { bg: '#FFF7ED', text: '#C2410C' },
    'Poli Anak': { bg: '#F0FDF4', text: '#16A34A' },
    'Poli Kandungan': { bg: '#FDF4FF', text: '#9333EA' },
  }
  return colors[poli] || {bg: '#F3F4F6', text: '#6B7280'}
}

function getStatusStyle(status) {
  const style = {
    'Menunggu': { bg: '#FFFBEB', text: '#D97706' },
    'Dipanggil': { bg: '#EFF6FF', text: '#1B4F8A' },
    'Sedang Diperiksa': { bg: '#F0FDF4', text: '#16A34A' },
    'Selesai': { bg: '#F0FDFA', text: '#2D9596' },
    'Batal': { bg: '#FEF2F2', text: '#E74C3C' },
  }
  return style[status] || {bg: '#F3F4F6', text: '#6B7280'}
}

function panggilPasien(row) {
  row.status = 'Dipanggil'
  $q.notify({ type: 'info', message: `Pasien ${row.nama} dipanggil!`, position: 'top' })
}

function mulaiPeriksa(row) {
  row.status = 'Sedang Diperiksa'
  $q.notify({ type: 'positive', message: `Pemeriksaan ${row.nama} dimulai!`, position: 'top' })
}

function selesaikanAntrian(row) {
  row.status = 'Selesai'
  $q.notify({ type: 'positive', message: `Antrian ${row.noAntrian} selesai!`, position: 'top' })
}

function batalAntrian(row) {
  row.status = 'Batal'
  $q.notify({ type: 'negative', message: `Antrian ${row.noAntrian} dibatalkan!`, position: 'top' })
}

function simpanAntrian() {
  $q.notify({ type: 'positive', message: 'Antrian berhasil ditambahkan!', position: 'top' })
  dialogTambah.value = false
  formAntrian.value = { noRM: '', poli: '', dokter: '', jaminan: '' }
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

.stat-label {
  font-size: 12px;
  color: #6B7280;
}

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
  overflow: hidden;
}

.no-antrian {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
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
</style>
