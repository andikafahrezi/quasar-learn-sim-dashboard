<template>
  <q-layout view="lHh Lpr lFf">

    <!-- Header -->
    <q-header style="background: white; border-bottom: 1px solid #E5E7EB;">
      <q-toolbar style="height: 64px; padding: 0 24px;">

        <q-btn flat round @click="toggleSidebar" >
          <AppIcon name="menu" size="22px" color="#6B7280" />
        </q-btn>

        <q-input
          v-model="search"
          placeholder="Cari pasien, dokter..."
          dense
          borderless
          style="width: 300px; margin-left: 16px;"
        >
          <template #prepend>
            <AppIcon name="search" size="18px" color="#9CA3AF" />
          </template>
        </q-input>

        <q-space />

        <q-btn flat round>
          <AppIcon name="notifications" size="22px" color="#6B7280" />
          <q-badge color="negative" floating>3</q-badge>
        </q-btn>

      </q-toolbar>
    </q-header>

    <!-- Sidebar -->
    <q-drawer
      v-model="sidebarTerbuka"
      show-if-above
      bordered
      style="background: white;"
      :width="240"
    >

      <!-- Profile -->
      <div class="sidebar-profile">
        <div class="sidebar-avatar">A</div>
        <div class="sidebar-profile-info">
          <div class="sidebar-profile-name">Admin</div>
          <div class="sidebar-profile-role">@RS Medisin</div>
        </div>
      </div>

      <q-separator style="margin: 0 16px;" />

      <!-- Menu -->
      <q-scroll-area style="height: calc(100vh - 100px);">
        <q-list style="padding: 12px 8px;">

          <div
            v-for="group in menuGroups"
            :key="group.label"
          >
            <div class="menu-group-label">{{ group.label }}</div>

            <q-item
              v-for="item in group.items"
              :key="item.to"
              clickable
              :to="item.to"
              active-class="menu-active"
              style="border-radius: 8px; margin-bottom: 2px; color: #6B7280;"
            >
              <q-item-section avatar style="min-width: 36px;">
                <AppIcon :name="item.icon" size="20px" />
              </q-item-section>
              <q-item-section style="font-size: 13px; font-weight: 500;">
                {{ item.label }}
              </q-item-section>
              <q-item-section v-if="item.badge" side>
                <q-badge :color="item.badgeColor || 'primary'" :label="item.badge" />
              </q-item-section>
            </q-item>

          </div>

        </q-list>
      </q-scroll-area>

    </q-drawer>

    <!-- Content -->
    <q-page-container style="background: #F5F6FA;">
      <router-view />
    </q-page-container>

  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import AppIcon from 'components/AppIcon.vue'

const sidebarTerbuka = ref(false)
const search = ref('')

function toggleSidebar() {
  sidebarTerbuka.value = !sidebarTerbuka.value
}

const menuGroups = [
  {
    label: 'UTAMA',
    items: [
      { to: '/app/dashboard', icon: 'grid_view', label: 'Dashboard' },
      { to: '/app/antrian', icon: 'queue', label: 'Antrian', badge: '12', badgeColor: 'positive' },
    ]
  },
  {
    label: 'PELAYANAN',
    items: [
      { to: '/app/pasien', icon: 'people', label: 'Pasien' },
      { to: '/app/rekam-medis', icon: 'folder_open', label: 'Rekam Medis' },
      { to: '/app/jadwal', icon: 'calendar_month', label: 'Jadwal Dokter' },
    ]
  },
  {
    label: 'PENUNJANG',
    items: [
      { to: '/app/farmasi', icon: 'medication', label: 'Farmasi' },
      { to: '/app/laboratorium', icon: 'biotech', label: 'Laboratorium' },
      { to: '/app/billing', icon: 'receipt_long', label: 'Billing' },
    ]
  },
  {
    label: 'SISTEM',
    items: [
      { to: '/app/laporan', icon: 'bar_chart', label: 'Laporan' },
      { to: '/app/pengaturan', icon: 'settings', label: 'Pengaturan' },
    ]
  }
]
</script>

<style scoped>
/* Header */
.header-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #1B4F8A, #2D9596);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 14px;
  color: white;
}

.logo-text {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 16px;
  color: #1A1A2E;
  letter-spacing: 0.06em;
}

/* Sidebar Profile */
.sidebar-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 16px;
}

.sidebar-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1B4F8A;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}

.sidebar-profile-name {
  font-size: 14px;
  font-weight: 600;
  color: #1A1A2E;
  line-height: 1.2;
}

.sidebar-profile-role {
  font-size: 12px;
  color: #9CA3AF;
}

/* Menu */
.menu-group-label {
  font-size: 10px;
  font-weight: 600;
  color: #9CA3AF;
  letter-spacing: 0.1em;
  padding: 16px 12px 6px;
}

.menu-active {
  background: #EFF6FF !important;
  color: #1B4F8A !important;
}

.menu-active .q-icon {
  color: #1B4F8A !important;
}
</style>
