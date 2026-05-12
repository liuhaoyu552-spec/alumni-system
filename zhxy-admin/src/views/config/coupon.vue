<template>
  <div class="page-container">
    <h2 class="page-title">优惠券管理</h2>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>优惠券列表</span>
          <div>
            <el-button type="primary" size="small" @click="showDialog(null)">+ 新建优惠券</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="优惠券名称"><el-input v-model="searchForm.keyword" placeholder="搜索名称" clearable @clear="fetchData" @keyup.enter="fetchData" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable @change="fetchData">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="couponName" label="优惠券名称" min-width="150" />
        <el-table-column prop="couponType" label="类型" width="100" />
        <el-table-column label="面值" width="100">
          <template #default="{ row }">{{ row.faceValue }}元</template>
        </el-table-column>
        <el-table-column label="使用门槛" width="100">
          <template #default="{ row }">{{ row.threshold ? row.threshold + '元' : '无' }}</template>
        </el-table-column>
        <el-table-column prop="totalCount" label="总量" width="70" />
        <el-table-column prop="receivedCount" label="已领取" width="70" />
        <el-table-column prop="perLimit" label="每人限领" width="80" />
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="endTime" label="结束时间" width="160" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showDialog(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑优惠券' : '新建优惠券'" width="550px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="优惠券名称"><el-input v-model="form.couponName" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="form.couponType" style="width:100%">
            <el-option label="满减券" value="满减券" />
            <el-option label="折扣券" value="折扣券" />
            <el-option label="代金券" value="代金券" />
          </el-select>
        </el-form-item>
        <el-form-item label="面值"><el-input-number v-model="form.faceValue" :min="0" :precision="2" style="width:100%" /></el-form-item>
        <el-form-item label="使用门槛"><el-input-number v-model="form.threshold" :min="0" :precision="2" style="width:100%" /></el-form-item>
        <el-form-item label="发放总量"><el-input-number v-model="form.totalCount" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="每人限领"><el-input-number v-model="form.perLimit" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="开始时间"><el-date-picker v-model="form.startTime" type="datetime" style="width:100%" value-format="YYYY-MM-DD HH:mm:ss" /></el-form-item>
        <el-form-item label="结束时间"><el-date-picker v-model="form.endTime" type="datetime" style="width:100%" value-format="YYYY-MM-DD HH:mm:ss" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const tableData = ref([]);
const searchForm = reactive({ keyword: '', status: null });
const dialogVisible = ref(false);
const editing = ref(null);

const defaultForm = () => ({ couponName: '', couponType: '满减券', faceValue: null, threshold: null, totalCount: 100, perLimit: 1, startTime: '', endTime: '', status: 1 });
const form = reactive(defaultForm());

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = {};
    if (searchForm.keyword) params.keyword = searchForm.keyword;
    if (searchForm.status != null) params.status = searchForm.status;
    tableData.value = await get('/admin/coupon/list', params) || [];
  } catch (e) { /* ignore */ } finally {
    loading.value = false;
  }
}

function showDialog(row) {
  if (row) {
    editing.value = row;
    Object.assign(form, row);
  } else {
    editing.value = null;
    Object.assign(form, defaultForm());
  }
  dialogVisible.value = true;
}

async function handleSave() {
  try {
    if (editing.value) await put(`/admin/coupon/${editing.value.id}`, { ...form });
    else await post('/admin/coupon', { ...form });
    ElMessage.success('保存成功');
    dialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该优惠券？', '提示', { type: 'warning' });
    await del(`/admin/coupon/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
