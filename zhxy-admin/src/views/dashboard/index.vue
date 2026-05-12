<template>
  <div class="dashboard">
    <div class="page-header">
      <h2 class="page-title">数据大屏</h2>
      <div class="header-right">
        <el-tag :type="autoRefresh ? 'success' : 'info'" size="small">{{ autoRefresh ? '自动刷新中' : '已暂停' }}</el-tag>
        <el-button size="small" @click="toggleRefresh">{{ autoRefresh ? '暂停' : '开启' }}刷新</el-button>
        <el-button size="small" type="primary" @click="refreshAll">手动刷新</el-button>
      </div>
    </div>

    <!-- 第一行：核心统计 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="item in coreStats" :key="item.label">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
            <div class="stat-icon-wrap" :style="{ backgroundColor: item.bg }">
              <el-icon :size="28" :color="item.color"><component :is="item.icon" /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 第二行：运营数据 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="item in opStats" :key="item.label">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-value small">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
            <div class="stat-icon-wrap small" :style="{ backgroundColor: item.bg }">
              <el-icon :size="22" :color="item.color"><component :is="item.icon" /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区 -->
    <el-row :gutter="20" style="margin-top:20px">
      <el-col :span="14">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>校友注册趋势（按毕业年份）</span>
              <el-tag size="small" type="info">近10年</el-tag>
            </div>
          </template>
          <div ref="chartRef" style="height: 360px" />
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>院系分布</span>
              <el-tag size="small" type="info">TOP 10</el-tag>
            </div>
          </template>
          <div ref="pieRef" style="height: 360px" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 第三行：地区分布 + 认证统计 -->
    <el-row :gutter="20" style="margin-top:20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>地区分布</span>
              <el-tag size="small" type="info">院系排行</el-tag>
            </div>
          </template>
          <div ref="mapRef" style="height: 400px" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>认证统计</span>
              <el-tag size="small" type="warning">认证率</el-tag>
            </div>
          </template>
          <div ref="authRef" style="height: 400px" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { get } from '@/api/request';

const coreStats = ref([
  { label: '校友总数', value: 0, icon: 'UserFilled', color: '#1677FF', bg: '#E6F4FF' },
  { label: '已认证校友', value: 0, icon: 'CircleCheckFilled', color: '#52C41A', bg: '#F0FFF4' },
  { label: '校友组织', value: 0, icon: 'OfficeBuilding', color: '#FA8C16', bg: '#FFF3E0' },
  { label: '捐赠总额(万元)', value: '0', icon: 'Money', color: '#F5222D', bg: '#FFF0F0' },
]);

const opStats = ref([
  { label: '注册校友', value: 0, icon: 'User', color: '#2F54EB', bg: '#F0F5FF' },
  { label: '学生档案', value: 0, icon: 'Document', color: '#13C2C2', bg: '#E6FFFB' },
  { label: '教职工档案', value: 0, icon: 'School', color: '#722ED1', bg: '#F9F0FF' },
  { label: '校友卡', value: 0, icon: 'CreditCard', color: '#EB2F96', bg: '#FFF0F6' },
]);

const chartRef = ref(null);
const pieRef = ref(null);
const mapRef = ref(null);
const authRef = ref(null);
const autoRefresh = ref(false);
let timer = null;
let chartInst, pieInst, mapInst, authInst;

onMounted(async () => {
  await loadAllData();
  await nextTick();
  initCharts();
});

onUnmounted(() => {
  clearInterval(timer);
  chartInst?.dispose();
  pieInst?.dispose();
  mapInst?.dispose();
  authInst?.dispose();
});

let refreshing = false;
function toggleRefresh() {
  autoRefresh.value = !autoRefresh.value;
  if (autoRefresh.value) {
    timer = setInterval(async () => {
      if (refreshing) return;
      refreshing = true;
      await loadAllData();
      refreshing = false;
    }, 30000);
  } else {
    clearInterval(timer);
  }
}

async function refreshAll() {
  await loadAllData();
  initCharts();
}

async function loadAllData() {
  try {
    const overview = await get('/admin/alumni/stats/overview');
    if (overview) {
      coreStats.value[0].value = overview.totalAlumni || 0;
      coreStats.value[1].value = overview.authAlumni || 0;
      coreStats.value[2].value = overview.totalOrganizations || 0;
      if (overview.totalDonation != null) coreStats.value[3].value = (overview.totalDonation / 10000).toFixed(1);
      opStats.value[0].value = overview.registeredAlumni || 0;
      opStats.value[1].value = overview.totalStudents || 0;
      opStats.value[2].value = overview.totalTeachers || 0;
      opStats.value[3].value = overview.totalCards || 0;
    }
  } catch (e) { /* ignore */ }
}

function initCharts() { initLineChart(); initPieChart(); initMapChart(); initAuthChart(); }

function initLineChart() {
  const el = chartRef.value; if (!el) return;
  chartInst = echarts.init(el);
  get('/admin/alumni/stats/by-year').then(data => {
    if (!data || !data.length) return;
    chartInst.setOption({
      grid: { left: 60, right: 20, top: 20, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: data.map(d => d.year), axisLabel: { rotate: 45 } },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{
        data: data.map(d => d.count), type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#1677FF30' }, { offset: 1, color: '#1677FF05' }] } },
        itemStyle: { color: '#1677FF' }, lineStyle: { width: 3 },
      }],
    });
  }).catch(() => {});
}

function initPieChart() {
  const el = pieRef.value; if (!el) return;
  pieInst = echarts.init(el);
  get('/admin/alumni/stats/by-college').then(data => {
    if (!data || !data.length) return;
    pieInst.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { type: 'scroll', orient: 'vertical', right: 10, top: 20, bottom: 20 },
      series: [{
        type: 'pie', radius: ['45%', '72%'], center: ['40%', '52%'],
        label: { formatter: '{b}\n{d}%' },
        data: data.map(d => ({ name: d.name, value: d.count || d.value })),
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.3)' } },
        itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      }],
      color: ['#1677FF', '#52C41A', '#FA8C16', '#722ED1', '#EB2F96', '#13C2C2', '#F5222D', '#FAAD14', '#2F54EB', '#A0D911'],
    });
  }).catch(() => {});
}

function initMapChart() {
  const el = mapRef.value; if (!el) return;
  mapInst = echarts.init(el);
  get('/admin/alumni/stats/by-college').then(data => {
    if (!data || !data.length) return;
    mapInst.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 120, right: 30, top: 20, bottom: 20 },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: data.map(d => d.name).reverse(), axisLabel: { width: 100, overflow: 'truncate' } },
      series: [{
        data: data.map(d => d.value || d.count || 0).reverse(),
        type: 'bar',
        itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: '#1677FF' }, { offset: 1, color: '#69B1FF' }] }, borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right' },
      }],
    });
  }).catch(() => {});
}

function initAuthChart() {
  const el = authRef.value; if (!el) return;
  authInst = echarts.init(el);
  get('/admin/alumni/stats/overview').then(data => {
    if (!data) return;
    const auth = data.authAlumni || 0;
    const total = data.totalAlumni || 1;
    const unAuth = total - auth;
    authInst.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 10 },
      series: [{
        type: 'pie', radius: ['55%', '75%'], center: ['50%', '45%'],
        data: [
          { name: '已认证', value: auth, itemStyle: { color: '#52C41A' } },
          { name: '未认证', value: Math.max(0, unAuth), itemStyle: { color: '#D9D9D9' } },
        ],
        label: { formatter: '{b}\n{c}人 ({d}%)' },
        emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' } },
      }],
      graphic: [
        { type: 'text', left: 'center', top: '38%', style: { text: '认证率', textAlign: 'center', fill: '#666', fontSize: 14 } },
        { type: 'text', left: 'center', top: '47%', style: { text: (auth / total * 100).toFixed(1) + '%', textAlign: 'center', fill: '#1A1A1A', fontSize: 22, fontWeight: 'bold' } },
      ],
    });
  }).catch(() => {});
}
</script>

<style lang="scss" scoped>
.dashboard { padding: 0; }

.page-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
  .page-title { font-size: 22px; font-weight: 600; }
  .header-right { display: flex; align-items: center; gap: 8px; }
}

.stat-row { margin-bottom: 16px; }

.stat-card {
  .stat-content { display: flex; justify-content: space-between; align-items: center; }
  .stat-value { font-size: 32px; font-weight: 700; color: #1A1A1A; }
  .stat-value.small { font-size: 24px; }
  .stat-label { color: #999; margin-top: 4px; font-size: 14px; }
  .stat-icon-wrap {
    width: 56px; height: 56px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    &.small { width: 44px; height: 44px; border-radius: 10px; }
  }
}

.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
