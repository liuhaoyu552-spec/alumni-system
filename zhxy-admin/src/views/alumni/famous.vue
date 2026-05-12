<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>知名校友管理</span>
          <div>
            <el-button type="primary" size="small" @click="showEdit(null)">+ 添加知名校友</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="分类"><el-input v-model="searchForm.category" placeholder="如：政界、商界、学术界" clearable @input="fetchData" /></el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">搜索</el-button></el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="category" label="分类" width="100">
          <template #default="{ row }"><el-tag size="small">{{ row.category }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="title" label="头衔/简介" min-width="200" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="70" />
        <el-table-column prop="isShow" label="展示" width="80">
          <template #default="{ row }"><el-tag :type="row.isShow === 1 ? 'success' : 'info'" size="small">{{ row.isShow === 1 ? '是' : '否' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="pagination.page" v-model:page-size="pagination.size"
        :total="pagination.total" layout="total, prev, pager, next"
        @current-change="fetchData" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑知名校友' : '添加知名校友'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名"><el-input v-model="form.realName" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" placeholder="请选择" style="width:100%">
            <el-option label="政界" value="政界" />
            <el-option label="商界" value="商界" />
            <el-option label="学术界" value="学术界" />
            <el-option label="文艺界" value="文艺界" />
            <el-option label="体育界" value="体育界" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="头衔"><el-input v-model="form.title" placeholder="职务/称号/简介" /></el-form-item>
        <el-form-item label="头像URL"><el-input v-model="form.avatar" /></el-form-item>
        <el-form-item label="详细简介"><el-input v-model="form.description" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
        <el-form-item label="是否展示">
          <el-switch v-model="form.isShow" :active-value="1" :inactive-value="0" />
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
const searchForm = reactive({ category: '' });
const pagination = reactive({ page: 1, size: 20, total: 0 });
const tableData = ref([]);
const dialogVisible = ref(false);
const editingId = ref(null);
const form = reactive({ realName: '', category: '', title: '', avatar: '', description: '', sort: 0, isShow: 1, userId: 0 });

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const res = await get('/admin/alumni/famous/page', { page: pagination.page, size: pagination.size, category: searchForm.category || undefined });
    tableData.value = res.records || [];
    pagination.total = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function showEdit(row) {
  if (row) {
    editingId.value = row.id;
    Object.assign(form, row);
  } else {
    editingId.value = null;
    Object.assign(form, { realName: '', category: '', title: '', avatar: '', description: '', sort: 0, isShow: 1, userId: 0 });
  }
  dialogVisible.value = true;
}

async function handleSave() {
  try {
    if (editingId.value) await put(`/admin/alumni/famous/${editingId.value}`, { ...form });
    else await post('/admin/alumni/famous', { ...form });
    ElMessage.success('保存成功');
    dialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' });
    await del(`/admin/alumni/famous/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
