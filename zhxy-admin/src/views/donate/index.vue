<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>捐赠管理</span>
          <div>
            <el-button type="primary" size="small" @click="showProjectEdit(null)">新建项目</el-button>
            <el-button size="small" @click="fetchProjects">刷新</el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="项目管理" name="projects">
          <el-table :data="projectData" border stripe v-loading="loading">
            <el-table-column prop="projectName" label="项目名称" min-width="200" />
            <el-table-column prop="targetAmount" label="目标金额" width="120" />
            <el-table-column prop="raisedAmount" label="已筹金额" width="120" />
            <el-table-column prop="donateCount" label="捐赠人次" width="100" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'warning' : 'info'" size="small">{{ row.status === 1 ? '进行中' : row.status === 2 ? '已结束' : '草稿' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="300" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="showProjectEdit(row)">编辑</el-button>
                <el-button type="primary" link size="small" @click="viewRecords(row)">记录</el-button>
                <el-button type="primary" link size="small" @click="showProjectDetail(row)">详情</el-button>
                <el-button type="danger" link size="small" @click="deleteProject(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="捐赠记录" name="records">
          <el-empty v-if="!recordData.length && !loadingRec" description="请先在【项目管理】中选择一个项目查看记录" />
          <el-table v-if="recordData.length" :data="recordData" border stripe v-loading="loadingRec">
            <el-table-column prop="id" label="编号" width="80" />
            <el-table-column prop="realName" label="捐赠人" width="100" />
            <el-table-column prop="amount" label="金额" width="120" />
            <el-table-column prop="payMethod" label="支付方式" width="100" />
            <el-table-column prop="payStatus" label="支付状态" width="100">
              <template #default="{ row }"><el-tag :type="row.payStatus === 1 ? 'success' : 'warning'" size="small">{{ row.payStatus === 1 ? '已支付' : '待支付' }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" width="170" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="showRecordDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 项目编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingProject ? '编辑项目' : '新建项目'" width="700px">
      <el-form :model="projectForm" label-width="100px">
        <el-form-item label="项目名称"><el-input v-model="projectForm.projectName" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="projectForm.categoryId"><el-option v-for="c in catOptions" :key="c.id" :label="c.categoryName" :value="c.id" /></el-select>
        </el-form-item>
        <el-form-item label="目标金额"><el-input-number v-model="projectForm.targetAmount" :min="0" :precision="2" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="projectForm.posterUrl" placeholder="图片URL" /></el-form-item>
        <el-form-item label="项目简介"><el-input v-model="projectForm.description" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="项目详情"><el-input v-model="projectForm.detail" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="projectForm.status"><el-radio :value="0">草稿</el-radio><el-radio :value="1">发布</el-radio></el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProject">保存</el-button>
      </template>
    </el-dialog>

    <!-- 项目详情弹窗 -->
    <el-dialog v-model="projectDetailVisible" title="项目详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="项目名称">{{ projectDetail.projectName }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ projectDetail.categoryName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目标金额">{{ projectDetail.targetAmount }}</el-descriptions-item>
        <el-descriptions-item label="已筹金额">{{ projectDetail.raisedAmount }}</el-descriptions-item>
        <el-descriptions-item label="捐赠人次">{{ projectDetail.donateCount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="projectDetail.status === 1 ? 'success' : projectDetail.status === 2 ? 'warning' : 'info'" size="small">{{ projectDetail.status === 1 ? '进行中' : projectDetail.status === 2 ? '已结束' : '草稿' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="项目简介" :span="2">{{ projectDetail.description || '-' }}</el-descriptions-item>
        <el-descriptions-item label="项目详情" :span="2">{{ projectDetail.detail || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 捐赠记录详情弹窗 -->
    <el-dialog v-model="recordDetailVisible" title="捐赠记录详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="捐赠编号">{{ recordDetail.donateNo }}</el-descriptions-item>
        <el-descriptions-item label="捐赠金额">{{ recordDetail.amount }}</el-descriptions-item>
        <el-descriptions-item label="捐赠人">{{ recordDetail.isAnonymous ? '匿名' : recordDetail.realName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ recordDetail.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ recordDetail.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ recordDetail.payMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="支付状态">
          <el-tag :type="recordDetail.payStatus === 1 ? 'success' : 'warning'" size="small">{{ recordDetail.payStatus === 1 ? '已支付' : '待支付' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="支付时间">{{ recordDetail.payTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="捐赠留言" :span="2">{{ recordDetail.message || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessageBox } from 'element-plus';

const activeTab = ref('projects');
const projectData = ref([]);
const recordData = ref([]);
const loading = ref(false);
const loadingRec = ref(false);
const dialogVisible = ref(false);
const editingProject = ref(null);
const projectForm = ref({ projectName: '', categoryId: null, targetAmount: 0, posterUrl: '', description: '', detail: '', status: 0 });
const catOptions = ref([]);
const projectDetailVisible = ref(false);
const projectDetail = ref({});
const recordDetailVisible = ref(false);
const recordDetail = ref({});

async function fetchProjects() {
  loading.value = true;
  try {
    const res = await get('/donate/projects', { page: 1, size: 100 });
    projectData.value = res.records || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function loadCategories() {
  try { catOptions.value = await get('/donate/categories') || []; } catch (e) { /* ignore */ }
}

async function fetchRecords(projectId) {
  loadingRec.value = true;
  try {
    const res = await get('/donate/records', { projectId, page: 1, size: 100 });
    recordData.value = res.records || [];
  } catch (e) { /* ignore */ }
  loadingRec.value = false;
}

function showProjectEdit(row) {
  editingProject.value = row;
  if (row) {
    projectForm.value = { id: row.id, projectName: row.projectName, categoryId: row.categoryId, targetAmount: row.targetAmount, posterUrl: row.posterUrl || '', description: row.description || '', detail: row.detail || '', status: row.status };
  } else {
    projectForm.value = { projectName: '', categoryId: null, targetAmount: 0, posterUrl: '', description: '', detail: '', status: 0 };
  }
  dialogVisible.value = true;
}

async function saveProject() {
  try {
    if (editingProject.value) await put(`/donate/projects/${editingProject.value.id}`, projectForm.value);
    else await post('/donate/projects', projectForm.value);
    dialogVisible.value = false;
    fetchProjects();
  } catch (e) { /* ignore */ }
}

async function deleteProject(id) {
  try {
    await ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' });
    await del(`/donate/projects/${id}`);
    fetchProjects();
  } catch (e) { /* ignore */ }
}

function showProjectDetail(row) {
  projectDetail.value = row;
  projectDetailVisible.value = true;
}

function showRecordDetail(row) {
  recordDetail.value = row;
  recordDetailVisible.value = true;
}

function viewRecords(row) {
  activeTab.value = 'records';
  fetchRecords(row.id);
}

onMounted(() => { fetchProjects(); loadCategories(); });
</script>

<style lang="scss" scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
