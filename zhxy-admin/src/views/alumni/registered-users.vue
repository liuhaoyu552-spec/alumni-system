<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>注册用户管理</span>
          <el-button size="small" @click="fetchData">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="用户名/手机号/姓名" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="registerTime" label="注册时间" width="160" />
        <el-table-column prop="lastLoginTime" label="最后登录" width="160" />
        <el-table-column prop="identityAuthStatus" label="校友卡认证" width="110">
          <template #default="{ row }">
            <el-tag :type="row.identityAuthStatus === 1 ? 'success' : 'warning'" size="small">
              {{ row.identityAuthStatus === 1 ? '已认证' : '未认证' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showDetail(row)">详情</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="pagination.page" v-model:page-size="pagination.size"
        :total="pagination.total" layout="total, sizes, prev, pager, next"
        @size-change="fetchData" @current-change="fetchData" :page-sizes="[10,20,50,100]"
      />

      <el-dialog v-model="detailVisible" title="用户详情" width="500px">
        <el-descriptions :column="2" border v-if="detail">
          <el-descriptions-item label="用户名">{{ detail.username || '-' }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detail.phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="姓名">{{ detail.realName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ detail.gender || '-' }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ detail.email || '-' }}</el-descriptions-item>
          <el-descriptions-item label="微信号">{{ detail.wechat || '-' }}</el-descriptions-item>
          <el-descriptions-item label="院系">{{ detail.college || detail.education || '-' }}</el-descriptions-item>
          <el-descriptions-item label="专业">{{ detail.major || '-' }}</el-descriptions-item>
          <el-descriptions-item label="工作单位">{{ detail.company || '-' }}</el-descriptions-item>
          <el-descriptions-item label="职务">{{ detail.position || '-' }}</el-descriptions-item>
          <el-descriptions-item label="所在城市">{{ detail.currentCity || '-' }}</el-descriptions-item>
          <el-descriptions-item label="行业">{{ detail.industry || '-' }}</el-descriptions-item>
          <el-descriptions-item label="注册时间" :span="2">{{ detail.registerTime || detail.createTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="最后登录" :span="2">{{ detail.lastLoginTime || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const searchForm = reactive({ keyword: '' });
const pagination = reactive({ page: 1, size: 20, total: 0 });
const tableData = ref([]);
const detailVisible = ref(false);
const detail = ref(null);

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const data = await get('/admin/alumni/users/page', {
      ...searchForm,
      page: pagination.page,
      size: pagination.size,
      registeredOnly: true,
      authStatus: -1,
    });
    tableData.value = data.records || [];
    pagination.total = data.total || 0;
  } catch (e) { /* ignore */ } finally {
    loading.value = false;
  }
}

function resetSearch() {
  searchForm.keyword = '';
  fetchData();
}

function showDetail(row) {
  detail.value = row;
  detailVisible.value = true;
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该注册用户？', '提示', { type: 'warning' });
    await del('/admin/alumni/users/batch', { data: [id] });
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
