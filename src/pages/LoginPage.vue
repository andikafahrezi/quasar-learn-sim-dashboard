<template>
  <div class="login-wrapper">
    <!-- Left Panel — Branding & Features -->
    <div class="login-left">
      <div class="login-brand">
        <div class="brand-icon">
          <AppIcon name="medical_services" size="32px" color="white" />
        </div>
        <div class="brand-name">MEDISIN</div>
        <div class="brand-tagline">Sistem Informasi Rekam Medis Modern</div>
      </div>

      <div class="login-illustration">
        <MedisinIllustration />
      </div>

      <div class="login-footer-text">© 2025 MEDISIN — Sistem Informasi RME Rumah Sakit</div>
    </div>

    <!-- Right Panel — Form -->
    <div class="login-right">
      <div class="login-form-container">
        <div class="login-form-header">
          <div class="form-title">Selamat Datang 👋</div>
          <div class="form-subtitle">Masuk ke sistem MEDISIN untuk melanjutkan</div>
        </div>

        <q-form @submit="handleLogin" class="login-form">
          <div class="form-group">
            <div class="form-label">Username</div>
            <q-input
              v-model="form.username"
              placeholder="Masukkan username"
              outlined
              dense
              color="primary"
              :rules="[(val) => !!val || 'Username tidak boleh kosong']"
              class="login-input"
            >
              <template #prepend>
                <AppIcon name="person" size="18px" color="#9CA3AF" />
              </template>
            </q-input>
          </div>

          <div class="form-group">
            <div class="form-label">Password</div>
            <q-input
              v-model="form.password"
              placeholder="Masukkan password"
              :type="showPassword ? 'text' : 'password'"
              outlined
              dense
              color="primary"
              :rules="[(val) => !!val || 'Password tidak boleh kosong']"
              class="login-input"
            >
              <template #prepend>
                <AppIcon name="lock" size="18px" color="#9CA3AF" />
              </template>
              <template #append>
                <AppIcon
                  :name="showPassword ? 'visibility_off' : 'visibility'"
                  size="18px"
                  color="#9CA3AF"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>
          </div>

          <div class="form-options">
            <q-checkbox
              v-model="form.remember"
              label="Ingat saya"
              color="primary"
              dense
              class="remember-checkbox"
            />
            <span class="forgot-password">Lupa password?</span>
          </div>

          <q-btn
            type="submit"
            label="Masuk ke Dashboard"
            color="primary"
            unelevated
            :loading="isLoading"
            class="login-btn"
          />
        </q-form>

        <div class="divider">
          <span>atau</span>
        </div>

        <div class="social-login">
          <button class="social-btn-custom" title="Login dengan Google">
            <div class="social-btn-icon">G</div>
            <span>Google</span>
          </button>
          <button class="social-btn-custom" title="Login dengan Microsoft">
            <div class="social-btn-icon">MS</div>
            <span>Microsoft</span>
          </button>
          <button class="social-btn-custom" title="Login dengan Apple">
            <div class="social-btn-icon">A</div>
            <span>Apple</span>
          </button>
        </div>

        <div class="login-form-footer">
          <span>Belum punya akun? <span class="sign-up-link">Daftar di sini</span></span>
        </div>

        <div class="security-badge">
          <AppIcon name="verified" size="14px" color="#10B981" />
          <span>Sistem dilindungi enkripsi SSL 256-bit</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import AppIcon from 'src/components/AppIcon.vue'
import MedisinIllustration from 'src/components/MedisinIllustration.vue'

const router = useRouter()
const $q = useQuasar()

const showPassword = ref(false)
const isLoading = ref(false)

const form = ref({
  username: '',
  password: '',
  remember: false,
})

async function handleLogin() {
  isLoading.value = true

  // Simulasi loading
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // Cek kredensial (simulasi)
  if (form.value.username === 'admin' && form.value.password === 'admin123') {
    $q.notify({
      type: 'positive',
      message: `Selamat datang, ${form.value.username}!`,
      position: 'top',
    })
    router.push('/app/dashboard')
  } else {
    $q.notify({
      type: 'negative',
      message: 'Username atau password salah!',
      position: 'top',
    })
  }

  isLoading.value = false
}
</script>

<style scoped>
.login-wrapper {
  display: flex;
  min-height: 100vh;
  background: #f5f6fa;
  flex-wrap: wrap;
}

/* LEFT PANEL */
.login-left {
  flex: 0 0 50%;
  width: 50%;
  background: linear-gradient(135deg, #1b4f8a 0%, #2d9596 100%);
  padding: 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 100vh;
}

.login-brand {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.brand-icon {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.brand-name {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 32px;
  font-weight: 800;
  color: white;
  letter-spacing: 0.05em;
}

.brand-tagline {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
  max-width: 320px;
  font-weight: 500;
}

.login-illustration {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
}

.feature-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  background: rgba(255, 255, 255, 0.08);
  padding: 16px 20px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.feature-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-title {
  font-size: 14px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.feature-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.75);
}

.login-footer-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
}

/* RIGHT PANEL */
.login-right {
  flex: 0 0 50%;
  width: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-height: 100vh;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.login-form-container {
  width: 100%;
  max-width: 380px;
  background: white;
  padding: 40px 32px;
}

.login-form-header {
  margin-bottom: 32px;
  text-align: center;
}

.form-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.form-subtitle {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.login-input {
  /* Styling handled by Quasar q-input */
}

:deep(.login-input .q-field__control) {
  border-radius: 10px;
  height: 44px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12px 0 24px;
}

.remember-checkbox {
  font-size: 14px;
  font-weight: 500;
}

:deep(.remember-checkbox .q-checkbox__icon) {
  font-size: 20px;
}

:deep(.remember-checkbox .q-checkbox__bg) {
  width: 18px;
  height: 18px;
}

.forgot-password {
  font-size: 13px;
  font-weight: 500;
  color: #1b4f8a;
  cursor: pointer;
  transition: all 0.2s ease;
}

.forgot-password:hover {
  color: #0d2f5a;
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 44px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  font-family: 'Plus Jakarta Sans', sans-serif;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  transition: all 0.3s ease;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  color: #d1d5db;
  font-size: 13px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.social-login {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 24px;
}

.social-btn-custom {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1.5px solid #e5e7eb;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.social-btn-icon {
  font-size: 18px;
  font-weight: 700;
  color: #1b4f8a;
}

.social-btn-custom:hover {
  background-color: #f9fafb;
  border-color: #1b4f8a;
  color: #1b4f8a;
}

.social-btn-custom:active {
  transform: scale(0.98);
}

.login-form-footer {
  text-align: center;
  margin-bottom: 16px;
  font-size: 13px;
  color: #6b7280;
}

.sign-up-link {
  font-weight: 600;
  color: #1b4f8a;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sign-up-link:hover {
  color: #0d2f5a;
  text-decoration: underline;
}

.security-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  background: #ecfdf5;
  border-radius: 8px;
  font-size: 12px;
  color: #065f46;
  font-weight: 500;
}

/* Responsive Design */

/* Tablet & Medium Screens */
@media (max-width: 1200px) {
  .login-wrapper {
    padding: 24px;
  }

  .login-left {
    flex: 0 0 40%;
    padding: 40px 32px;
  }

  .login-right {
    flex: 0 0 60%;
    padding: 20px;
  }

  .login-form-container {
    max-width: 100%;
  }

  .brand-name {
    font-size: 28px;
  }

  .brand-tagline {
    font-size: 14px;
  }

  .form-title {
    font-size: 24px;
  }
}

/* Small Tablets & Large Phones */
@media (max-width: 992px) {
  .login-wrapper {
    padding: 16px;
  }

  .login-left {
    flex: 0 0 35%;
    padding: 32px 24px;
  }

  .login-right {
    flex: 0 0 65%;
    padding: 16px;
  }

  .login-brand {
    gap: 12px;
  }

  .brand-icon {
    width: 50px;
    height: 50px;
  }

  .brand-name {
    font-size: 24px;
  }

  .brand-tagline {
    font-size: 13px;
  }

  .login-illustration {
    gap: 12px;
  }

  .feature-item {
    padding: 12px 16px;
  }

  .feature-icon {
    width: 40px;
    height: 40px;
  }

  .feature-title {
    font-size: 13px;
  }

  .feature-desc {
    font-size: 11px;
  }

  .form-title {
    font-size: 22px;
  }

  .form-subtitle {
    font-size: 13px;
  }

  .login-form-header {
    margin-bottom: 24px;
  }

  .form-group {
    margin-bottom: 10px;
  }

  .login-btn {
    height: 40px;
    font-size: 13px;
  }
}

/* Mobile Phones */
@media (max-width: 768px) {
  .login-wrapper {
    flex-direction: column;
    padding: 16px;
    min-height: auto;
  }

  .login-left {
    flex: 0 0 auto;
    width: 100%;
    border-radius: 20px 20px 0 0;
    padding: 32px 24px;
    min-height: auto;
    justify-content: flex-start;
    order: 2;
  }

  .login-right {
    flex: 0 0 auto;
    width: 100%;
    border-radius: 0 0 20px 20px;
    padding: 12px;
    min-height: auto;
    order: 1;
  }

  .login-form-container {
    padding: 0;
    background: transparent;
    box-shadow: none;
    border: none;
    border-radius: 0;
    max-width: 100%;
  }

  .login-brand {
    gap: 12px;
    margin-bottom: 20px;
  }

  .brand-icon {
    width: 48px;
    height: 48px;
  }

  .brand-name {
    font-size: 22px;
  }

  .brand-tagline {
    font-size: 13px;
  }

  .login-illustration {
    gap: 12px;
    margin: 20px 0;
  }

  .feature-item {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 12px 16px;
    gap: 8px;
  }

  .feature-icon {
    width: 40px;
    height: 40px;
  }

  .feature-title {
    font-size: 13px;
  }

  .feature-desc {
    font-size: 11px;
  }

  .login-footer-text {
    font-size: 11px;
    margin-top: 16px;
  }

  .login-form-header {
    margin-bottom: 20px;
  }

  .form-title {
    font-size: 20px;
    margin-bottom: 6px;
  }

  .form-subtitle {
    font-size: 12px;
  }

  .form-group {
    margin-bottom: 10px;
  }

  .form-label {
    font-size: 12px;
  }

  :deep(.login-input .q-field__control) {
    height: 40px;
  }

  .form-options {
    margin: 10px 0 16px;
    gap: 8px;
    flex-wrap: wrap;
  }

  .remember-checkbox {
    font-size: 12px;
  }

  .forgot-password {
    font-size: 12px;
  }

  .login-btn {
    height: 40px;
    font-size: 12px;
    margin-bottom: 16px;
  }

  .divider {
    margin: 16px 0;
    font-size: 12px;
  }

  .social-login {
    gap: 8px;
    margin-bottom: 16px;
  }

  .social-btn-custom {
    padding: 12px 8px;
    border-radius: 10px;
    font-size: 10px;
    gap: 4px;
  }

  .social-btn-icon {
    font-size: 16px;
  }

  .login-form-footer {
    margin-bottom: 12px;
    font-size: 12px;
  }

  .security-badge {
    padding: 8px 12px;
    font-size: 11px;
    gap: 6px;
  }
}

/* Extra Small Phones */
@media (max-width: 480px) {
  .login-wrapper {
    padding: 12px;
  }

  .login-left {
    padding: 24px 16px;
  }

  .login-right {
    padding: 20px 16px;
  }

  .brand-icon {
    width: 44px;
    height: 44px;
  }

  .brand-name {
    font-size: 20px;
  }

  .brand-tagline {
    font-size: 12px;
    max-width: 100%;
  }

  .login-illustration {
    gap: 10px;
  }

  .feature-item {
    padding: 10px 12px;
  }

  .form-title {
    font-size: 18px;
  }

  .login-form-header {
    margin-bottom: 16px;
  }

  .login-form {
    gap: 2px;
    margin-bottom: 16px;
  }

  .social-login {
    gap: 6px;
  }

  .social-btn-custom {
    padding: 10px 6px;
  }
}
</style>
