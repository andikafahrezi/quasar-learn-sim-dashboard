<template>
  <q-page style="padding: 32px;">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Data Pasien</div>
        <div class="page-subtitle">Kelola data seluruh pasien rumah sakit</div>
      </div>
      <q-btn
        color="primary"
        unelevated
        style="border-radius: 8px; font-size: 13px;"
        @click="dialogTambah = true"
      >
        <AppIcon name="person_add" size="18px" color="white" style="margin-right: 6px;" />
        Tambah Pasien
      </q-btn>
    </div>

    <!-- Filter & Search -->
    <div class="filter-bar">
      <q-input
        v-model="search"
        placeholder="Cari nama, NIK, atau No. RM..."
        outlined
        dense
        color="primary"
        class="ios-input"
        style="width: 320px;"
      >
        <template #prepend>
          <AppIcon name="search" size="18px" color="#9CA3AF" />
        </template>
      </q-input>

      <q-select
        v-model="filterStatus"
        :options="statusOptions"
        outlined
        dense
        color="primary"
        class="ios-input"
        style="width: 160px;"
        label="Status"
      />

      <q-select
        v-model="filterJaminan"
        :options="jaminanOptions"
        outlined
        dense
        color="primary"
        class="ios-input"
        style="width: 160px;"
        label="Jaminan"
      />
    </div>

    <!-- Table -->
    <div class="content-card">
      <q-table
        :rows="filteredPasien"
        :columns="columns"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25, 50]"
        style="font-size: 13px;"
      >

        <!-- Nama dengan avatar -->
        <template #body-cell-nama="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="pasien-avatar">
                {{ props.row.nama.charAt(0) }}
              </div>
              <div>
                <div style="font-weight: 500; color: #1A1A2E;">{{ props.row.nama }}</div>
                <div style="font-size: 12px; color: #9CA3AF;">{{ props.row.nik }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <!-- Jaminan -->
        <template #body-cell-jaminan="props">
          <q-td :props="props">
            <div
              :style="{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: '500',
                background: props.row.jaminan === 'BPJS' ? '#EFF6FF' : '#F0FDF4',
                color: props.row.jaminan === 'BPJS' ? '#1B4F8A' : '#16A34A'
              }"
            >
              {{ props.row.jaminan }}
            </div>
          </q-td>
        </template>

        <!-- Status -->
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
                background: props.row.status === 'Aktif' ? '#F0FDF4' : '#F9FAFB',
                color: props.row.status === 'Aktif' ? '#16A34A' : '#9CA3AF'
              }"
            >
              {{ props.row.status }}
            </div>
          </q-td>
        </template>

        <!-- Aksi -->
        <template #body-cell-aksi="props">
          <q-td :props="props">
            <div style="display: flex; gap: 4px;">
              <q-btn flat round dense @click="lihatDetail(props.row)">
                <AppIcon name="visibility" size="18px" color="#6B7280" />
              </q-btn>
              <q-btn flat round dense @click="editPasien(props.row)">
                <AppIcon name="edit" size="18px" color="#6B7280" />
              </q-btn>
            </div>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- Dialog Detail Pasien -->
    <q-dialog v-model="dialogDetail">
      <q-card style="min-width: 480px; border-radius: 16px;">

        <q-card-section style="padding: 28px 28px 20px;">
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div class="pasien-avatar-lg">
              {{ pasienDipilih.nama?.charAt(0) }}
            </div>
            <div>
              <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 20px; font-weight: 700; color: #1A1A2E;">
                {{ pasienDipilih.nama }}
              </div>
              <div style="font-size: 13px; color: #9CA3AF;">
                No. RM: {{ pasienDipilih.noRM }}
              </div>
            </div>
          </div>

          <q-separator style="margin-bottom: 20px;" />

          <div
            v-for="item in detailItems"
            :key="item.label"
            style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #F3F4F6;"
          >
            <div style="font-size: 12px; color: #6B7280; font-weight: 500;">{{ item.label }}</div>
            <div style="font-size: 13px; color: #1A1A2E; font-weight: 500;">{{ item.nilai }}</div>
          </div>
        </q-card-section>

        <q-card-actions style="padding: 16px 28px 24px;">
          <q-btn
            color="primary"
            unelevated
            label="Daftar Kunjungan"
            style="border-radius: 8px; font-size: 13px;"
          />
          <q-space />
          <q-btn
            flat
            color="grey-6"
            label="Tutup"
            v-close-popup
            style="border-radius: 8px; font-size: 13px;"
          />
        </q-card-actions>

      </q-card>
    </q-dialog>

    <!-- Dialog Tambah Pasien -->
    <q-dialog v-model="dialogTambah">
      <q-card style="min-width: 520px; border-radius: 16px;">

        <q-card-section style="padding: 28px 28px 20px;">
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E; margin-bottom: 20px;">
            Tambah Pasien Baru
          </div>

          <q-form ref="formRef" @submit="simpanPasien">
            <div style="display: flex; flex-direction: column; gap: 16px;">

              <div style="display: flex; gap: 16px;">
                <q-input
                  v-model="formPasien.nama"
                  label="Nama Lengkap"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                  :rules="[val => !!val || 'Wajib diisi']"
                />
                <q-input
                  v-model="formPasien.nik"
                  label="NIK"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                  :rules="[val => !!val || 'Wajib diisi']"
                />
              </div>

              <div style="display: flex; gap: 16px;">
                <q-select
                  v-model="formPasien.jenisKelamin"
                  :options="['Laki-laki', 'Perempuan']"
                  label="Jenis Kelamin"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                />
                <q-input
                  v-model="formPasien.tanggalLahir"
                  label="Tanggal Lahir"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                  type="date"
                />
              </div>

              <q-input
                v-model="formPasien.alamat"
                label="Alamat"
                outlined
                dense
                color="primary"
                type="textarea"
                rows="2"
              />

              <div style="display: flex; gap: 16px;">
                <q-input
                  v-model="formPasien.noTelp"
                  label="No. Telepon"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                />
                <q-select
                  v-model="formPasien.jaminan"
                  :options="['BPJS', 'Umum']"
                  label="Jaminan"
                  outlined
                  dense
                  color="primary"
                  style="flex: 1;"
                />
              </div>

            </div>
          </q-form>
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
            label="Simpan Pasien"
            style="border-radius: 8px; font-size: 13px;"
            @click="simpanPasien"
          />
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
const formRef = ref(null)

const search = ref('')
const filterStatus = ref('Semua')
const filterJaminan = ref('Semua')
const dialogDetail = ref(false)
const dialogTambah = ref(false)
const pasienDipilih = ref({})

const statusOptions = ['Semua', 'Aktif', 'Tidak Aktif']
const jaminanOptions = ['Semua', 'BPJS', 'Umum']

const formPasien = ref({
  nama: '',
  nik: '',
  jenisKelamin: '',
  tanggalLahir: '',
  alamat: '',
  noTelp: '',
  jaminan: ''
})

const columns = [
  { name: 'noRM', label: 'No. RM', field: 'noRM', align: 'left', sortable: true },
  { name: 'nama', label: 'Nama Pasien', field: 'nama', align: 'left', sortable: true },
  { name: 'jenisKelamin', label: 'J/K', field: 'jenisKelamin', align: 'left' },
  { name: 'tanggalLahir', label: 'Tgl. Lahir', field: 'tanggalLahir', align: 'left' },
  { name: 'noTelp', label: 'No. Telepon', field: 'noTelp', align: 'left' },
  { name: 'jaminan', label: 'Jaminan', field: 'jaminan', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const pasien = ref([
  { noRM: 'RM-001', nama: 'Budi Santoso', nik: '3271234567890001', jenisKelamin: 'Laki-laki', tanggalLahir: '1990-05-12', noTelp: '081234567890', jaminan: 'BPJS', status: 'Aktif', alamat: 'Jl. Merdeka No. 1, Jakarta' },
  { noRM: 'RM-002', nama: 'Siti Rahayu', nik: '3271234567890002', jenisKelamin: 'Perempuan', tanggalLahir: '1985-08-23', noTelp: '082345678901', jaminan: 'Umum', status: 'Aktif', alamat: 'Jl. Sudirman No. 5, Jakarta' },
  { noRM: 'RM-003', nama: 'Ahmad Fauzi', nik: '3271234567890003', jenisKelamin: 'Laki-laki', tanggalLahir: '2000-01-15', noTelp: '083456789012', jaminan: 'BPJS', status: 'Aktif', alamat: 'Jl. Gatot Subroto No. 10, Jakarta' },
  { noRM: 'RM-004', nama: 'Dewi Lestari', nik: '3271234567890004', jenisKelamin: 'Perempuan', tanggalLahir: '1995-11-30', noTelp: '084567890123', jaminan: 'Umum', status: 'Tidak Aktif', alamat: 'Jl. Thamrin No. 8, Jakarta' },
  { noRM: 'RM-005', nama: 'Roni Hidayat', nik: '3271234567890005', jenisKelamin: 'Laki-laki', tanggalLahir: '1988-03-17', noTelp: '085678901234', jaminan: 'BPJS', status: 'Aktif', alamat: 'Jl. Kuningan No. 3, Jakarta' },
])

const filteredPasien = computed(() => {
  return pasien.value.filter(p => {
    const matchSearch = search.value === '' ||
      p.nama.toLowerCase().includes(search.value.toLowerCase()) ||
      p.nik.includes(search.value) ||
      p.noRM.includes(search.value)

    const matchStatus = !filterStatus.value ||
      filterStatus.value === 'Semua' ||
      p.status === filterStatus.value

    const matchJaminan = !filterJaminan.value ||
      filterJaminan.value === 'Semua' ||
      p.jaminan === filterJaminan.value

    return matchSearch && matchStatus && matchJaminan
  })
})

const detailItems = computed(() => [
  { label: 'No. RM', nilai: pasienDipilih.value.noRM },
  { label: 'NIK', nilai: pasienDipilih.value.nik },
  { label: 'Jenis Kelamin', nilai: pasienDipilih.value.jenisKelamin },
  { label: 'Tanggal Lahir', nilai: pasienDipilih.value.tanggalLahir },
  { label: 'No. Telepon', nilai: pasienDipilih.value.noTelp },
  { label: 'Alamat', nilai: pasienDipilih.value.alamat },
  { label: 'Jaminan', nilai: pasienDipilih.value.jaminan },
  { label: 'Status', nilai: pasienDipilih.value.status },
])

function lihatDetail(row) {
  pasienDipilih.value = row
  dialogDetail.value = true
}

function editPasien(row) {
  pasienDipilih.value = row
  formPasien.value = { ...row }
  dialogTambah.value = true
}

function simpanPasien() {
  $q.notify({
    type: 'positive',
    message: 'Data pasien berhasil disimpan!',
    position: 'top'
  })
  dialogTambah.value = false
  formPasien.value = {
    nama: '', nik: '', jenisKelamin: '',
    tanggalLahir: '', alamat: '', noTelp: '', jaminan: ''
  }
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

.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  align-items: center;
}

/* iOS Style - Border Radius Besar */
.ios-input :deep(.q-field__control) {
  border-radius: 10px !important;
}

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
  overflow: hidden;
}

.pasien-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1B4F8A, #2D9596);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.pasien-avatar-lg {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1B4F8A, #2D9596);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}
</style>
