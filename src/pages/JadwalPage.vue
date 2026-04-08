<template>
  <q-page style="padding: 32px">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Jadwal Dokter</div>
        <div class="page-subtitle">Kelola jadwal praktik dokter</div>
      </div>
      <q-btn
        color="primary"
        unelevated
        style="border-radius: 8px; font-size: 13px"
        @click="dialogTambah = true"
      >
        <AppIcon name="add" size="18px" color="white" style="margin-right: 6px" />
        Tambah Jadwal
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

    <!-- Filter Hari -->
    <div style="display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap">
      <q-btn
        v-for="hari in hariList"
        :key="hari"
        :outline="filterHari !== hari"
        :color="filterHari === hari ? 'primary' : 'grey-5'"
        :unelevated="filterHari === hari"
        dense
        :label="hari"
        style="border-radius: 100px; font-size: 12px; padding: 6px 16px"
        @click="filterHari = hari"
      />
    </div>

    <!-- Filter Spesialisasi -->
    <div style="display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap">
      <q-btn
        v-for="spesialis in spesialisasiList"
        :key="spesialis"
        :outline="filterSpesialisasi !== spesialis"
        :color="filterSpesialisasi === spesialis ? 'primary' : 'grey-5'"
        :unelevated="filterSpesialisasi === spesialis"
        dense
        :label="spesialis"
        style="border-radius: 100px; font-size: 12px; padding: 6px 16px"
        @click="filterSpesialisasi = spesialis"
      />
    </div>

    <!-- Jadwal Grid -->
    <div class="jadwal-grid">
      <div v-for="jadwal in filteredJadwal" :key="jadwal.id" class="jadwal-card">
        <!-- header -->
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px">
          <div class="dokter-avatar">{{ jadwal.inisial }}</div>
          <div style="flex: 1">
            <div
              style="
                font-family: 'Plus Jakarta Sans', sans-serif;
                font-size: 14px;
                font-weight: 600;
                color: #1a1a2e;
              "
            >
              {{ jadwal.nama }}
            </div>
            <div style="font-size: 12px; color: #9ca3af">{{ jadwal.spesialis }}</div>
          </div>
          <div
            :style="{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: jadwal.hadir ? '#16A34A' : '#9CA3AF',
            }"
          />
        </div>

        <!-- Info Jadwal  -->
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div
            style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #6b7280"
          >
            <AppIcon name="schedule" size="16px" color="#9CA3AF" />
            {{ jadwal.jamMulai }} - {{ jadwal.jamSelesai }}
          </div>
          <div
            style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #6b7280"
          >
            <AppIcon name="location_on" size="16px" color="#9CA3AF" />
            {{ jadwal.ruangan }}
          </div>
          <div
            style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #6b7280"
          >
            <AppIcon name="people" size="16px" color="#9CA3AF" />
            {{ jadwal.kuota }} kuota pasien
          </div>
        </div>

        <q-separator style="margin: 16px 0" />

        <!-- Footer -->
        <div style="display: flex; justify-content: space-between; align-items: center">
          <div
            :style="{
              fontSize: '12px',
              fontWeight: '500',
              color: jadwal.hadir ? '#16A34A' : '#9CA3AF',
            }"
          >
            {{ jadwal.hadir ? '● Hadir' : '○ Belum Hadir' }}
          </div>
          <div style="display: flex; gap: 4px">
            <q-btn flat round dense @click="editJadwal(jadwal)">
              <AppIcon name="edit" size="16px" color="#6B7280" />
            </q-btn>
            <q-btn flat round dense @click="toggleHadir(jadwal)">
              <AppIcon
                :name="jadwal.hadir ? 'toggle_on' : 'toggle_off'"
                size="24px"
                :color="jadwal.hadir ? '#16A34A' : '#9CA3AF'"
              />
            </q-btn>
            <q-btn flat round dense @click="hapusJadwal(jadwal)">
              <AppIcon name="delete" size="16px" color="#E74C3C" />
            </q-btn>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="filteredJadwal.length === 0"
      style="text-align: center; padding: 48px; color: #9ca3af"
    >
      <AppIcon name="calendar_month" size="48px" color="#D1D5DB" />
      <div style="margin-top: 12px; font-size: 14px">Tidak ada jadwal untuk hari ini</div>
    </div>

    <!-- Dialog Tambah/Edit Jadwal -->
    <q-dialog v-model="dialogTambah">
      <q-card style="min-width: 480px; border-radius: 16px">
        <q-card-section style="padding: 28px 28px 0">
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div
              style="
                font-family: 'Plus Jakarta Sans', sans-serif;
                font-size: 18px;
                font-weight: 700;
                color: #1a1a2e;
              "
            >
              {{ isEdit ? 'Edit Jadwal' : 'Tambah Jadwal' }}
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px">
          <div style="display: flex; flex-direction: column; gap: 12px">
            <q-select
              v-model="formJadwal.dokter"
              :options="dokterOptions"
              label="Dokter"
              outlined
              dense
              color="primary"
            />
            <q-select
              v-model="formJadwal.hari"
              :options="hariList.filter((h) => h !== 'semua')"
              label="Hari"
              outlined
              dense
              color="primary"
            />
            <div style="display: flex; gap: 12px">
              <q-input
                v-model="formJadwal.jamMulai"
                label="Jam Mulai"
                type="time"
                outlined
                dense
                color="primary"
                style="flex: 1"
              />
              <q-input
                v-model="formJadwal.jamSelesai"
                label="Jam Selesai"
                type="time"
                outlined
                dense
                color="primary"
                style="flex: 1"
              />
            </div>
            <q-input
              v-model="formJadwal.ruangan"
              label="Ruangan/Poli"
              outlined
              dense
              color="primary"
            />
            <q-input
              v-model="formJadwal.kuota"
              label="Kuota Pasien"
              type="number"
              outlined
              dense
              color="primary"
            />
          </div>
        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px">
          <q-space />
          <q-btn
            flat
            color="grey-6"
            label="Batal"
            v-close-popup
            style="border-radius: 8px; font-size: 13px"
          />
          <q-btn
            color="primary"
            unelevated
            :label="isEdit ? 'Simpan Perubahan' : 'Tambah Jadwal'"
            style="border-radius: 8px; font-size: 13px"
            :disable="!formJadwalValid"
            @click="simpanJadwal"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import AppIcon from 'src/components/AppIcon.vue'

const $q = useQuasar()
const filterHari = ref('semua')
const filterSpesialisasi = ref('semua')
const dialogTambah = ref(false)
const isEdit = ref(false)
const jadwalDipilih = ref(null)

const hariList = ['semua', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const dokterOptions = [
  {
    label: 'dr. Dwi Santoso — Dokter Umum',
    value: 'dr. Dwi Santoso',
    spesialis: 'Dokter Umum',
    inisial: 'DS',
  },
  {
    label: 'drg. Rina Putri — Dokter Gigi',
    value: 'drg. Rina Putri',
    spesialis: 'Dokter Gigi',
    inisial: 'RP',
  },
  {
    label: 'dr. Andi Hermawan — Dokter Anak',
    value: 'dr. Andi Hermawan',
    spesialis: 'Dokter Anak',
    inisial: 'AH',
  },
  {
    label: 'dr. Sari Dewi — Kandungan',
    value: 'dr. Sari Dewi',
    spesialis: 'Kandungan',
    inisial: 'SD',
  },
]

const formJadwal = ref({
  dokter: '',
  hari: '',
  jamMulai: '',
  jamSelesai: '',
  ruangan: '',
  kuota: '',
})

const formJadwalValid = computed(() => {
  return (
    formJadwal.value.dokter !== '' &&
    formJadwal.value.hari !== '' &&
    formJadwal.value.jamMulai !== '' &&
    formJadwal.value.jamSelesai !== ''
  )
})

const stats = [
  {
    label: 'Total Dokter',
    value: '4',
    icon: 'medical_services',
    iconBg: '#EFF6FF',
    iconColor: '#1B4F8A',
  },
  {
    label: 'Jadwal Hari Ini',
    value: '6',
    icon: 'calendar_today',
    iconBg: '#F0FDF4',
    iconColor: '#16A34A',
  },
  {
    label: 'Dokter Hadir',
    value: '3',
    icon: 'check_circle',
    iconBg: '#F0FDFA',
    iconColor: '#2D9596',
  },
  {
    label: 'Dokter Tidak Hadir',
    value: '1',
    icon: 'cancel',
    iconBg: '#FEF2F2',
    iconColor: '#E74C3C',
  },
]

const jadwal = ref([
  {
    id: 1,
    nama: 'dr. Dwi Santoso',
    inisial: 'DS',
    spesialis: 'Dokter Umum',
    hari: 'Senin',
    jamMulai: '08:00',
    jamSelesai: '14:00',
    ruangan: 'Poli Umum Lt. 1',
    kuota: 20,
    hadir: true,
  },
  {
    id: 2,
    nama: 'dr. Dwi Santoso',
    inisial: 'DS',
    spesialis: 'Dokter Umum',
    hari: 'Rabu',
    jamMulai: '08:00',
    jamSelesai: '14:00',
    ruangan: 'Poli Umum Lt. 1',
    kuota: 20,
    hadir: false,
  },
  {
    id: 3,
    nama: 'drg. Rina Putri',
    inisial: 'RP',
    spesialis: 'Dokter Gigi',
    hari: 'Senin',
    jamMulai: '09:00',
    jamSelesai: '15:00',
    ruangan: 'Poli Gigi Lt. 1',
    kuota: 15,
    hadir: true,
  },
  {
    id: 4,
    nama: 'drg. Rina Putri',
    inisial: 'RP',
    spesialis: 'Dokter Gigi',
    hari: 'Kamis',
    jamMulai: '09:00',
    jamSelesai: '15:00',
    ruangan: 'Poli Gigi Lt. 1',
    kuota: 15,
    hadir: false,
  },
  {
    id: 5,
    nama: 'dr. Andi Hermawan',
    inisial: 'AH',
    spesialis: 'Dokter Anak',
    hari: 'Selasa',
    jamMulai: '10:00',
    jamSelesai: '16:00',
    ruangan: 'Poli Anak Lt. 2',
    kuota: 18,
    hadir: true,
  },
  {
    id: 6,
    nama: 'dr. Sari Dewi',
    inisial: 'SD',
    spesialis: 'Kandungan',
    hari: 'Jumat',
    jamMulai: '08:00',
    jamSelesai: '13:00',
    ruangan: 'Poli Kandungan Lt. 2',
    kuota: 12,
    hadir: false,
  },
])

const filteredJadwal = computed(() => {
  return jadwal.value.filter((j) => {
    const matchHari = filterHari.value === 'semua' || j.hari === filterHari.value
    const matchSpesialisasi =
      filterSpesialisasi.value === 'semua' || j.spesialis === filterSpesialisasi.value
    return matchHari && matchSpesialisasi
  })
})

const spesialisasiList = computed(() => {
  const list = ['semua', ...new Set(dokterOptions.map((d) => d.spesialis))]
  return list
})

function toggleHadir(row) {
  row.hadir = !row.hadir
  $q.notify({
    type: row.hadir ? 'positive' : 'warning',
    message: `${row.nama} ${row.hadir ? 'hadir' : 'tidak hadir'}`,
    position: 'top',
  })
}

function editJadwal(row) {
  jadwalDipilih.value = row
  isEdit.value = true
  formJadwal.value = {
    dokter: row.nama,
    hari: row.hari,
    jamMulai: row.jamMulai,
    jamSelesai: row.jamSelesai,
    ruangan: row.ruangan,
    kuota: row.kuota,
  }
  dialogTambah.value = true
}

function hapusJadwal(row) {
  $q.dialog({
    title: 'Hapus Jadwal',
    message: `Yakin hapus jadwal ${row.nama}?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    const index = jadwal.value.findIndex((j) => j.id === row.id)
    if (index !== -1) {
      jadwal.value.splice(index, 1)
      $q.notify({ type: 'positive', message: 'Jadwal berhasil dihapus!', position: 'top' })
    }
  })
}

function simpanJadwal() {
  if (isEdit.value) {
    jadwalDipilih.value.jamMulai = formJadwal.value.jamMulai
    jadwalDipilih.value.jamSelesai = formJadwal.value.jamSelesai
    jadwalDipilih.value.ruangan = formJadwal.value.ruangan
    jadwalDipilih.value.kuota = formJadwal.value.kuota
    $q.notify({ type: 'positive', message: 'Jadwal berhasil diupdate!', position: 'top' })
  } else {
    const dokterDipilih = dokterOptions.find((d) => d.value === formJadwal.value.dokter)
    jadwal.value.push({
      id: jadwal.value.length + 1,
      nama: formJadwal.value.dokter,
      inisial: dokterDipilih?.inisial || 'DR',
      spesialis: dokterDipilih?.spesialis || '',
      hari: formJadwal.value.hari,
      jamMulai: formJadwal.value.jamMulai,
      jamSelesai: formJadwal.value.jamSelesai,
      ruangan: formJadwal.value.ruangan,
      kuota: Number(formJadwal.value.kuota),
      hadir: false,
    })
    $q.notify({ type: 'positive', message: 'Jadwal berhasil ditambahkan!', position: 'top' })
  }
  dialogTambah.value = false
  isEdit.value = false
  formJadwal.value = { dokter: '', hari: '', jamMulai: '', jamSelesai: '', ruangan: '', kuota: '' }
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
  color: #1a1a2e;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #6b7280;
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
  border: 1px solid #e5e7eb;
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
  color: #1a1a2e;
  line-height: 1;
  margin-bottom: 2px;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
}

.jadwal-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.jadwal-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  transition: border-color 0.2s;
}

.jadwal-card:hover {
  border-color: #1b4f8a;
}

.dokter-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1b4f8a, #2d9596);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}
</style>
