<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>校友数据库</span>
          <el-button size="small" @click="fetchData">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词"><el-input v-model="searchForm.keyword" placeholder="姓名/手机号/单位" clearable /></el-form-item>
        <el-form-item label="学院"><el-input v-model="searchForm.college" placeholder="学院" clearable /></el-form-item>
        <el-form-item label="行业"><el-input v-model="searchForm.industry" placeholder="行业" clearable /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="showCreate">新增</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="selection" width="50" />
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="college" label="院系" width="120" />
        <el-table-column prop="company" label="工作单位" min-width="160" />
        <el-table-column prop="position" label="职务" width="100" />
        <el-table-column prop="currentCity" label="城市" width="80" />
        <el-table-column prop="identityAuthStatus" label="认证" width="80">
          <template #default="{ row }">
            <el-tag :type="row.identityAuthStatus === 1 ? 'success' : 'warning'" size="small">{{ row.identityAuthStatus === 1 ? '已认证' : '未认证' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showDetail(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="showEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="pagination.page" v-model:page-size="pagination.size"
        :total="pagination.total" layout="total, sizes, prev, pager, next"
        @size-change="fetchData" @current-change="fetchData" :page-sizes="[10,20,50,100]"
      />

      <!-- 新增弹窗 -->
      <el-dialog v-model="createVisible" title="新增校友" width="560px">
        <el-form :model="createForm" label-width="100px">
          <el-form-item label="姓名" required><el-input v-model="createForm.realName" placeholder="必填" /></el-form-item>
          <el-form-item label="手机号" required><el-input v-model="createForm.phone" placeholder="必填，用于用户注册时自动识别" /></el-form-item>
          <el-form-item label="性别">
            <el-select v-model="createForm.gender" placeholder="请选择" style="width:100%">
              <el-option label="男" :value="1" />
              <el-option label="女" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="学院"><el-input v-model="createForm.college" placeholder="如：数学与统计学院" /></el-form-item>
          <el-form-item label="专业"><el-input v-model="createForm.major" /></el-form-item>
          <el-form-item label="学历">
            <el-select v-model="createForm.education" placeholder="请选择" style="width:100%">
              <el-option label="本科" value="本科" />
              <el-option label="硕士" value="硕士" />
              <el-option label="博士" value="博士" />
              <el-option label="专科" value="专科" />
            </el-select>
          </el-form-item>
          <el-form-item label="毕业年份"><el-input-number v-model="createForm.graduationYear" :min="1950" :max="2030" style="width:100%" /></el-form-item>
          <el-form-item label="工作单位"><el-input v-model="createForm.company" /></el-form-item>
          <el-form-item label="职务"><el-input v-model="createForm.position" /></el-form-item>
          <el-form-item label="所在城市"><el-input v-model="createForm.currentCity" /></el-form-item>
          <el-form-item label="行业"><el-input v-model="createForm.industry" /></el-form-item>
          <el-form-item label="邮箱"><el-input v-model="createForm.email" /></el-form-item>
        </el-form>
        <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" @click="saveCreate">保存</el-button></template>
      </el-dialog>

      <!-- 编辑弹窗 -->
      <el-dialog v-model="editVisible" title="编辑校友" width="500px">
        <el-form :model="editForm" label-width="100px">
          <el-form-item label="姓名"><el-input v-model="editForm.realName" /></el-form-item>
          <el-form-item label="手机号"><el-input v-model="editForm.phone" /></el-form-item>
          <el-form-item label="邮箱"><el-input v-model="editForm.email" /></el-form-item>
          <el-form-item label="工作单位"><el-input v-model="editForm.company" /></el-form-item>
          <el-form-item label="职务"><el-input v-model="editForm.position" /></el-form-item>
          <el-form-item label="所在城市"><el-input v-model="editForm.currentCity" /></el-form-item>
        </el-form>
        <template #footer><el-button @click="editVisible = false">取消</el-button><el-button type="primary" @click="saveEdit">保存</el-button></template>
      </el-dialog>

      <!-- 详情弹窗 -->
      <el-dialog v-model="detailVisible" title="校友详情" width="500px">
        <el-descriptions :column="2" border v-if="detail">
          <el-descriptions-item label="姓名">{{ detail.realName }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detail.phone }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ detail.email }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ detail.gender === 1 ? '男' : detail.gender === 2 ? '女' : '-' }}</el-descriptions-item>
          <el-descriptions-item label="单位">{{ detail.company }}</el-descriptions-item>
          <el-descriptions-item label="职务">{{ detail.position }}</el-descriptions-item>
          <el-descriptions-item label="城市">{{ detail.currentCity }}</el-descriptions-item>
          <el-descriptions-item label="行业">{{ detail.industry }}</el-descriptions-item>
          <el-descriptions-item label="注册时间" :span="2">{{ detail.registerTime || detail.createTime }}</el-descriptions-item>
        </el-descriptions>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const searchForm = reactive({ keyword: '', college: '', industry: '' });
const pagination = reactive({ page: 1, size: 20, total: 0 });
const tableData = ref([]);
const editVisible = ref(false);
const editForm = reactive({});
const detailVisible = ref(false);
const detail = ref(null);

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const data = await get('/admin/alumni/users/page', { ...searchForm, page: pagination.page, size: pagination.size });
    tableData.value = data.records || [];
    pagination.total = data.total || 0;
  } catch (e) { /* ignore */ } finally {
    loading.value = false;
  }
}

function resetSearch() { searchForm.keyword = ''; searchForm.college = ''; searchForm.industry = ''; fetchData(); }

const createVisible = ref(false);
const createForm = reactive({ realName: '', phone: '', gender: 1, college: '', major: '', education: '本科', graduationYear: null, company: '', position: '', currentCity: '', industry: '', email: '' });

function showCreate() {
  Object.assign(createForm, { realName: '', phone: '', gender: 1, college: '', major: '', education: '本科', graduationYear: null, company: '', position: '', currentCity: '', industry: '', email: '' });
  createVisible.value = true;
}

async function saveCreate() {
  if (!createForm.realName || !createForm.phone) {
    ElMessage.warning('姓名和手机号为必填项');
    return;
  }
  try {
    await post('/admin/alumni/users', { ...createForm });
    ElMessage.success('新增成功，用户注册时将自动识别并颁发校友卡');
    createVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

function showDetail(row) {
  detail.value = row;
  detailVisible.value = true;
}

function showEdit(row) {
  Object.assign(editForm, {
    id: row.id, realName: row.realName, phone: row.phone, email: row.email,
    company: row.company, position: row.position, currentCity: row.currentCity,
  });
  editVisible.value = true;
}

async function saveEdit() {
  try {
    await put('/admin/alumni/users/' + editForm.id, { ...editForm });
    ElMessage.success('保存成功');
    editVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该校友？', '提示', { type: 'warning' });
    await del('/admin/alumni/users/batch', { data: [id] });
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
