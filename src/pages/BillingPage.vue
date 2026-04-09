<template>
  <q-page style="padding: 32px">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Billing & Pembayaran</div>
        <div class="page-subtitle">Kelola tagihan dan pembayaran pasien</div>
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

    <!-- Filter & Search -->
    <div class="filter-bar">
      <q-input
        v-model="search"
        placeholder="Cari nama pasien atau No. RM..."
        outlined
        dense
        color="primary"
        class="ios-input"
        style="width: 320px"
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
        style="width: 180px"
        label="Status"
      />
    </div>

    <!-- Table -->
    <div class="content-card">
      <q-table
        :rows="filteredTagihan"
        :columns="columns"
        row-key="id"
        flat
        :rows-per-page-options="[10, 25]"
        style="font-size: 13px"
      >
        <template #body-cell-pasien="props">
          <q-td :props="props">
            <div style="display: flex; align-items: center; gap: 10px">
              <div class="pasien-avatar">{{ props.row.pasien.charAt(0) }}</div>
              <div>
                <div style="font-weight: 500; color: #1a1a2e">{{ props.row.pasien }}</div>
                <div style="font-size: 12px; color: #9ca3af">{{ props.row.noRM }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <template #body-cell-jaminan="props">
          <q-td :props="props">
            <div
              :style="{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: '500',
                width: 'fit-content',
                background: props.row.jaminan === 'BPJS' ? '#EFF6FF' : '#F0FDF4',
                color: props.row.jaminan === 'BPJS' ? '#1B4F8A' : '#16A34A',
              }"
            >
              {{ props.row.jaminan }}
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
                background:
                  props.row.status === 'Lunas'
                    ? '#F0FDF4'
                    : props.row.status === 'Sebagian'
                      ? '#FFFBEB'
                      : '#FEF2F2',
                color:
                  props.row.status === 'Lunas'
                    ? '#16A34A'
                    : props.row.status === 'Sebagian'
                      ? '#D97706'
                      : '#E74C3C',
              }"
            >
              {{ props.row.status }}
            </div>
          </q-td>
        </template>

        <template #body-cell-aksi="props">
          <q-td :props="props">
            <div style="display: flex; gap: 4px">
              <q-btn flat round dense @click="lihatDetail(props.row)">
                <AppIcon name="visibility" size="18px" color="#6B7280" />
              </q-btn>
              <q-btn
                v-if="props.row.status !== 'Lunas'"
                flat
                round
                dense
                @click="prosesPayment(props.row)"
              >
                <AppIcon name="payments" size="18px" color="#1B4F8A" />
              </q-btn>
              <q-btn flat round dense @click="cetakInvoice(props.row)">
                <AppIcon name="print" size="18px" color="#6B7280" />
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>
    </div>

    <!-- Dialog Detail Tagihan -->
    <q-dialog v-model="dialogDetail" full-width>
      <q-card style="max-width: 600px; border-radius: 16px; margin: auto">
        <q-card-section style="padding: 28px 28px 0">
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div>
              <div
                style="
                  font-family: 'Plus Jakarta Sans', sans-serif;
                  font-size: 18px;
                  font-weight: 700;
                  color: #1a1a2e;
                "
              >
                Detail Tagihan
              </div>
              <div style="font-size: 13px; color: #9ca3af; margin-top: 4px">
                {{ tagihanDipilih.noTagihan }}
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 20px 28px">
          <!-- Info Pasien -->
          <div
            style="
              background: #f8faff;
              border-radius: 12px;
              padding: 16px;
              border: 1px solid #e0eaff;
              margin-bottom: 16px;
            "
          >
            <div
              style="
                font-size: 11px;
                font-weight: 700;
                color: #1b4f8a;
                text-transform: uppercase;
                letter-spacing: 0.08em;
                margin-bottom: 12px;
              "
            >
              Informasi Pasien
            </div>
            <div class="detail-row">
              <span class="detail-label">Nama</span>
              <span class="detail-value">{{ tagihanDipilih.pasien }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">No. RM</span>
              <span class="detail-value">{{ tagihanDipilih.noRM }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Poli</span>
              <span class="detail-value">{{ tagihanDipilih.poli }}</span>
            </div>
            <div class="detail-row" style="border-bottom: none">
              <span class="detail-label">Jaminan</span>
              <span class="detail-value">{{ tagihanDipilih.jaminan }}</span>
            </div>
          </div>

          <!-- Rincian Biaya dengan Accordion -->
          <div
            style="
              font-size: 11px;
              font-weight: 700;
              color: #6b7280;
              text-transform: uppercase;
              letter-spacing: 0.08em;
              margin-bottom: 12px;
            "
          >
            Rincian Biaya
          </div>

          <!-- Accordion Items -->
          <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px">
            <div
              v-for="(rincian, idx) in tagihanDipilih.rincian"
              :key="rincian.kategori"
              style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden"
            >
              <!-- Header Accordion (Kategori) -->
              <div
                @click="expandedRincian[idx] = !expandedRincian[idx]"
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  padding: 12px 14px;
                  background: #f9fafb;
                  cursor: pointer;
                  user-select: none;
                  transition: background 0.2s;
                "
                @mouseenter="$event.target.style.background = '#f3f4f6'"
                @mouseleave="$event.target.style.background = '#f9fafb'"
              >
                <div style="display: flex; align-items: center; gap: 10px; flex: 1">
                  <AppIcon
                    :name="expandedRincian[idx] ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
                    size="20px"
                    color="#6B7280"
                  />
                  <span style="font-size: 13px; font-weight: 600; color: #1a1a2e">
                    {{ rincian.kategori }}
                  </span>
                </div>
                <span style="font-weight: 700; color: #1b4f8a; font-size: 13px">
                  {{ rincian.total }}
                </span>
              </div>

              <!-- Content Accordion (Item Details) -->
              <div v-if="expandedRincian[idx]" style="background: white">
                <div
                  v-for="(item, itemIdx) in rincian.items"
                  :key="itemIdx"
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 14px;
                    font-size: 12px;
                    border-top: 1px solid #e5e7eb;
                    padding-left: 40px;
                  "
                >
                  <div style="display: flex; align-items: center; gap: 8px; flex: 1">
                    <span style="color: #6b7280">• {{ item.nama }}</span>
                    <!-- Badge BPJS Covered -->
                    <div
                      v-if="tagihanDipilih.jaminan === 'BPJS' && item.bpjsCovered > 0"
                      style="
                        display: inline-block;
                        padding: 2px 8px;
                        background: #e0f2fe;
                        border-radius: 100px;
                        font-size: 10px;
                        font-weight: 600;
                        color: #0369a1;
                        text-transform: uppercase;
                      "
                    >
                      BPJS Bayar
                    </div>
                  </div>
                  <span style="color: #1a1a2e; font-weight: 500">{{ item.harga }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- BPJS Coverage Summary -->
          <div
            v-if="tagihanDipilih.jaminan === 'BPJS'"
            style="
              background: #eff6ff;
              border-radius: 12px;
              padding: 16px;
              border: 1px solid #bae6fd;
              margin-bottom: 16px;
            "
          >
            <div
              style="
                font-size: 11px;
                color: #1b4f8a;
                font-weight: 700;
                text-transform: uppercase;
                margin-bottom: 12px;
              "
            >
              Ringkasan Coverage BPJS
            </div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                padding-bottom: 12px;
                border-bottom: 1px dashed #bae6fd;
                margin-bottom: 12px;
              "
            >
              <span style="color: #6b7280; font-size: 12px">Total Tagihan</span>
              <span style="color: #1a1a2e; font-weight: 600; font-size: 12px">{{
                'Rp ' + tagihanDipilih.breakdown.subtotal.toLocaleString('id-ID')
              }}</span>
            </div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                padding-bottom: 12px;
                margin-bottom: 12px;
              "
            >
              <span style="color: #6b7280; font-size: 12px">Ditanggung BPJS</span>
              <span style="color: #16a34a; font-weight: 700; font-size: 12px">{{
                'Rp ' + tagihanDipilih.breakdown.ditanggungPenjamin.toLocaleString('id-ID')
              }}</span>
            </div>
            <div style="display: flex; justify-content: space-between">
              <span style="color: #1b4f8a; font-weight: 700; font-size: 12px"
                >Sisa Tagihan Pasien</span
              >
              <span style="color: #1b4f8a; font-weight: 700; font-size: 12px">{{
                'Rp ' + tagihanDipilih.breakdown.sisaTagihanPasien.toLocaleString('id-ID')
              }}</span>
            </div>
          </div>

          <!-- Total -->
          <div
            :style="{
              background: tagihanDipilih.jaminan === 'BPJS' ? '#F0FDF4' : '#1b4f8a',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }"
          >
            <div
              :style="{
                color: tagihanDipilih.jaminan === 'BPJS' ? '#6B7280' : 'rgba(255, 255, 255, 0.8)',
                fontSize: '14px',
              }"
            >
              {{
                tagihanDipilih.jaminan === 'BPJS' ? 'Yang Harus Dibayar Pasien' : 'Total Tagihan'
              }}
            </div>
            <div
              :style="{
                fontFamily: 'Plus Jakarta Sans',
                fontSize: '22px',
                fontWeight: '700',
                color: tagihanDipilih.jaminan === 'BPJS' ? '#16A34A' : 'white',
              }"
            >
              {{
                tagihanDipilih.jaminan === 'BPJS'
                  ? 'Rp ' + tagihanDipilih.breakdown.sisaTagihanPasien.toLocaleString('id-ID')
                  : tagihanDipilih.total
              }}
            </div>
          </div>
        </q-card-section>

        <q-card-actions style="padding: 0 28px 24px">
          <q-btn
            outline
            color="primary"
            style="border-radius: 8px; font-size: 13px"
            @click="cetakInvoice(tagihanDipilih)"
          >
            <AppIcon name="print" size="16px" color="#1B4F8A" style="margin-right: 6px" />
            Cetak Invoice
          </q-btn>
          <q-space />
          <q-btn
            v-if="tagihanDipilih.status !== 'Lunas'"
            color="primary"
            unelevated
            label="Proses Pembayaran"
            style="border-radius: 8px; font-size: 13px"
            @click="openProsesPaymentAndCloseDetail(tagihanDipilih)"
          />
          <q-btn
            flat
            color="grey-6"
            label="Tutup"
            v-close-popup
            style="border-radius: 8px; font-size: 13px"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Proses Pembayaran -->
    <q-dialog v-model="dialogPayment" full-width>
      <q-card style="max-width: 500px; border-radius: 16px; margin: auto">
        <!-- Header -->
        <q-card-section style="padding: 28px 28px 0">
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div>
              <div
                style="
                  font-family: 'Plus Jakarta Sans', sans-serif;
                  font-size: 18px;
                  font-weight: 700;
                  color: #1a1a2e;
                "
              >
                Proses Pembayaran
              </div>
              <div style="font-size: 13px; color: #9ca3af; margin-top: 4px">
                {{ tagihanDipilih.noTagihan }}
              </div>
            </div>
            <q-btn flat round icon="close" v-close-popup />
          </div>
        </q-card-section>

        <q-card-section style="padding: 24px; max-height: 70vh; overflow-y: auto">
          <!-- Info Pasien -->
          <div style="margin-bottom: 16px">
            <div
              style="
                font-size: 11px;
                color: #9ca3af;
                font-weight: 600;
                text-transform: uppercase;
                margin-bottom: 8px;
              "
            >
              Pasien
            </div>
            <div style="font-size: 14px; font-weight: 600; color: #1a1a2e">
              {{ tagihanDipilih.pasien }}
            </div>
            <div style="font-size: 12px; color: #6b7280">{{ tagihanDipilih.noRM }}</div>
          </div>

          <q-separator />

          <!-- Rincian Tagihan Breakdown -->
          <div style="margin: 16px 0">
            <div
              style="
                font-size: 11px;
                color: #9ca3af;
                font-weight: 600;
                text-transform: uppercase;
                margin-bottom: 12px;
              "
            >
              Rincian Biaya
            </div>

            <!-- Rincian Items -->
            <div
              style="background: #f9fafb; border-radius: 8px; padding: 12px; margin-bottom: 12px"
            >
              <div v-for="(rincian, rIdx) in tagihanDipilih.rincian" :key="rIdx">
                <!-- Kategori Header -->
                <div
                  :style="{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#1a1a2e',
                    paddingBottom: '8px',
                    marginBottom: '8px',
                    borderBottom: '1px solid #e5e7eb',
                  }"
                >
                  <span>{{ rincian.kategori }}</span>
                  <span style="color: #1b4f8a">{{ rincian.total }}</span>
                </div>
                <!-- Detail Items -->
                <div
                  v-for="(item, iIdx) in rincian.items"
                  :key="iIdx"
                  :style="{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '11px',
                    color: '#6b7280',
                    paddingLeft: '12px',
                    marginBottom:
                      iIdx < rincian.items.length - 1
                        ? '6px'
                        : rIdx < tagihanDipilih.rincian.length - 1
                          ? '8px'
                          : '0',
                  }"
                >
                  <div style="display: flex; align-items: center; gap: 6px; flex: 1">
                    <span>• {{ item.nama }}</span>
                    <div
                      v-if="tagihanDipilih.jaminan === 'BPJS' && item.bpjsCovered > 0"
                      style="
                        display: inline-block;
                        padding: 2px 6px;
                        background: #e0f2fe;
                        border-radius: 100px;
                        font-size: 9px;
                        font-weight: 600;
                        color: #0369a1;
                        text-transform: uppercase;
                        white-space: nowrap;
                      "
                    >
                      💊 BPJS
                    </div>
                  </div>
                  <span style="color: #1a1a2e">{{ item.harga }}</span>
                </div>
              </div>
            </div>

            <!-- Breakdown Calculation -->
            <div style="font-size: 12px">
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 8px;
                  padding-bottom: 8px;
                  border-bottom: 1px dashed #e5e7eb;
                "
              >
                <span style="color: #6b7280">Subtotal</span>
                <span style="color: #1a1a2e; font-weight: 500"
                  >Rp {{ tagihanDipilih.breakdown.subtotal.toLocaleString('id-ID') }}</span
                >
              </div>

              <div
                v-if="tagihanDipilih.breakdown.diskon > 0"
                style="
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 8px;
                  color: #16a34a;
                "
              >
                <span>Diskon</span>
                <span>-Rp {{ tagihanDipilih.breakdown.diskon.toLocaleString('id-ID') }}</span>
              </div>

              <div
                v-if="tagihanDipilih.breakdown.biayaAdmin > 0"
                style="display: flex; justify-content: space-between; margin-bottom: 8px"
              >
                <span style="color: #6b7280">Biaya Admin</span>
                <span style="color: #1a1a2e; font-weight: 500"
                  >Rp {{ tagihanDipilih.breakdown.biayaAdmin.toLocaleString('id-ID') }}</span
                >
              </div>

              <div
                v-if="tagihanDipilih.breakdown.ppn > 0"
                style="display: flex; justify-content: space-between; margin-bottom: 8px"
              >
                <span style="color: #6b7280">PPN</span>
                <span style="color: #1a1a2e; font-weight: 500"
                  >Rp {{ tagihanDipilih.breakdown.ppn.toLocaleString('id-ID') }}</span
                >
              </div>

              <!-- Show BPJS Info -->
              <div
                v-if="
                  tagihanDipilih.jaminan === 'BPJS' &&
                  Object.keys(tagihanDipilih.breakdown.bpjsCoverage).length > 0
                "
                style="
                  margin-top: 12px;
                  padding: 12px;
                  background: #eff6ff;
                  border-radius: 8px;
                  border-left: 3px solid #1b4f8a;
                "
              >
                <div style="font-size: 11px; color: #1b4f8a; font-weight: 600; margin-bottom: 8px">
                  💊 COVERAGE BPJS
                </div>
                <div
                  v-for="(amount, item) in tagihanDipilih.breakdown.bpjsCoverage"
                  :key="item"
                  style="
                    font-size: 12px;
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 4px;
                  "
                >
                  <span style="color: #0d5e4e; text-transform: capitalize">{{ item }}</span>
                  <span style="color: #16a34a; font-weight: 600"
                    >Rp {{ amount.toLocaleString('id-ID') }}</span
                  >
                </div>
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    margin-top: 8px;
                    padding-top: 8px;
                    border-top: 1px solid rgba(27, 79, 138, 0.2);
                  "
                >
                  <span style="font-size: 12px; color: #1b4f8a; font-weight: 600"
                    >Ditanggung BPJS</span
                  >
                  <span style="font-size: 12px; color: #1b4f8a; font-weight: 700"
                    >Rp
                    {{ tagihanDipilih.breakdown.ditanggungPenjamin.toLocaleString('id-ID') }}</span
                  >
                </div>
              </div>
            </div>
          </div>

          <q-separator style="margin: 16px 0" />

          <!-- Total Tagihan -->
          <div
            :style="{
              background: tagihanDipilih.jaminan === 'BPJS' ? '#F0FDF4' : '#F0FDF4',
              borderRadius: '12px',
              padding: '16px',
              border: '2px solid #bbf7d0',
              marginBottom: '16px',
              marginTop: '12px',
            }"
          >
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div style="font-size: 13px; color: #6b7280; font-weight: 600">
                {{ tagihanDipilih.jaminan === 'BPJS' ? 'YANG HARUS DIBAYAR' : 'TOTAL TAGIHAN' }}
              </div>
              <div
                style="
                  font-family: 'Plus Jakarta Sans', sans-serif;
                  font-size: 22px;
                  font-weight: 700;
                  color: #16a34a;
                "
              >
                {{
                  tagihanDipilih.jaminan === 'BPJS'
                    ? 'Rp ' + tagihanDipilih.breakdown.sisaTagihanPasien.toLocaleString('id-ID')
                    : 'Rp ' + tagihanDipilih.breakdown.totalTagihan.toLocaleString('id-ID')
                }}
              </div>
            </div>
            <div
              v-if="tagihanDipilih.jaminan === 'BPJS'"
              style="
                display: flex;
                justify-content: space-between;
                margin-top: 12px;
                padding-top: 12px;
                border-top: 1px dashed #bbf7d0;
                font-size: 12px;
              "
            >
              <span style="color: #6b7280">Total Tagihan</span>
              <span style="color: #16a34a; font-weight: 700"
                >Rp {{ tagihanDipilih.breakdown.totalTagihan.toLocaleString('id-ID') }}</span
              >
            </div>
            <div
              v-if="tagihanDipilih.jaminan === 'BPJS'"
              style="
                display: flex;
                justify-content: space-between;
                margin-top: 8px;
                font-size: 12px;
              "
            >
              <span style="color: #6b7280">Ditanggung BPJS</span>
              <span style="color: #16a34a; font-weight: 700"
                >Rp {{ tagihanDipilih.breakdown.ditanggungPenjamin.toLocaleString('id-ID') }}</span
              >
            </div>
          </div>

          <!-- Metode Pembayaran Selection -->
          <div style="margin-bottom: 12px">
            <div
              style="
                font-size: 11px;
                color: #9ca3af;
                font-weight: 600;
                text-transform: uppercase;
                margin-bottom: 12px;
              "
            >
              Metode Pembayaran
            </div>
            <q-select
              v-model="formPayment.metodePembayaran"
              :options="['Tunai', 'Transfer Bank', 'QRIS', 'Kartu Debit', 'BPJS']"
              outlined
              dense
              color="primary"
              emit-value
              map-options
              @update:model-value="resetFormPaymentFields"
            />
          </div>

          <!-- Conditional Content by Payment Method -->

          <!-- TUNAI -->
          <div
            v-if="formPayment.metodePembayaran === 'Tunai'"
            style="display: flex; flex-direction: column; gap: 12px"
          >
            <q-input
              v-model="formPayment.jumlahBayar"
              label="Jumlah Bayar"
              outlined
              dense
              color="primary"
              type="number"
              :value="
                tagihanDipilih.breakdown.sisaTagihanPasien || tagihanDipilih.breakdown.totalTagihan
              "
            />
            <q-input
              v-model="formPayment.uangDiterima"
              label="Uang Diterima"
              outlined
              dense
              color="primary"
              type="number"
            />

            <div
              v-if="Number(formPayment.uangDiterima) && Number(formPayment.jumlahBayar)"
              style="
                background: #f0fdf4;
                border-radius: 8px;
                padding: 12px;
                border: 1px solid #bbf7d0;
              "
            >
              <div style="display: flex; justify-content: space-between; font-size: 13px">
                <span style="color: #6b7280">Kembalian</span>
                <span style="font-weight: 700; color: #16a34a; font-size: 15px">
                  Rp {{ kembalian.toLocaleString('id-ID') }}
                </span>
              </div>
            </div>

            <div
              style="
                background: #fef2f2;
                border-radius: 8px;
                padding: 12px;
                border-left: 3px solid #e74c3c;
                font-size: 12px;
                color: #6b7280;
              "
            >
              ⚠️ Pastikan uang diterima >= jumlah bayar agar ada kembalian yang akurat
            </div>
          </div>

          <!-- TRANSFER BANK -->
          <div
            v-if="formPayment.metodePembayaran === 'Transfer Bank'"
            style="display: flex; flex-direction: column; gap: 12px"
          >
            <q-select
              v-model="formPayment.bank"
              :options="bankOptions"
              option-value="value"
              option-label="label"
              outlined
              dense
              color="primary"
              label="Pilih Bank Tujuan"
              emit-value
            />

            <div
              v-if="selectedBank"
              style="
                background: #eff6ff;
                border-radius: 12px;
                padding: 16px;
                border: 1px solid #bae6fd;
              "
            >
              <div
                style="
                  font-size: 11px;
                  color: #1b4f8a;
                  font-weight: 600;
                  text-transform: uppercase;
                  margin-bottom: 12px;
                "
              >
                Virtual Account
              </div>
              <div
                style="
                  background: white;
                  border-radius: 8px;
                  padding: 14px;
                  margin-bottom: 12px;
                  border: 2px dashed #1b4f8a;
                  text-align: center;
                "
              >
                <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px">No. Rekening</div>
                <div
                  style="
                    font-family: 'Courier New', monospace;
                    font-size: 18px;
                    font-weight: 700;
                    color: #1b4f8a;
                    letter-spacing: 2px;
                  "
                >
                  {{ selectedBank.rekening }}
                </div>
              </div>
              <div
                style="
                  background: white;
                  border-radius: 8px;
                  padding: 12px;
                  border: 1px solid #e5e7eb;
                "
              >
                <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px">Bank</div>
                <div style="font-size: 14px; font-weight: 600; color: #1a1a2e">
                  {{ selectedBank.label }}
                </div>
              </div>
            </div>

            <div
              style="
                background: #f0fdf4;
                border-radius: 8px;
                padding: 12px;
                border-left: 3px solid #16a34a;
                font-size: 12px;
                color: #6b7280;
              "
            >
              ✅ Nominal transfer otomatis Rp
              {{
                (
                  tagihanDipilih.breakdown.sisaTagihanPasien ||
                  tagihanDipilih.breakdown.totalTagihan
                ).toLocaleString('id-ID')
              }}
              (tidak ada kembalian)
            </div>
          </div>

          <!-- QRIS -->
          <div
            v-if="formPayment.metodePembayaran === 'QRIS'"
            style="display: flex; flex-direction: column; gap: 12px"
          >
            <div
              style="
                background: #f5f3ff;
                border-radius: 12px;
                padding: 20px;
                border: 1px solid #e9d5ff;
                text-align: center;
              "
            >
              <div style="font-size: 12px; color: #7c3aed; font-weight: 600; margin-bottom: 12px">
                QR CODE PEMBAYARAN
              </div>
              <div
                style="
                  width: 200px;
                  height: 200px;
                  margin: 0 auto;
                  background: white;
                  border: 2px solid #e9d5ff;
                  border-radius: 8px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                "
              >
                <div style="text-align: center">
                  <div style="font-size: 40px; margin-bottom: 8px">📱</div>
                  <div style="font-size: 11px; color: #9ca3af">Scan untuk pembayaran</div>
                </div>
              </div>
            </div>
            <div
              style="
                background: #f0fdf4;
                border-radius: 8px;
                padding: 12px;
                border-left: 3px solid #16a34a;
                font-size: 12px;
                color: #6b7280;
              "
            >
              ✅ Nominal pembayaran Rp
              {{
                (
                  tagihanDipilih.breakdown.sisaTagihanPasien ||
                  tagihanDipilih.breakdown.totalTagihan
                ).toLocaleString('id-ID')
              }}
              (tidak ada kembalian)
            </div>
          </div>

          <!-- KARTU DEBIT -->
          <div
            v-if="formPayment.metodePembayaran === 'Kartu Debit'"
            style="display: flex; flex-direction: column; gap: 12px"
          >
            <div
              style="
                background: linear-gradient(135deg, #1b4f8a, #2d9596);
                border-radius: 12px;
                padding: 20px;
                color: white;
                margin-bottom: 12px;
              "
            >
              <div
                style="font-size: 11px; font-weight: 600; margin-bottom: 24px; letter-spacing: 2px"
              >
                MEDISIN HEALTHCARE
              </div>
              <div
                style="font-size: 18px; font-weight: 700; letter-spacing: 3px; margin-bottom: 16px"
              >
                •••• •••• •••• ••••
              </div>
              <div style="display: flex; justify-content: space-between">
                <div style="font-size: 11px">CARDHOLDER</div>
                <div style="font-size: 11px">VALID THRU</div>
              </div>
              <div style="display: flex; justify-content: space-between">
                <div style="font-size: 12px; font-weight: 600">
                  {{ tagihanDipilih.pasien.split(' ')[0].toUpperCase() }}
                </div>
                <div style="font-size: 12px; font-weight: 600">12/25</div>
              </div>
            </div>

            <div
              style="
                background: #f0fdf4;
                border-radius: 8px;
                padding: 12px;
                border-left: 3px solid #16a34a;
                font-size: 12px;
                color: #6b7280;
              "
            >
              ✅ Nominal pembayaran Rp
              {{
                (
                  tagihanDipilih.breakdown.sisaTagihanPasien ||
                  tagihanDipilih.breakdown.totalTagihan
                ).toLocaleString('id-ID')
              }}
              (tidak ada kembalian)
            </div>

            <q-input
              label="CVV"
              outlined
              dense
              color="primary"
              type="password"
              placeholder="•••"
              maxlength="3"
              style="width: 120px"
            />
          </div>

          <!-- BPJS -->
          <div
            v-if="formPayment.metodePembayaran === 'BPJS'"
            style="display: flex; flex-direction: column; gap: 12px"
          >
            <div
              style="
                background: #eff6ff;
                border-radius: 12px;
                padding: 16px;
                border: 1px solid #bae6fd;
              "
            >
              <div style="font-size: 12px; color: #1b4f8a; font-weight: 600; margin-bottom: 12px">
                ✅ Pembayaran via BPJS
              </div>
              <div style="font-size: 13px; color: #6b7280; line-height: 1.6">
                Pasien hanya perlu menunjukkan kartu BPJS. Sistem akan otomatis memproses klaim ke
                BPJS.
              </div>
              <div
                style="
                  margin-top: 12px;
                  padding-top: 12px;
                  border-top: 1px solid #bae6fd;
                  font-size: 12px;
                "
              >
                <div style="color: #1b4f8a; font-weight: 600; margin-bottom: 6px">
                  Yang Ditanggung BPJS:
                </div>
                <div style="color: #16a34a; font-weight: 600">
                  Rp {{ tagihanDipilih.breakdown.ditanggungPenjamin.toLocaleString('id-ID') }}
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <!-- Actions -->
        <q-card-actions style="padding: 0 24px 24px">
          <q-btn
            flat
            color="grey-6"
            label="Batal"
            v-close-popup
            style="border-radius: 8px; font-size: 13px"
          />
          <q-space />
          <q-btn
            color="primary"
            unelevated
            label="Konfirmasi Pembayaran"
            style="border-radius: 8px; font-size: 13px; padding: 8px 24px"
            :disable="!formPaymentValid"
            @click="konfirmasiPayment"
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
const search = ref('')
const filterStatus = ref('Semua')
const dialogDetail = ref(false)
const dialogPayment = ref(false)
const tagihanDipilih = ref({})
const expandedRincian = ref({}) // 🔓 Untuk tracking accordion mana yang dibuka

const statusOptions = ['Semua', 'Belum Lunas', 'Sebagian', 'Lunas']

const formPayment = ref({
  metodePembayaran: '',
  bank: '',
  jumlahBayar: '',
  uangDiterima: '',
  nomorVirtualAccount: '',
  qrisCode: '',
})

const bankOptions = [
  { label: 'BCA', value: 'BCA', rekening: '1234567890' },
  { label: 'BNI', value: 'BNI', rekening: '1234567891' },
  { label: 'BRI', value: 'BRI', rekening: '1234567892' },
  { label: 'Mandiri', value: 'Mandiri', rekening: '1234567893' },
]

const formPaymentValid = computed(() => {
  const { metodePembayaran, jumlahBayar } = formPayment.value
  if (!metodePembayaran || !jumlahBayar) return false

  if (metodePembayaran === 'Tunai') {
    return formPayment.value.uangDiterima !== ''
  }
  if (metodePembayaran === 'Transfer Bank') {
    return formPayment.value.bank !== ''
  }
  return true
})

const kembalian = computed(() => {
  const uang = Number(formPayment.value.uangDiterima) || 0
  const bayar = Number(formPayment.value.jumlahBayar) || 0
  return Math.max(0, uang - bayar)
})

const selectedBank = computed(() => {
  return bankOptions.find((b) => b.value === formPayment.value.bank)
})

const stats = [
  {
    label: 'Total Tagihan Hari Ini',
    value: 'Rp 4,2 Jt',
    icon: 'receipt_long',
    iconBg: '#EFF6FF',
    iconColor: '#1B4F8A',
  },
  { label: 'Belum Lunas', value: '8', icon: 'pending', iconBg: '#FEF2F2', iconColor: '#E74C3C' },
  { label: 'Lunas', value: '16', icon: 'check_circle', iconBg: '#F0FDF4', iconColor: '#16A34A' },
  {
    label: 'Pendapatan Bulan Ini',
    value: 'Rp 48 Jt',
    icon: 'payments',
    iconBg: '#F5F3FF',
    iconColor: '#7C3AED',
  },
]

const columns = [
  { name: 'noTagihan', label: 'No. Tagihan', field: 'noTagihan', align: 'left', sortable: true },
  { name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left' },
  { name: 'pasien', label: 'Pasien', field: 'pasien', align: 'left' },
  { name: 'poli', label: 'Poli', field: 'poli', align: 'left' },
  { name: 'jaminan', label: 'Jaminan', field: 'jaminan', align: 'left' },
  { name: 'total', label: 'Total', field: 'total', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'aksi', label: '', field: 'aksi', align: 'left' },
]

const tagihan = ref([
  {
    id: 1,
    noTagihan: 'INV-001',
    tanggal: '2025-04-01',
    pasien: 'Budi Santoso',
    noRM: 'RM-001',
    poli: 'Poli Umum',
    jaminan: 'BPJS',
    total: 'Rp 150.000',
    status: 'Lunas',
    rincian: [
      {
        kategori: 'Biaya Konsultasi',
        total: 'Rp 75.000',
        items: [
          {
            nama: 'Pemeriksaan Dokter',
            harga: 'Rp 50.000',
            hargaNumerik: 50000,
            bpjsCovered: 50000,
          },
          { nama: 'Catatan Medis', harga: 'Rp 25.000', hargaNumerik: 25000, bpjsCovered: 25000 },
        ],
      },
      {
        kategori: 'Biaya Obat',
        total: 'Rp 50.000',
        items: [
          {
            nama: 'Amoxicillin 500mg x 10',
            harga: 'Rp 30.000',
            hargaNumerik: 30000,
            bpjsCovered: 0,
          },
          { nama: 'Vitsin Forte', harga: 'Rp 20.000', hargaNumerik: 20000, bpjsCovered: 0 },
        ],
      },
      {
        kategori: 'Biaya Administrasi',
        total: 'Rp 25.000',
        items: [
          { nama: 'Biaya Pendaftaran', harga: 'Rp 15.000', hargaNumerik: 15000, bpjsCovered: 0 },
          { nama: 'Biaya Rekam Medis', harga: 'Rp 10.000', hargaNumerik: 10000, bpjsCovered: 0 },
        ],
      },
    ],
    breakdown: {
      subtotal: 150000,
      diskon: 0,
      biayaAdmin: 0,
      ppn: 0,
      totalTagihan: 150000,
      ditanggungPenjamin: 75000,
      sisaTagihanPasien: 75000,
      bpjsCoverage: { konsultasi: 75000, obat: 0, admin: 0 },
    },
  },
  {
    id: 2,
    noTagihan: 'INV-002',
    tanggal: '2025-04-01',
    pasien: 'Siti Rahayu',
    noRM: 'RM-002',
    poli: 'Poli Gigi',
    jaminan: 'Umum',
    total: 'Rp 450.000',
    status: 'Belum Lunas',
    rincian: [
      {
        kategori: 'Biaya Konsultasi',
        total: 'Rp 100.000',
        items: [
          {
            nama: 'Pemeriksaan Dokter Gigi',
            harga: 'Rp 100.000',
            hargaNumerik: 100000,
            bpjsCovered: 0,
          },
        ],
      },
      {
        kategori: 'Biaya Tindakan',
        total: 'Rp 300.000',
        items: [
          { nama: 'Penambalan Gigi', harga: 'Rp 300.000', hargaNumerik: 300000, bpjsCovered: 0 },
        ],
      },
      {
        kategori: 'Biaya Obat',
        total: 'Rp 50.000',
        items: [
          { nama: 'Obat Kumur', harga: 'Rp 30.000', hargaNumerik: 30000, bpjsCovered: 0 },
          { nama: 'Analgesik', harga: 'Rp 20.000', hargaNumerik: 20000, bpjsCovered: 0 },
        ],
      },
    ],
    breakdown: {
      subtotal: 450000,
      diskon: 0,
      biayaAdmin: 0,
      ppn: 0,
      totalTagihan: 450000,
      ditanggungPenjamin: 0,
      sisaTagihanPasien: 450000,
      bpjsCoverage: {},
    },
  },
  {
    id: 3,
    noTagihan: 'INV-003',
    tanggal: '2025-04-02',
    pasien: 'Ahmad Fauzi',
    noRM: 'RM-003',
    poli: 'Poli Anak',
    jaminan: 'BPJS',
    total: 'Rp 200.000',
    status: 'Belum Lunas',
    rincian: [
      {
        kategori: 'Biaya Konsultasi',
        total: 'Rp 75.000',
        items: [
          {
            nama: 'Pemeriksaan Dokter Spesialis',
            harga: 'Rp 75.000',
            hargaNumerik: 75000,
            bpjsCovered: 75000,
          },
        ],
      },
      {
        kategori: 'Biaya Lab',
        total: 'Rp 85.000',
        items: [
          { nama: 'Tes Darah Lengkap', harga: 'Rp 50.000', hargaNumerik: 50000, bpjsCovered: 0 },
          { nama: 'Urinalisis', harga: 'Rp 35.000', hargaNumerik: 35000, bpjsCovered: 0 },
        ],
      },
      {
        kategori: 'Biaya Obat',
        total: 'Rp 40.000',
        items: [
          {
            nama: 'Paracetamol 500mg x 20',
            harga: 'Rp 40.000',
            hargaNumerik: 40000,
            bpjsCovered: 0,
          },
        ],
      },
    ],
    breakdown: {
      subtotal: 200000,
      diskon: 0,
      biayaAdmin: 0,
      ppn: 0,
      totalTagihan: 200000,
      ditanggungPenjamin: 75000,
      sisaTagihanPasien: 125000,
      bpjsCoverage: { konsultasi: 75000, lab: 0, obat: 0 },
    },
  },
  {
    id: 4,
    noTagihan: 'INV-004',
    tanggal: '2025-04-02',
    pasien: 'Dewi Lestari',
    noRM: 'RM-004',
    poli: 'Poli Umum',
    jaminan: 'Umum',
    total: 'Rp 175.000',
    status: 'Lunas',
    rincian: [
      {
        kategori: 'Biaya Konsultasi',
        total: 'Rp 75.000',
        items: [
          { nama: 'Pemeriksaan Dokter', harga: 'Rp 50.000', hargaNumerik: 50000, bpjsCovered: 0 },
          { nama: 'Konsultasi Lanjutan', harga: 'Rp 25.000', hargaNumerik: 25000, bpjsCovered: 0 },
        ],
      },
      {
        kategori: 'Biaya Obat',
        total: 'Rp 75.000',
        items: [
          { nama: 'Antibiotik', harga: 'Rp 45.000', hargaNumerik: 45000, bpjsCovered: 0 },
          { nama: 'Vitamin', harga: 'Rp 30.000', hargaNumerik: 30000, bpjsCovered: 0 },
        ],
      },
      {
        kategori: 'Biaya Administrasi',
        total: 'Rp 25.000',
        items: [
          { nama: 'Biaya Pendaftaran', harga: 'Rp 15.000', hargaNumerik: 15000, bpjsCovered: 0 },
          { nama: 'Biaya Berkas', harga: 'Rp 10.000', hargaNumerik: 10000, bpjsCovered: 0 },
        ],
      },
    ],
    breakdown: {
      subtotal: 175000,
      diskon: 0,
      biayaAdmin: 0,
      ppn: 0,
      totalTagihan: 175000,
      ditanggungPenjamin: 0,
      sisaTagihanPasien: 175000,
      bpjsCoverage: {},
    },
  },
])

const filteredTagihan = computed(() => {
  return tagihan.value.filter((t) => {
    const matchSearch =
      search.value === '' ||
      t.pasien.toLowerCase().includes(search.value.toLowerCase()) ||
      t.noRM.includes(search.value)
    const matchStatus = filterStatus.value === 'Semua' || t.status === filterStatus.value
    return matchSearch && matchStatus
  })
})

function lihatDetail(row) {
  tagihanDipilih.value = row
  dialogDetail.value = true
}

function prosesPayment(row) {
  tagihanDipilih.value = row
  formPayment.value = {
    metodePembayaran: '',
    bank: '',
    jumlahBayar: '',
    uangDiterima: '',
    nomorVirtualAccount: '',
    qrisCode: '',
  }
  dialogPayment.value = true
}

// 🔧 Method untuk handle multiple actions (avoid multiline @click)
function openProsesPaymentAndCloseDetail(row) {
  console.log('🔍 Button diklik, row:', row)
  dialogDetail.value = false // ✅ Tutup dialog detail DULU
  setTimeout(() => {
    prosesPayment(row) // ✅ Baru buka dialog pembayaran
  }, 100) // Delay 100ms agar dialog detail benar-benar tutup
}

// 🔧 Method untuk reset form payment
function resetFormPaymentFields() {
  formPayment.value.bank = ''
  formPayment.value.jumlahBayar = ''
  formPayment.value.uangDiterima = ''
}

function cetakInvoice(row) {
  $q.notify({ type: 'info', message: `Mencetak invoice ${row.noTagihan}...`, position: 'top' })
}

function konfirmasiPayment() {
  const metodePembayaran = formPayment.value.metodePembayaran
  let pesan = ''

  if (metodePembayaran === 'Tunai') {
    const change = kembalian.value
    pesan = `Pembayaran tunai sebesar Rp ${Number(formPayment.value.jumlahBayar).toLocaleString('id-ID')} berhasil. Kembalian: Rp ${change.toLocaleString('id-ID')}`
  } else if (metodePembayaran === 'Transfer Bank') {
    pesan = `Pembayaran via ${formPayment.value.bank} berhasil. Tunggu verifikasi dari bank.`
  } else if (metodePembayaran === 'QRIS') {
    pesan = `QR Code telah ditampilkan. Tunggu konfirmasi pembayaran.`
  } else if (metodePembayaran === 'Kartu Debit') {
    pesan = `Pembayaran kartu debit sedang diproses...`
  } else if (metodePembayaran === 'BPJS') {
    pesan = `Klaim BPJS telah diajukan. Tunggu konfirmasi dari pihak BPJS.`
  }

  tagihanDipilih.value.status = 'Lunas'
  $q.notify({ type: 'positive', message: pesan, position: 'top', timeout: 3000 })
  dialogPayment.value = false
  formPayment.value = {
    metodePembayaran: '',
    bank: '',
    jumlahBayar: '',
    uangDiterima: '',
    nomorVirtualAccount: '',
    qrisCode: '',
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
  color: #1a1a2e;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #6b7280;
}

.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

/* iOS Style - Border Radius Besar */
.ios-input :deep(.q-field__control) {
  border-radius: 10px !important;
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

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.pasien-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1b4f8a, #2d9596);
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
  border-bottom: 1px solid #f3f4f6;
  font-size: 13px;
}

.detail-label {
  color: #6b7280;
}
.detail-value {
  font-weight: 500;
  color: #1a1a2e;
}
</style>
