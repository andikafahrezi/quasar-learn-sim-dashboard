<template>
  <q-page style="padding: 32px;">

    <!-- page header -->
    <div class="page-header">
      <div>
        <div class="page-title">Rekam Medis</div>
        <div class="page-subtitle">Data rekam medis seluruh pasien</div>
      </div>
      <q-btn
        color="primary"
        unelevated
        style="border-radius: 8px; font-size: 13px;"
        @click="dialogTambah = true"
      >
        <AppIcon name="add" size="18px" color="white" style="margin-right: 6px;" />
        Input Rekam Medis
      </q-btn>
    </div>

    <!-- filter & search -->
    <div class="filter-bar">
      <q-input
        v-model="search"
        placeholder="Cari nama pasien atau No. RM..."
        outlined dense
        color="primary"
        class="ios-input"
        style="width: 320px;"
      >
        <template #prepend>
          <AppIcon name="search" size="18px" color="#9CA3AF"/>
        </template>
      </q-input>
      <q-select
        v-model="filterPoli"
        :options="poliOptions"
        outlined dense
        color="primary"
        class="ios-input"
        style="width: 180px;"
        label="Poli"
      />
    </div>

    <!-- table -->
    <div class="content-card">
      <q-table
        :rows="filteredRekamMedis"
        :columns="columns"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25, 20]"
        style="font-size: 13px;"
      >

        <!-- Nama Pasien -->
        <template #body-cell-nama="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="pasien-avatar">{{ props.row.nama.charAt(0) }}</div>
              <div>
                <div style="font-weight: 500; color: #1A1A2E;">{{ props.row.nama }}</div>
                <div style="font-size: 12px; color: #1A1A2E;">{{ props.row.noRM }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <!-- diagnosis -->
        <template #body-cell-diagnosis="props">
          <q-td :props="props">
            <div style="font-size: 12px; color: #9CA3AF; font-weight: 500;">
              {{ props.row.diagnosis }}
            </div>
            <div style="font-size: 11px; color: #9CA3AF;">
              {{ props.row.kodeICD }}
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
                background: props.row.status === 'Selesai' ? '#F0FDF4' : '#EFF6FF',
                color: props.row.status === 'Selesai' ? '#16A34A' : '#1B4F8A'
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
                <AppIcon name="visibility" size="18px" color="#6B7280"/>
              </q-btn>
              <q-btn flat round dense @click="cetakRM(props.row)">
                <AppIcon name="print" size="18px" color="#6B7280" />
              </q-btn>
            </div>
          </q-td>
        </template>

      </q-table>
    </div>

    <!-- dialog detail rekam medis -->
    <q-dialog v-model="dialogDetail" full-width>
      <q-card style="max-width: 800px; border-radius: 16px; margin: auto;">

        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E;">
                Detail Rekam Medis
              </div>
              <div style="font-size: 13px; color: #9CA3AF; margin-top: 4px;">
                {{ rmDipilih.noRM }} - {{ rmDipilih.tanggal }}
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 24px 28px;">

          <!-- Info Pasien & Diagnosis -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px;">

            <!-- Info Pasien -->
            <div style="background: #F8FAFF; border-radius: 12px; padding: 16px; border: 1px solid #E0EAFF;">
              <div style="font-size: 11px; font-weight: 700; color: #1B4F8A; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
                Informasi Pasien
              </div>
              <div class="detail-row">
                <span class="detail-label">Nama</span>
                <span class="detail-value">{{ rmDipilih.nama }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">No. RM</span>
                <span class="detail-value">{{ rmDipilih.noRM }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Dokter</span>
                <span class="detail-value">{{ rmDipilih.dokter }}</span>
              </div>
              <div class="detail-row" style="border-bottom: none;">
                <span class="detail-label">Poli</span>
                <span class="detail-value">{{ rmDipilih.poli }}</span>
              </div>
            </div>

            <!-- Diagnosis -->
            <div style="background: #F0FDF9; border-radius: 12px; padding: 16px; border: 1px solid #C6F0E6;">
              <div style="font-size: 11px; font-weight: 700; color: #2D9596; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
                Diagnosis
              </div>
              <div class="detail-row">
                <span class="detail-label">Diagnosis</span>
                <span class="detail-value">{{ rmDipilih.diagnosis }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Kode ICD-10</span>
                <span class="detail-value">{{ rmDipilih.kodeICD }}</span>
              </div>
              <div class="detail-row" style="border-bottom: none;">
                <span class="detail-label">Jaminan</span>
                <span class="detail-value">{{ rmDipilih.jaminan }}</span>
              </div>
            </div>

          </div>

          <!-- SOAP -->
          <div style="margin-bottom: 24px;">
            <div style="font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
              Catatan SOAP
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">

              <div style="background: #FFFBEB; border-radius: 10px; padding: 14px; border: 1px solid #FDE68A;">
                <div style="font-size: 11px; font-weight: 700; color: #D97706; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  S — Subjektif
                </div>
                <div style="font-size: 13px; color: #374151; line-height: 1.6;">
                  {{ rmDipilih.soap?.subjektif }}
                </div>
              </div>

              <div style="background: #F0FDF4; border-radius: 10px; padding: 14px; border: 1px solid #BBF7D0;">
                <div style="font-size: 11px; font-weight: 700; color: #16A34A; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  O — Objektif
                </div>
                <div style="font-size: 13px; color: #374151; line-height: 1.6;">
                  {{ rmDipilih.soap?.objektif }}
                </div>
              </div>

              <div style="background: #EFF6FF; border-radius: 10px; padding: 14px; border: 1px solid #BFDBFE;">
                <div style="font-size: 11px; font-weight: 700; color: #1B4F8A; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  A — Assessment
                </div>
                <div style="font-size: 13px; color: #374151; line-height: 1.6;">
                  {{ rmDipilih.soap?.assessment }}
                </div>
              </div>

              <div style="background: #FDF4FF; border-radius: 10px; padding: 14px; border: 1px solid #E9D5FF;">
                <div style="font-size: 11px; font-weight: 700; color: #7C3AED; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  P — Plan
                </div>
                <div style="font-size: 13px; color: #374151; line-height: 1.6;">
                  {{ rmDipilih.soap?.plan }}
                </div>
              </div>

            </div>
          </div>

          <!-- Resep -->
          <div v-if="rmDipilih.resep?.length">
            <div style="font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
              E-Resep
            </div>
            <div style="background: #F9FAFB; border-radius: 10px; border: 1px solid #E5E7EB; overflow: hidden;">
              <div
                v-for="(obat, index) in rmDipilih.resep"
                :key="obat.nama"
                :style="{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  fontSize: '13px',
                  borderBottom: index < rmDipilih.resep.length - 1 ? '1px solid #E5E7EB' : 'none',
                  background: index % 2 === 0 ? 'white' : '#F9FAFB'
                }"
              >
                <div style="font-weight: 500; color: #1A1A2E;">{{ obat.nama }}</div>
                <div style="display: flex; gap: 16px;">
                  <span style="color: #6B7280;">{{ obat.dosis }}</span>
                  <span
                    style="background: #EFF6FF; color: #1B4F8A; padding: 2px 8px; border-radius: 100px; font-size: 11px; font-weight: 500;"
                  >
                    {{ obat.aturan }}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </q-card-section>

        <q-card-actions style="padding: 16px 28px 24px;">
          <q-btn
            outline
            color="primary"
            label="Cetak Rekam Medis"
            style="border-radius: 8px; font-size: 13px;"
          >
            <AppIcon name="print" size="16px" color="#1B4F8A" style="margin-right: 6px;" />
          </q-btn>
          <q-space />
          <q-btn flat color="grey-6" label="Tutup" v-close-popup style="border-radius: 8px;"/>
        </q-card-actions>

      </q-card>
    </q-dialog>

    <!-- Dialog Input Rekam Medis -->
    <q-dialog v-model="dialogTambah" full-width>
      <q-card style="max-width: 700px; border-radius: 16px; margin: auto;">

        <q-card-section style="padding: 28px 28px 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; color: #1A1A2E; margin-bottom: 4px;">
                Input Rekam Medis
              </div>
              <div style="font-size: 13px; color: #9CA3AF; margin-bottom: 20px;">
                Isi data pemeriksaan pasien dengan lengkap
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 0 28px 20px;">

          <!-- Info Dasar -->
          <div style="background: #F8FAFF; border-radius: 12px; padding: 16px; border: 1px solid #E0EAFF; margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: #1B4F8A; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 14px;">
              Informasi Dasar
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div style="display: flex; gap: 12px;">
                <q-input
                  v-model="formRM.noRM"
                  label="No. Rekam Medis"
                  outlined dense color="primary"
                  style="flex: 1;"
                />
                <q-input
                  v-model="formRM.tanggal"
                  label="Tanggal"
                  type="date"
                  outlined dense color="primary"
                  style="flex: 1;"
                />
              </div>
              <div style="display: flex; gap: 12px;">
                <q-select
                  v-model="formRM.poli"
                  :options="poliOptions.filter(p => p !== 'Semua')"
                  label="Poli"
                  outlined dense color="primary"
                  style="flex: 1;"
                />
                <q-select
                  v-model="formRM.dokter"
                  :options="dokterOptions"
                  label="Dokter"
                  outlined dense color="primary"
                  style="flex: 1;"
                />
              </div>
            </div>
          </div>

          <!-- SOAP -->
          <div style="background: #F9FAFB; border-radius: 12px; padding: 16px; border: 1px solid #E5E7EB; margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 14px;">
              Catatan SOAP
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px;">

              <div style="background: #FFFBEB; border-radius: 8px; padding: 12px; border: 1px solid #FDE68A;">
                <div style="font-size: 11px; font-weight: 700; color: #D97706; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  S — Subjektif
                </div>
                <q-input
                  v-model="formRM.subjektif"
                  placeholder="Keluhan utama pasien..."
                  borderless dense
                  type="textarea" rows="2"
                  style="font-size: 13px;"
                />
              </div>

              <div style="background: #F0FDF4; border-radius: 8px; padding: 12px; border: 1px solid #BBF7D0;">
                <div style="font-size: 11px; font-weight: 700; color: #16A34A; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  O — Objektif
                </div>
                <q-input
                  v-model="formRM.objektif"
                  placeholder="Hasil pemeriksaan fisik..."
                  borderless dense
                  type="textarea" rows="2"
                  style="font-size: 13px;"
                />
              </div>

              <div style="background: #EFF6FF; border-radius: 8px; padding: 12px; border: 1px solid #BFDBFE;">
                <div style="font-size: 11px; font-weight: 700; color: #1B4F8A; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  A — Assessment
                </div>
                <div style="display: flex; gap: 12px;">
                  <q-input
                    v-model="formRM.diagnosis"
                    placeholder="Diagnosis..."
                    borderless dense
                    style="flex: 1; font-size: 13px;"
                  />
                  <q-input
                    v-model="formRM.kodeICD"
                    placeholder="Kode ICD-10..."
                    borderless dense
                    style="width: 120px; font-size: 13px;"
                  />
                </div>
              </div>

              <div style="background: #FDF4FF; border-radius: 8px; padding: 12px; border: 1px solid #E9D5FF;">
                <div style="font-size: 11px; font-weight: 700; color: #7C3AED; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
                  P — Plan
                </div>
                <q-input
                  v-model="formRM.plan"
                  placeholder="Rencana tindakan dan pengobatan..."
                  borderless dense
                  type="textarea" rows="2"
                  style="font-size: 13px;"
                />
              </div>

            </div>
          </div>

        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px;">
          <q-space />
          <q-btn
            flat color="grey-6"
            label="Batal"
            v-close-popup
            style="border-radius: 8px; font-size: 13px;"
          />
          <q-btn
            color="primary"
            unelevated
            label="Simpan Rekam Medis"
            style="border-radius: 8px; font-size: 13px;"
            :disable="!formRMValid"
            @click="simpanRM"
          />
        </q-card-actions>

      </q-card>
    </q-dialog>

  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import AppIcon from 'components/AppIcon.vue';

const $q = useQuasar()
const search = ref('')
const filterPoli = ref('Semua')
const dialogDetail = ref(false)
const dialogTambah = ref(false)
const rmDipilih = ref({})

const poliOptions = ['Semua', 'Poli Umum', 'Poli Gigi', 'Poli Anak', 'Poli Kandungan']
const dokterOptions = ['dr. Dwi Santoso', 'drg. Rina Putri', 'dr. Andi Hermawan', 'dr. Sari Dewi']

const formRM = ref({
  noRM: '', tanggal: '', poli: '', dokter: '',
  subjektif: '', objektif: '', diagnosis: '', kodeICD: '', plan: ''
})

const formRMValid = computed(() => {
  return formRM.value.noRM !== '' &&
    formRM.value.poli !== '' &&
    formRM.value.dokter !== '' &&
    formRM.value.diagnosis !== ''
})

const columns =[
  { name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left', sortable: true },
  { name: 'nama', label: 'Nama Pasien', field: 'nama', align: 'left' },
  { name: 'poli', label: 'Poli', field: 'poli', align: 'left' },
  { name: 'dokter', label: 'Dokter', field: 'dokter', align: 'left' },
  { name: 'diagnosis', label: 'Diagnosis', field: 'diagnosis', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' }
]

const rekamMedis = ref([
  {
    id: 1, noRM: 'RM-001', nama: 'Budi Santoso', tanggal: '2025-04-01',
    poli: 'Poli Umum', dokter: 'dr. Dwi Santoso', jaminan: 'BPJS',
    diagnosis: 'Hipertensi', kodeICD: 'I10', status: 'Selesai',
    soap: {
      subjektif: 'Pasien mengeluh sakit kepala dan pusing sejak 2 hari lalu.',
      objektif: 'TD: 150/90 mmHg, Nadi: 88x/menit, Suhu: 36.5°C',
      assessment: 'Hipertensi Grade I',
      plan: 'Pemberian antihipertensi, kontrol 1 minggu'
    },
    resep: [
      { nama: 'Amlodipine 5mg', dosis: '1x1', aturan: 'Pagi hari' },
      { nama: 'Captopril 25mg', dosis: '2x1', aturan: 'Pagi & Malam' }
    ]
  },
  {
    id: 2, noRM: 'RM-002', nama: 'Siti Rahayu', tanggal: '2025-04-01',
    poli: 'Poli Gigi', dokter: 'drg. Rina Putri', jaminan: 'Umum',
    diagnosis: 'Karies Gigi', kodeICD: 'K02.1', status: 'Selesai',
    soap: {
      subjektif: 'Pasien mengeluh gigi berlubang dan nyeri saat makan.',
      objektif: 'Karies pada gigi 36, kedalaman mencapai dentin',
      assessment: 'Karies dentin gigi 36',
      plan: 'Penambalan komposit'
    },
    resep: [
      { nama: 'Amoxicillin 500mg', dosis: '3x1', aturan: 'Sesudah makan' },
      { nama: 'Paracetamol 500mg', dosis: '3x1', aturan: 'Jika nyeri' }
    ]
  },
  {
    id: 3, noRM: 'RM-003', nama: 'Ahmad Fauzi', tanggal: '2025-04-02',
    poli: 'Poli Anak', dokter: 'dr. Andi Hermawan', jaminan: 'BPJS',
    diagnosis: 'ISPA', kodeICD: 'J06.9', status: 'Dalam Proses',
    soap: {
      subjektif: 'Batuk pilek 3 hari, demam sejak kemarin.',
      objektif: 'Suhu: 38.2°C, Tenggorokan merah, rhinitis',
      assessment: 'ISPA ringan',
      plan: 'Simtomatik, istirahat cukup'
    },
    resep: [
      { nama: 'Paracetamol Syrup', dosis: '3x5ml', aturan: 'Jika demam' },
      { nama: 'CTM', dosis: '3x1/2', aturan: 'Sesudah makan' }
    ]
  }
])

const filteredRekamMedis = computed(() => {
  return rekamMedis.value.filter(rm => {
    const matchSearch = search.value === '' ||
      rm.nama.toLowerCase().includes(search.value.toLowerCase()) ||
      rm.noRM.includes(search.value)
    const matchPoli = filterPoli.value === 'Semua' || rm.poli === filterPoli.value
    return matchSearch && matchPoli
  })
})

function lihatDetail(row) {
  rmDipilih.value = row
  dialogDetail.value = true
}

function cetakRM(row) {
  $q.notify({ type: 'info', message: `Mencetak rekam medis ${row.nama}...`, position: 'top' })
}

function simpanRM() {
  $q.notify({ type: 'positive', message: 'Rekam medis berhasil disimpan!', position: 'top' })
  dialogTambah.value = false
  formRM.value = {
    noRM: '', tanggal: '', poli: '', dokter: '',
    subjektif: '', objektif: '', diagnosis: '', kodeICD: '', plan: ''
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

.page-subtitle { font-size: 14px; color: #6B7280; }

.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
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

.detail-section { margin-bottom: 8px; }

.detail-section-title {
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
  padding: 8px 0;
  border-bottom: 1px solid #F3F4F6;
  font-size: 13px;
}

.detail-label { color: #6B7280; }
.detail-value { font-weight: 500; color: #1A1A2E; }

.soap-card {
  background: #F9FAFB;
  border-radius: 10px;
  padding: 14px;
  border: 1px solid #E5E7EB;
}

.soap-label {
  background: #F9FAFB;
  border-radius: 10px;
  padding: 14px;
  border: 1px solid #E5E7EB;
}

.soap-content {
  font-size: 13px;
  color: #374151;
  line-height: 1.5;
}
</style>
