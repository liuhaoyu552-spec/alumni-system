<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>校友活动管理</span>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="活动名称"><el-input v-model="searchForm.keyword" placeholder="请输入" clearable /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="草稿" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">搜索</el-button></el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="title" label="活动名称" min-width="200" />
        <el-table-column prop="activityType" label="类型" width="100" />
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="address" label="地点" width="160" />
        <el-table-column label="报名" width="120">
          <template #default="{ row }">{{ row.currentParticipants }}/{{ row.maxParticipants || '不限' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 0" type="success" link size="small" @click="approveActivity(row.id)">发布</el-button>
            <el-button v-if="row.status !== 2" type="danger" link size="small" @click="cancelActivity(row.id)">取消</el-button>
            <el-tag v-if="row.status === 2" type="info" size="small">已结束</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post } from '@/api/request';

const searchForm = reactive({ keyword: '', status: null });
const tableData = ref([]);
const loading = ref(false);

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const res = await get('/admin/alumni/activities', { page: 1, size: 100, keyword: searchForm.keyword, status: searchForm.status });
    if (res && res.records) tableData.value = res.records;
  } catch (e) { /* ignore */ } finally {
    loading.value = false;
  }
}

async function approveActivity(id) {
  try {
    await post('/admin/audit/approve', { type: 'activity', id });
    fetchData();
  } catch (e) { /* ignore */ }
}

async function cancelActivity(id) {
  try {
    await post('/admin/audit/reject', { type: 'activity', id });
    fetchData();
  } catch (e) { /* ignore */ }
}

function statusType(s) { return s === 0 ? 'info' : s === 1 ? 'success' : 'default'; }
function statusText(s) { return s === 0 ? '草稿' : s === 1 ? '进行中' : '已结束'; }
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
