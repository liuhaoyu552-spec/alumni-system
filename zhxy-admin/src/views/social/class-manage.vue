<template>
  <div class="page-container">
    <h2 class="page-title">班级管理</h2>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>班级列表</span>
          <div>
            <el-button type="primary" size="small" @click="showClassDialog(null)">+ 新建班级</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="班级名称"><el-input v-model="searchForm.keyword" placeholder="搜索名称" clearable @input="fetchData" /></el-form-item>
        <el-form-item label="学院"><el-input v-model="searchForm.college" placeholder="学院" clearable @input="fetchData" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable @change="fetchData">
            <el-option label="已通过" :value="1" />
            <el-option label="待审核" :value="0" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading" @row-click="showDetail">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="className" label="班级名称" min-width="160" />
        <el-table-column prop="college" label="学院" width="130" />
        <el-table-column prop="major" label="专业" width="130" />
        <el-table-column prop="enrollmentYear" label="入学年" width="80" />
        <el-table-column prop="memberCount" label="成员数" width="80" />
        <el-table-column prop="cohesionScore" label="凝聚值" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'warning'" size="small">
              {{ row.status === 1 ? '已通过' : row.status === 2 ? '已拒绝' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="showClassDialog(row)">编辑</el-button>
            <el-button v-if="row.status === 0" type="success" link size="small" @click.stop="approveClass(row.id)">通过</el-button>
            <el-button v-if="row.status === 0" type="danger" link size="small" @click.stop="rejectClass(row.id)">拒绝</el-button>
            <el-button type="danger" link size="small" @click.stop="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="班级详情" width="800px">
      <template v-if="detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="班级名称">{{ detail.class.className }}</el-descriptions-item>
          <el-descriptions-item label="学院">{{ detail.class.college || '-' }}</el-descriptions-item>
          <el-descriptions-item label="专业">{{ detail.class.major || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入学年">{{ detail.class.enrollmentYear || '-' }}</el-descriptions-item>
          <el-descriptions-item label="成员数">{{ detail.class.memberCount }}</el-descriptions-item>
          <el-descriptions-item label="凝聚值">{{ detail.class.cohesionScore }}</el-descriptions-item>
          <el-descriptions-item label="班级简介" :span="2">{{ detail.class.classDescription || '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-tabs style="margin-top:20px">
          <el-tab-pane :label="'成员列表 (' + (detail.members ? detail.members.length : 0) + ')'">
            <el-table :data="detail.members || []" border stripe size="small" max-height="300">
              <el-table-column prop="id" label="ID" width="60" />
              <el-table-column prop="userId" label="用户ID" width="80" />
              <el-table-column prop="memberRole" label="角色" width="100" />
              <el-table-column label="状态" width="80">
                <template #default="{ row: m }">
                  <el-tag :type="m.joinStatus === 1 ? 'success' : 'warning'" size="small">{{ m.joinStatus === 1 ? '已加入' : '待审核' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="joinTime" label="加入时间" width="160" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="'班级公告 (' + (detail.notices ? detail.notices.length : 0) + ')'">
            <el-table :data="detail.notices || []" border stripe size="small" max-height="300">
              <el-table-column prop="id" label="ID" width="60" />
              <el-table-column prop="title" label="标题" min-width="180" />
              <el-table-column prop="createTime" label="发布时间" width="160" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-dialog>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="classDialogVisible" :title="editingClass ? '编辑班级' : '新建班级'" width="500px">
      <el-form :model="classForm" label-width="100px">
        <el-form-item label="班级名称"><el-input v-model="classForm.className" /></el-form-item>
        <el-form-item label="学院"><el-input v-model="classForm.college" /></el-form-item>
        <el-form-item label="专业"><el-input v-model="classForm.major" /></el-form-item>
        <el-form-item label="入学年份"><el-input-number v-model="classForm.enrollmentYear" :min="1950" :max="2030" style="width:100%" /></el-form-item>
        <el-form-item label="毕业照 URL"><el-input v-model="classForm.graduationPhoto" /></el-form-item>
        <el-form-item label="班级简介"><el-input v-model="classForm.classDescription" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="classForm.status">
            <el-radio :value="1">已通过</el-radio>
            <el-radio :value="0">待审核</el-radio>
            <el-radio :value="2">已拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="classDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveClass">保存</el-button>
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
const searchForm = reactive({ keyword: '', college: '', status: null });

const detailVisible = ref(false);
const detail = ref(null);

const classDialogVisible = ref(false);
const editingClass = ref(null);
const defaultClass = () => ({ className: '', college: '', major: '', enrollmentYear: null, graduationPhoto: '', classDescription: '', status: 1 });
const classForm = reactive(defaultClass());

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = {};
    if (searchForm.keyword) params.keyword = searchForm.keyword;
    if (searchForm.college) params.college = searchForm.college;
    if (searchForm.status != null) params.status = searchForm.status;
    tableData.value = await get('/admin/class/list', params) || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function showDetail(row) {
  try {
    detail.value = await get(`/admin/class/${row.id}`);
    detailVisible.value = true;
  } catch (e) { /* ignore */ }
}

function showClassDialog(row) {
  if (row) { editingClass.value = row; Object.assign(classForm, row); }
  else { editingClass.value = null; Object.assign(classForm, defaultClass()); }
  classDialogVisible.value = true;
}

async function saveClass() {
  try {
    if (editingClass.value) await put(`/admin/class/${editingClass.value.id}`, { ...classForm });
    else await post('/admin/class', { ...classForm });
    ElMessage.success('保存成功');
    classDialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function approveClass(id) {
  try { await post('/admin/audit/approve', { type: 'class', id }); ElMessage.success('已通过'); fetchData(); } catch (e) { /* ignore */ }
}

async function rejectClass(id) {
  try { await post('/admin/audit/reject', { type: 'class', id }); ElMessage.success('已拒绝'); fetchData(); } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该班级？', '提示', { type: 'warning' });
    await del(`/admin/class/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
