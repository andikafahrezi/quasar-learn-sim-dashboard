const routes = [
  {
    path: '/',
    component: () => import('pages/LoginPage.vue')
  },
  {
    path: '/app',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: 'dashboard', component: () => import('pages/DashboardPage.vue') },
      { path: 'pasien', component: () => import('pages/PasienPage.vue') },
      { path: 'antrian', component: () => import('pages/AntrianPage.vue') },
      { path: 'rekam-medis', component: () => import('pages/RekamMedisPage.vue') },
      { path: 'farmasi', component: () => import('pages/FarmasiPage.vue') },
      { path: 'laboratorium', component: () => import('pages/LaboratoriumPage.vue') },
      { path: 'billing', component: () => import('pages/BillingPage.vue') },
      { path: 'jadwal', component: () => import('pages/JadwalPage.vue') },
      { path: 'laporan', component: () => import('pages/LaporanPage.vue') },
      { path: 'pengaturan', component: () => import('pages/PengaturanPage.vue') },
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
