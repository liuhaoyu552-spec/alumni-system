<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>校友卡管理</span>
          <div>
            <el-button size="small" type="primary" @click="fetchData">刷新</el-button>
            <el-button size="small" @click="exportCards">导出数据</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="卡号"><el-input v-model="searchForm.keyword" placeholder="卡号搜索" clearable @input="fetchData" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable @change="fetchData">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="cardNo" label="卡号" width="180" />
        <el-table-column prop="userId" label="用户ID" width="80" />
        <el-table-column prop="applyTime" label="申请时间" width="170" />
        <el-table-column prop="approveTime" label="审核时间" width="170" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.cardStatus === 1 ? 'success' : row.cardStatus === 2 ? 'danger' : 'warning'" size="small">
              {{ row.cardStatus === 1 ? '已通过' : row.cardStatus === 2 ? '已拒绝' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.cardStatus === 0" type="success" link size="small" @click="approveCard(row.id)">通过</el-button>
            <el-button v-if="row.cardStatus === 0" type="danger" link size="small" @click="rejectCard(row.id)">拒绝</el-button>
            <el-button type="primary" link size="small" @click="openEdit(row)">编辑</el-button>
            <el-button type="primary" link size="small" @click="viewDetail(row)">详情</el-button>
            <el-popconfirm title="确定删除该校友卡吗？" confirm-button-text="删除" cancel-button-text="取消" @confirm="deleteCard(row.id)">
              <template #reference>
                <el-button type="danger" link size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="pagination.page" :total="pagination.total" :page-size="20"
        layout="total, prev, pager, next" @current-change="fetchData" />
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="editVisible" title="编辑校友卡" width="500px" @closed="resetEditForm">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="80px">
        <el-form-item label="卡号" prop="cardNo">
          <el-input v-model="editForm.cardNo" placeholder="请输入卡号" />
        </el-form-item>
        <el-form-item label="状态" prop="cardStatus">
          <el-select v-model="editForm.cardStatus" style="width:100%">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit" :loading="editLoading">保存</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="校友卡详情" width="500px">
      <el-descriptions :column="2" border v-if="detail">
        <el-descriptions-item label="卡号">{{ detail.cardNo }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ detail.userId }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ detail.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ detail.approveTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detail.cardStatus === 1 ? 'success' : detail.cardStatus === 2 ? 'danger' : 'warning'" size="small">
            {{ detail.cardStatus === 1 ? '已通过' : detail.cardStatus === 2 ? '已拒绝' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const searchForm = reactive({ keyword: '', status: null });
const pagination = reactive({ page: 1, total: 0 });
const tableData = ref([]);
const detailVisible = ref(false);
const detail = ref(null);

// 编辑相关
const editVisible = ref(false);
const editLoading = ref(false);
const editFormRef = ref(null);
const editForm = reactive({ id: null, cardNo: '', cardStatus: 0 });
const editRules = {
  cardNo: [{ required: true, message: '请输入卡号', trigger: 'blur' }],
  cardStatus: [{ required: true, message: '请选择状态', trigger: 'change' }],
};

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const res = await get('/admin/alumni/cards/page', { page: pagination.page, size: 20, keyword: searchForm.keyword || undefined, status: searchForm.status != null ? searchForm.status : undefined });
    tableData.value = res.records || [];
    pagination.total = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function approveCard(id) {
  try { await post('/admin/audit/approve', { type: 'card', id }); ElMessage.success('已通过'); fetchData(); } catch (e) { /* ignore */ }
}

async function rejectCard(id) {
  try { await post('/admin/audit/reject', { type: 'card', id }); ElMessage.success('已拒绝'); fetchData(); } catch (e) { /* ignore */ }
}

function viewDetail(row) { detail.value = row; detailVisible.value = true; }

// 编辑功能
function openEdit(row) {
  editForm.id = row.id;
  editForm.cardNo = row.cardNo;
  editForm.cardStatus = row.cardStatus;
  editVisible.value = true;
}

function resetEditForm() {
  editForm.id = null;
  editForm.cardNo = '';
  editForm.cardStatus = 0;
  editFormRef.value?.resetFields();
}

async function submitEdit() {
  const valid = await editFormRef.value.validate().catch(() => false);
  if (!valid) return;
  editLoading.value = true;
  try {
    await put(`/admin/alumni/cards/${editForm.id}`, { cardNo: editForm.cardNo, cardStatus: editForm.cardStatus });
    ElMessage.success('保存成功');
    editVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
  editLoading.value = false;
}

// 删除功能
async function deleteCard(id) {
  try {
    await del(`/admin/alumni/cards/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}

function exportCards() {
  const token = localStorage.getItem('token');
  if (!token) {
    ElMessage.error('请先登录');
    return;
  }
  fetch(`/api/admin/alumni/cards/export`, {
    headers: { 'Authorization': `Bearer ${token}` },
  }).then(res => res.blob()).then(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alumni_cards.csv';
    a.click();
    URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  }).catch(() => {
    ElMessage.error('导出失败');
  });
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
