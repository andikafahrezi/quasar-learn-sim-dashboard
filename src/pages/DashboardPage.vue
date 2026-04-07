<template>
  <q-page style="padding: 32px;">

    <!-- page header -->
    <div class="page-header">
      <div>
        <div class="page-title">Dashboard</div>
        <div class="page-subtitle">Selamat datang kembali, Admin 👋</div>
      </div>
      <div style="display: flex; gap: 10px;">
        <q-btn
          outline
          color="primary"
          style="border-radius: 8px; font-size: 13px;"
        >
          <AppIcon name="download" size="18px" color="#1B4F8A" style="margin-right: 6px;" />
          Export Laporan
        </q-btn>
        <q-btn
          color="primary"
          unelevated
          style="border-radius: 8px; font-size: 13px;"
        >
          <AppIcon name="person_add" size="18px" color="white" style="margin-right: 6px;" />
          Daftar Pasien Baru
        </q-btn>
      </div>
    </div>

    <!-- stats cards -->
    <div class="stats-grid">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="stat-card"
      >
        <div class="stat-card-left">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-trend" :class="stat.trendUp ? 'trend-up' : 'trend-down'">
            <AppIcon :name="stat.trendUp ? 'trending_up' : 'trending_down'" size="14px" />
            {{ stat.trend }} dari kemarin
          </div>
        </div>
        <div class="stat-icon" :style="{ background: stat.iconBg }">
          <AppIcon :name="stat.icon" size="22px" :color="stat.iconColor" />
        </div>
      </div>
    </div>

    <!-- content grid -->
    <div class="content-grid">

      <!-- antrian hari ini -->
      <div class="content-card">
        <div class="card-header">
          <div class="card-title">Antrian Hari Ini</div>
          <q-btn flat dense label="Lihat Semua" color="primary" style="font-size: 12px;" />
        </div>

        <div
          v-for="antrian in antrianHariIni"
          :key="antrian.no"
          class="antrian-item"
        >
          <div class="antrian-no">{{ antrian.no }}</div>
          <div class="antrian-info">
            <div class="antrian-nama">{{ antrian.nama }}</div>
            <div class="antrian-poli">{{ antrian.poli }}</div>
          </div>
          <div
            class="antrian-status"
            :style="{
              background: antrian.status === 'Sedang Diperiksa' ? '#EFF6FF' :
                         antrian.status === 'Menunggu' ? '#FFFBEB' : '#F0FDF4',
              color: antrian.status === 'Sedang Diperiksa' ? '#1B4F8A' :
                     antrian.status === 'Menunggu' ? '#D97706' : '#16A34A'
            }"
          >
            {{ antrian.status }}
          </div>
        </div>
      </div>

      <!-- jadwal dokter -->
      <div class="content-card">
        <div class="card-header">
          <div class="card-title">Jadwal Dokter Hari Ini</div>
          <q-btn flat dense label="Lihat Semua" color="primary" style="font-size: 12px;" />
        </div>

        <div
          v-for="dokter in jadwalDokter"
          :key="dokter.nama"
          class="dokter-item"
        >
          <div class="dokter-avatar">{{ dokter.inisial }}</div>
          <div class="dokter-info">
            <div class="dokter-nama">{{ dokter.nama }}</div>
            <div class="dokter-spesialis">{{ dokter.spesialis }}</div>
          </div>
          <div class="dokter-right">
            <div class="dokter-jam">{{ dokter.jam }}</div>
            <div
              class="dokter.status"
              :style="{
                color: dokter.hadir ? '#16A34A' : '#9CA3AF'
              }"
            >
              {{ dokter.hadir ? '● Hadir' : '○ Belum Hadir' }}
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- kunjungan terbaru -->
    <div class="content-card" style="margin-top: 20px;">
      <div class="card-header">
        <div class="card-title">Kunjungan Terbaru</div>
        <q-btn flat dense label="Lihat semua" color="primary" style="font-size: 12px;" />
      </div>

      <q-table
        :rows="kunjunganTerbaru"
        :columns="columns"
        row-key="id"
        flat
        hide-bottom
        :rows-per-page-options="[0]"
        style="font-size: 13px;"
      >
        <template #body-cell-status="props">
          <q-td :props="props">
            <div
              :style="{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: '500',
                background: props.row.status === 'Selesai' ? '#F0FDF4' :
                            props.row.status === 'Dalam Proses' ? '#EFF6FF' : '#FFFBEB',
                color: props.row.status === 'Selesai' ? '#16A34A' :
                       props.row.status === 'Dalam Proses' ? '#1B4F8A' : '#D97706'
              }"
            >
              {{ props.row.status }}
            </div>
          </q-td>
        </template>
      </q-table>
    </div>

  </q-page>
</template>

<script setup>
import AppIcon from 'components/AppIcon.vue'

const stats = [
  {
    label: 'Total Pasien Hari Ini',
    value: '128',
    trend: '+12%',
    trendUp: true,
    icon: 'people',
    iconBg: '#EFF6FF',
    iconColor: '#1B4F8A'
  },
  {
    label: 'Antrian Aktif',
    value: '24',
    trend: '+3',
    trendUp: true,
    icon: 'queue',
    iconBg: '#F0FDF4',
    iconColor: '#16A34A'
  },
  {
    label: 'Dokter Bertugas',
    value: '8',
    trend: '-1',
    trendUp: false,
    icon: 'medical_services',
    iconBg: '#FFF7ED',
    iconColor: '#F39C12'
  },
  {
    label: 'Pendapatan Hari Ini',
    value: 'Rp 4,2 Jt',
    trend: '+8%',
    trendUp: true,
    icon: 'payments',
    iconBg: '#F5F3FF',
    iconColor: '#7C3AED'
  }
]

const antrianHariIni = [
  { no: 'A-001', nama: 'Budi Santoso', poli: 'Poli Umum', status: 'Sedang Diperiksa' },
  { no: 'A-002', nama: 'Siti Rahayu', poli: 'Poli Gigi', status: 'Menunggu' },
  { no: 'A-003', nama: 'Ahmad Fauzi', poli: 'Poli Anak', status: 'Menunggu' },
  { no: 'A-004', nama: 'Dewi Lestari', poli: 'Poli Umum', status: 'Selesai' },
]

const jadwalDokter = [
  { inisial: 'DS', nama: 'dr. Dwi Santoso', spesialis: 'Dokter Umum', jam: '08:00 - 14:00', hadir: true },
  { inisial: 'RP', nama: 'drg. Rina Putri', spesialis: 'Dokter Gigi', jam: '09:00 - 15:00', hadir: true },
  { inisial: 'AH', nama: 'dr. Andi Hermawan', spesialis: 'Dokter Anak', jam: '10:00 - 16:00', hadir: false },
]

const columns = [
  { name: 'id', label: 'No. RM', field: 'id', align: 'left' },
  { name: 'nama', label: 'Nama Pasien', field: 'nama', align: 'left' },
  { name: 'poli', label: 'Poli', field: 'poli', align: 'left' },
  { name: 'dokter', label: 'Dokter', field: 'dokter', align: 'left' },
  { name: 'waktu', label: 'Waktu', field: 'waktu', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
]

const kunjunganTerbaru = [
  { id: 'RM-2401', nama: 'Budi Santoso', poli: 'Poli Umum', dokter: 'dr. Dwi Santoso', waktu: '08:30', status: 'Selesai' },
  { id: 'RM-2402', nama: 'Siti Rahayu', poli: 'Poli Gigi', dokter: 'drg. Rina Putri', waktu: '09:15', status: 'Dalam Proses' },
  { id: 'RM-2403', nama: 'Ahmad Fauzi', poli: 'Poli Anak', dokter: 'dr. Andi Hermawan', waktu: '10:00', status: 'Menunggu' },
  { id: 'RM-2404', nama: 'Dewi Lestari', poli: 'Poli Umum', dokter: 'dr. Dwi Santoso', waktu: '10:30', status: 'Selesai' },
  { id: 'RM-2405', nama: 'Roni Hidayat', poli: 'Poli Gigi', dokter: 'drg. Rina Putri', waktu: '11:00', status: 'Menunggu' },
]
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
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

/* stats-grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border: 1px solid #E5E7EB;
}

.stat-label {
  font-size: 12px;
  color: #6B7280;
  margin-bottom: 8px;
  font-weight: 500;
}

.stat-value {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #1A1A2E;
  line-height: 1;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 3px;
}

.trend-up {color: #16A34A;}
.trend-down {color: #e74c3c;}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* content-grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.content-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #E5E7EB;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: #1A1A2E;
}

/* antrian */
.antrian-item {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: #1A1A2E;
}

.antrian-item:last-child { border-bottom: none; }

.antrian-no {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #F3F4F6;
}

.antrian-info { flex: 1; }

.antrian-nama {
  font-size: 13px;
  font-weight: 500;
  color: #1A1A2E;
}

.antrian-poli {
  font-size: 12px;
  color: #9CA3AF;
}

.antrian-status {
  font-size: 11px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: 100px;
  width:fit-content;
}

/* dokter */
.dokter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #F3F4F6;
}

.dokter-item:last-child { border-bottom: none; }

.dokter-avatar {
  width: 36px;
  height: 36px;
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

.dokter-info { flex: 1; }

.dokter-nama {
  font-size: 13px;
  font-weight: 500;
  color: #1A1A2E;
}

.dokter-spesialis {
  font-size: 12px;
  color: #9CA3AF;
}

.dokter-right { text-align: right; }

.dokter-jam {
  font-size: 12px;
  font-weight: 500;
  color: #1A1A2E;
}

.dokter-status { font-size: 11px; }
</style>