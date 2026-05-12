<template>
  <div class="page-container">
    <h2 class="page-title">审批中心</h2>
    <el-tabs v-model="activeTab" type="card" @tab-change="fetchData">
      <el-tab-pane label="实名认证" name="realname" />
      <el-tab-pane label="校友身份" name="identity" />
      <el-tab-pane label="校友卡" name="card" />
      <el-tab-pane label="返校预约" name="visit" />
      <el-tab-pane label="班级/组织" name="class" />
      <el-tab-pane label="广场帖子" name="post" />
      <el-tab-pane label="校友企业" name="enterprise" />
    </el-tabs>
    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="id" label="编号" width="80" />
      <el-table-column prop="realName" label="申请人" width="120" />
      <el-table-column prop="createTime" label="申请时间" width="170" />
      <el-table-column label="详情" min-width="160">
        <template #default="{ row }">
          <span style="font-size:13px;color:#666">{{ auditDetail(row) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'warning'" size="small">
            {{ row.status === 1 ? '已通过' : row.status === 2 ? '已拒绝' : '待审核' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="success" size="small" @click="approve(row.id)">通过</el-button>
          <el-button type="danger" size="small" @click="reject(row.id)">拒绝</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="20" layout="total,prev,pager,next" @current-change="fetchData" style="margin-top:16px;justify-content:flex-end" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { get, post } from '@/api/request';

const activeTab = ref('realname');
const tableData = ref([]);
const loading = ref(false);
const page = ref(1);
const total = ref(0);

async function fetchData() {
  loading.value = true;
  try {
    const res = await get('/admin/audit/list', { type: activeTab.value, page: page.value, size: 20 });
    tableData.value = res.records || [];
    total.value = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function auditDetail(row) {
  switch (activeTab.value) {
    case 'realname': return row.realName + ' - ' + (row.idCard ? row.idCard.substring(0, 6) + '****' : '');
    case 'identity': return (row.studentNo || row.teacherNo || '') + ' - ' + (row.education || '') + ' - ' + (row.alumniType || '');
    case 'card': return '卡号: ' + (row.cardNo || '');
    case 'visit': return (row.visitType || '') + ' - ' + (row.visitDate || '') + ' ' + (row.visitorCount || 1) + '人';
    case 'class': return row.className || row.orgName || '';
    case 'post': return (row.content || '').substring(0, 60) + '...';
    case 'enterprise': return row.enterpriseName || '';
    default: return '';
  }
}

async function approve(id) {
  try {
    await post('/admin/audit/approve', { type: activeTab.value, id });
    fetchData();
  } catch (e) { /* ignore */ }
}

async function reject(id) {
  try {
    await post('/admin/audit/reject', { type: activeTab.value, id });
    fetchData();
  } catch (e) { /* ignore */ }
}

fetchData();
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
</style>
