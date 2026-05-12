<template>
  <div class="page-container">
    <el-row :gutter="20">
      <el-col :span="14">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>院系历史沿革</span>
              <div>
                <el-button type="primary" size="small" @click="showEdit(null)">+ 添加</el-button>
                <el-upload :action="uploadUrl" :show-file-list="false" accept=".xlsx,.xls" :on-success="onImportSuccess" style="display:inline-block;margin:0 6px">
                  <el-button size="small">批量导入</el-button>
                </el-upload>
                <el-button size="small" @click="exportData">导出</el-button>
              </div>
            </div>
          </template>
          <el-form :inline="true"><el-form-item label="年份过滤"><el-input-number v-model="filterYear" :min="1950" :max="2030" @change="fetchData" /></el-form-item></el-form>
          <el-table :data="tableData" border stripe v-loading="loading">
            <el-table-column prop="departmentName" label="院系名称" min-width="160" />
            <el-table-column prop="startYear" label="起始年份" width="100" />
            <el-table-column prop="endYear" label="终止年份" width="100" />
            <el-table-column prop="parentName" label="上级院系" width="140" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="showEdit(row)">编辑</el-button>
                <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>专业管理</span>
              <div>
                <el-button type="primary" size="small" @click="showMajorEdit(null)">+ 添加</el-button>
                <el-button type="success" size="small" @click="syncMajors">同步数据</el-button>
              </div>
            </div>
          </template>
          <el-table :data="majorData" border stripe size="small" v-loading="majorLoading">
            <el-table-column prop="majorName" label="专业名称" min-width="140" />
            <el-table-column prop="departmentName" label="所属院系" width="120" />
            <el-table-column label="操作" width="80">
              <template #default="{ row }"><el-button type="danger" link size="small" @click="handleDelMajor(row.id)">删除</el-button></template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑院系' : '添加院系'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="院系名称"><el-input v-model="form.departmentName" /></el-form-item>
        <el-form-item label="起始年份"><el-input-number v-model="form.startYear" :min="1950" :max="2030" /></el-form-item>
        <el-form-item label="终止年份"><el-input-number v-model="form.endYear" :min="1950" :max="2030" /></el-form-item>
        <el-form-item label="上级院系"><el-input v-model="form.parentName" placeholder="可选" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="handleSave">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="majorDialog" :title="majorEditId ? '编辑专业' : '添加专业'" width="500px">
      <el-form :model="majorForm" label-width="100px">
        <el-form-item label="专业名称"><el-input v-model="majorForm.majorName" /></el-form-item>
        <el-form-item label="所属院系">
          <el-select v-model="majorForm.departmentId" placeholder="请选择" style="width:100%">
            <el-option v-for="d in tableData" :key="d.id" :label="d.departmentName" :value="d.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer><el-button @click="majorDialog = false">取消</el-button><el-button type="primary" @click="saveMajor">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false); const majorLoading = ref(false);
const filterYear = ref(null);
const tableData = ref([]); const majorData = ref([]);
const dialogVisible = ref(false); const editingId = ref(null);
const currentYear = new Date().getFullYear();
const form = reactive({ departmentName: '', startYear: 2000, endYear: currentYear, parentName: '' });
const majorDialog = ref(false); const majorEditId = ref(null);
const majorForm = reactive({ majorName: '', departmentId: null });
const uploadUrl = '/api/admin/alumni/history-dept/batch-import';

onMounted(() => { fetchData(); fetchMajors(); });

async function fetchData() {
  loading.value = true;
  try { tableData.value = await get('/admin/alumni/history-dept', { year: filterYear.value }) || []; } catch (e) { /* ignore */ }
  loading.value = false;
}

async function fetchMajors() {
  majorLoading.value = true;
  try { majorData.value = await get('/admin/alumni/majors') || []; } catch (e) { /* ignore */ }
  majorLoading.value = false;
}

function showEdit(row) {
  if (row) { editingId.value = row.id; Object.assign(form, row); }
  else { editingId.value = null; Object.assign(form, { departmentName: '', startYear: 2000, endYear: currentYear, parentName: '' }); }
  dialogVisible.value = true;
}

async function handleSave() {
  try {
    if (editingId.value) await put(`/admin/alumni/history-dept/${editingId.value}`, { ...form });
    else await post('/admin/alumni/history-dept', { ...form });
    ElMessage.success('保存成功'); dialogVisible.value = false; fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try { await ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' }); await del(`/admin/alumni/history-dept/${id}`); ElMessage.success('删除成功'); fetchData(); } catch (e) { /* ignore */ }
}

function showMajorEdit(row) {
  if (row) { majorEditId.value = row.id; Object.assign(majorForm, row); }
  else { majorEditId.value = null; Object.assign(majorForm, { majorName: '', departmentId: null }); }
  majorDialog.value = true;
}

async function saveMajor() {
  try {
    if (majorEditId.value) await put(`/admin/alumni/majors/${majorEditId.value}`, { ...majorForm });
    else await post('/admin/alumni/majors', { ...majorForm });
    ElMessage.success('保存成功'); majorDialog.value = false; fetchMajors();
  } catch (e) { /* ignore */ }
}

async function handleDelMajor(id) {
  try { await ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' }); await del(`/admin/alumni/majors/${id}`); ElMessage.success('删除成功'); fetchMajors(); } catch (e) { /* ignore */ }
}

async function syncMajors() {
  try { await post('/admin/alumni/majors/sync'); ElMessage.success('同步成功'); } catch (e) { /* ignore */ }
}

function onImportSuccess(response) {
  if (response && response.code === 200) {
    ElMessage.success('导入成功');
    fetchData();
  } else {
    ElMessage.error(response?.msg || '导入失败');
  }
}

async function exportData() {
  try {
    const res = await get('/admin/alumni/history-dept/export', {}, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'history-dept.xlsx';
    a.click();
    window.URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  } catch (e) { ElMessage.error('导出失败'); }
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
