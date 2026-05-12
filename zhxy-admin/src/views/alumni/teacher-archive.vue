<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>教职工档案库</span>
          <div>
            <el-button size="small" @click="handleDownloadTemplate">下载导入模板</el-button>
            <el-button type="primary" size="small" @click="importVisible = true">批量导入</el-button>
            <el-button size="small" @click="handleExport">批量导出</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="工号/姓名">
          <el-input v-model="searchForm.keyword" placeholder="输入工号或姓名" clearable style="width:180px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="teacherNo" label="工号" width="120" />
        <el-table-column prop="realName" label="姓名" width="90" />
        <el-table-column prop="gender" label="性别" width="60" />
        <el-table-column prop="idCard" label="身份证号" width="180" show-overflow-tooltip />
        <el-table-column prop="department" label="部门" width="150" show-overflow-tooltip />
        <el-table-column prop="positionTitle" label="职称" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page" v-model:page-size="size"
        :total="total" layout="total, sizes, prev, pager, next"
        :page-sizes="[10,20,50,100]"
        @size-change="fetchData" @current-change="fetchData" style="margin-top:16px;justify-content:flex-end"
      />
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editVisible" :title="editingId ? '编辑教职工档案' : '添加教职工档案'" width="650px">
      <el-form :model="editForm" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="工号"><el-input v-model="editForm.teacherNo" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名"><el-input v-model="editForm.realName" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select v-model="editForm.gender" style="width:100%">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号"><el-input v-model="editForm.idCard" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门"><el-input v-model="editForm.department" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职称"><el-input v-model="editForm.positionTitle" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号"><el-input v-model="editForm.phone" /></el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog v-model="importVisible" title="批量导入教职工档案" width="700px">
      <el-steps :active="step" simple style="margin-bottom:24px">
        <el-step title="上传文件" />
        <el-step title="预览数据" />
        <el-step title="导入完成" />
      </el-steps>

      <div v-if="step === 0">
        <el-upload
          ref="uploadRef" drag :auto-upload="false" :on-change="handleFileChange"
          :limit="1" accept=".xlsx,.xls"
        >
          <el-icon style="font-size:48px"><UploadFilled /></el-icon>
          <div class="upload-text">将 Excel 文件拖到此处，或点击上传</div>
          <template #tip>
            <div class="upload-tip">支持 .xlsx / .xls 格式，请先下载模板按格式填写</div>
          </template>
        </el-upload>
      </div>

      <div v-else-if="step === 1">
        <div style="margin-bottom:12px">已解析 <b>{{ importList.length }}</b> 条数据：</div>
        <el-table :data="importList.slice(0, 10)" border stripe max-height="360">
          <el-table-column prop="teacherNo" label="工号" width="100" />
          <el-table-column prop="realName" label="姓名" width="80" />
          <el-table-column prop="gender" label="性别" width="50" />
          <el-table-column prop="idCard" label="身份证号" width="170" show-overflow-tooltip />
          <el-table-column prop="department" label="部门" width="120" show-overflow-tooltip />
          <el-table-column prop="positionTitle" label="职称" width="100" />
          <el-table-column prop="phone" label="手机号" width="120" />
        </el-table>
        <div v-if="importList.length > 10" style="margin-top:8px;color:#999">... 还有 {{ importList.length - 10 }} 条数据</div>
      </div>

      <div v-else-if="step === 2" style="text-align:center;padding:40px 0">
        <el-icon style="font-size:48px;color:#67C23A"><CircleCheckFilled /></el-icon>
        <p style="margin-top:16px;font-size:16px">成功导入 {{ successCount }} 条记录</p>
        <p v-if="failCount" style="color:#E6A23C">失败 {{ failCount }} 条</p>
      </div>

      <template #footer>
        <el-button @click="closeImport">取消</el-button>
        <el-button v-if="step === 1" @click="step = 0">上一步</el-button>
        <el-button v-if="step === 0" type="primary" :disabled="!importList.length" @click="step = 1">下一步</el-button>
        <el-button v-if="step === 1" type="primary" :loading="importing" @click="doImport">开始导入</el-button>
        <el-button v-if="step === 2" type="primary" @click="closeImport">完成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { UploadFilled, CircleCheckFilled } from '@element-plus/icons-vue';
import * as XLSX from 'xlsx';

const loading = ref(false);
const tableData = ref([]);
const page = ref(1);
const size = ref(20);
const total = ref(0);
const searchForm = reactive({ keyword: '' });

const editVisible = ref(false);
const editingId = ref(null);
const editForm = reactive({ teacherNo: '', realName: '', gender: '', idCard: '', department: '', positionTitle: '', phone: '' });

const importVisible = ref(false);
const importList = ref([]);
const importFile = ref(null);
const step = ref(0);
const importing = ref(false);
const successCount = ref(0);
const failCount = ref(0);
const uploadRef = ref(null);

const TEMPLATE_HEADERS = ['工号', '姓名', '性别', '身份证号', '部门', '职称', '联系电话'];

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = { page: page.value, size: size.value };
    if (searchForm.keyword) params.keyword = searchForm.keyword;
    const res = await get('/admin/alumni/teacher-archive/page', params);
    if (res) {
      tableData.value = res.records || [];
      total.value = res.total || 0;
    }
  } catch (e) { /* ignore */ } finally {
    loading.value = false;
  }
}

function resetSearch() { searchForm.keyword = ''; fetchData(); }

function handleEdit(row) {
  if (row) {
    editingId.value = row.id;
    editForm.teacherNo = row.teacherNo || '';
    editForm.realName = row.realName || '';
    editForm.gender = row.gender || '';
    editForm.idCard = row.idCard || '';
    editForm.department = row.department || '';
    editForm.positionTitle = row.positionTitle || '';
    editForm.phone = row.phone || '';
  } else {
    editingId.value = null;
    Object.assign(editForm, { teacherNo: '', realName: '', gender: '', idCard: '', department: '', positionTitle: '', phone: '' });
  }
  editVisible.value = true;
}

async function handleSave() {
  try {
    if (editingId.value) {
      await put(`/admin/alumni/teacher-archive/${editingId.value}`, { ...editForm });
    } else {
      await post('/admin/alumni/teacher-archive', { ...editForm });
    }
    ElMessage.success('保存成功');
    editVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该教职工档案？', '提示', { type: 'warning' });
    await del('/admin/alumni/teacher-archive/batch', { data: [id] });
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}

function handleDownloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '教职工档案');
  XLSX.writeFile(wb, '教职工档案导入模板.xlsx');
}

function handleFileChange(file) {
  importFile.value = file.raw;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const wb = XLSX.read(e.target.result, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      if (rows.length < 2) { ElMessage.error('文件中没有数据'); return; }
      const header = rows[0];
      const idx = {};
      header.forEach((h, i) => { if (h) idx[String(h).trim()] = i; });
      const data = [];
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.every(c => c == null || String(c).trim() === '')) continue;
        data.push({
          teacherNo: row[idx['工号']] != null ? String(row[idx['工号']]).trim() : '',
          realName: row[idx['姓名']] != null ? String(row[idx['姓名']]).trim() : '',
          gender: row[idx['性别']] != null ? String(row[idx['性别']]).trim() : '',
          idCard: row[idx['身份证号']] != null ? String(row[idx['身份证号']]).trim() : '',
          department: row[idx['部门']] != null ? String(row[idx['部门']]).trim() : '',
          positionTitle: row[idx['职称']] != null ? String(row[idx['职称']]).trim() : '',
          phone: row[idx['联系电话']] != null ? String(row[idx['联系电话']]).trim() : '',
        });
      }
      if (!data.length) { ElMessage.error('未解析到有效数据'); return; }
      importList.value = data;
      step.value = 1;
    } catch (err) {
      ElMessage.error('文件解析失败，请检查格式');
    }
  };
  reader.readAsArrayBuffer(file.raw);
}

async function doImport() {
  importing.value = true;
  successCount.value = 0;
  failCount.value = 0;
  try {
    const formData = new FormData();
    formData.append('file', importFile.value);
    const token = localStorage.getItem('token');
    const res = await axios.post('/api/admin/alumni/teacher-archive/import', formData, {
      headers: { Authorization: token ? `Bearer ${token}` : '' },
    });
    if (res.data?.code === 200) {
      successCount.value = importList.value.length;
      step.value = 2;
    } else {
      ElMessage.error(res.data?.msg || '导入失败');
    }
  } catch (e) {
    const msg = e.response?.data?.msg || e.response?.data?.message || e.message || '服务器错误';
    ElMessage.error('导入失败：' + msg);
  } finally {
    importing.value = false;
  }
}

function closeImport() {
  importVisible.value = false;
  importList.value = [];
  importFile.value = null;
  step.value = 0;
  successCount.value = 0;
  failCount.value = 0;
  uploadRef.value?.clearFiles();
  fetchData();
}

function handleExport() {
  const token = localStorage.getItem('token');
  window.open('/api/admin/alumni/teacher-archive/export', '_blank');
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
.search-form { .el-form-item { margin-bottom: 8px; } }
.upload-text { margin-top: 12px; color: #606266; }
.upload-tip { color: #999; margin-top: 8px; }
</style>
