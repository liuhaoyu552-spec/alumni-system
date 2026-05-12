<template>
  <div class="page-container">
    <h2 class="page-title">校友组织管理</h2>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>组织列表</span>
          <div>
            <el-button type="primary" size="small" @click="showOrgDialog(null)">+ 新建组织</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="组织名称"><el-input v-model="searchForm.keyword" placeholder="搜索名称" clearable @clear="fetchData" @keyup.enter="fetchData" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.orgType" placeholder="全部" clearable @change="fetchData">
            <el-option label="地方校友会" value="地方校友会" />
            <el-option label="行业校友会" value="行业校友会" />
            <el-option label="院系校友会" value="院系校友会" />
            <el-option label="兴趣社团" value="兴趣社团" />
          </el-select>
        </el-form-item>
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
        <el-table-column prop="orgName" label="组织名称" min-width="160" />
        <el-table-column prop="orgType" label="类型" width="110" />
        <el-table-column prop="region" label="地区" width="120" />
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
        <el-table-column prop="memberCount" label="成员数" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'warning'" size="small">
              {{ row.status === 1 ? '已通过' : row.status === 2 ? '已拒绝' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="showOrgDialog(row)">编辑</el-button>
            <el-button v-if="row.status === 0" type="success" link size="small" @click.stop="approveOrg(row.id)">通过</el-button>
            <el-button v-if="row.status === 0" type="danger" link size="small" @click.stop="rejectOrg(row.id)">拒绝</el-button>
            <el-button type="danger" link size="small" @click.stop="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="组织详情" width="800px">
      <template v-if="detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="组织名称">{{ detail.org?.orgName || detail.orgName }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ detail.org?.orgType || detail.orgType }}</el-descriptions-item>
          <el-descriptions-item label="地区">{{ detail.org?.region || detail.region || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ detail.org?.contactName || detail.contactName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ detail.org?.contactPhone || detail.contactPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="成员数">{{ detail.org?.memberCount || detail.memberCount }}</el-descriptions-item>
          <el-descriptions-item label="简介" :span="2">{{ detail.org?.description || detail.description || '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-tabs style="margin-top:20px">
          <el-tab-pane :label="'成员列表 (' + (detail.members ? detail.members.length : 0) + ')'">
            <el-table :data="detail.members || []" border stripe size="small" max-height="300">
              <el-table-column prop="id" label="ID" width="60" />
              <el-table-column prop="userId" label="用户ID" width="80" />
              <el-table-column prop="memberRole" label="角色" width="100" />
              <el-table-column prop="joinReason" label="加入原因" min-width="150" />
              <el-table-column label="状态" width="80">
                <template #default="{ row: m }">
                  <el-tag :type="m.joinStatus === 1 ? 'success' : 'warning'" size="small">{{ m.joinStatus === 1 ? '已加入' : '待审核' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="joinTime" label="加入时间" width="160" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="'相册 (' + (detail.albums ? detail.albums.length : 0) + ')'">
            <el-table :data="detail.albums || []" border stripe size="small">
              <el-table-column prop="albumName" label="相册名称" min-width="160" />
              <el-table-column prop="photoCount" label="照片数" width="80" />
              <el-table-column prop="createTime" label="创建时间" width="160" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-dialog>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="orgDialogVisible" :title="editingOrg ? '编辑组织' : '新建组织'" width="550px">
      <el-form :model="orgForm" label-width="100px">
        <el-form-item label="组织名称"><el-input v-model="orgForm.orgName" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="orgForm.orgType" style="width:100%">
            <el-option label="地方校友会" value="地方校友会" />
            <el-option label="行业校友会" value="行业校友会" />
            <el-option label="院系校友会" value="院系校友会" />
            <el-option label="兴趣社团" value="兴趣社团" />
          </el-select>
        </el-form-item>
        <el-form-item label="地区"><el-input v-model="orgForm.region" /></el-form-item>
        <el-form-item label="Logo URL"><el-input v-model="orgForm.logo" /></el-form-item>
        <el-form-item label="封面图 URL"><el-input v-model="orgForm.coverImg" /></el-form-item>
        <el-form-item label="联系人"><el-input v-model="orgForm.contactName" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="orgForm.contactPhone" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="orgForm.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="orgForm.status">
            <el-radio :value="1">已通过</el-radio>
            <el-radio :value="0">待审核</el-radio>
            <el-radio :value="2">已拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="orgDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveOrg">保存</el-button>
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
const searchForm = reactive({ keyword: '', orgType: null, status: null });

const detailVisible = ref(false);
const detail = ref(null);

const orgDialogVisible = ref(false);
const editingOrg = ref(null);
const defaultOrg = () => ({ orgName: '', orgType: '地方校友会', region: '', logo: '', coverImg: '', contactName: '', contactPhone: '', description: '', status: 1 });
const orgForm = reactive(defaultOrg());

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = {};
    if (searchForm.keyword) params.keyword = searchForm.keyword;
    if (searchForm.orgType) params.orgType = searchForm.orgType;
    if (searchForm.status != null) params.status = searchForm.status;
    tableData.value = await get('/admin/org/list', params) || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function showDetail(row) {
  try {
    detail.value = await get(`/admin/org/${row.id}`);
    detailVisible.value = true;
  } catch (e) { /* ignore */ }
}

function showOrgDialog(row) {
  if (row) { editingOrg.value = row; Object.assign(orgForm, row); }
  else { editingOrg.value = null; Object.assign(orgForm, defaultOrg()); }
  orgDialogVisible.value = true;
}

async function saveOrg() {
  try {
    if (editingOrg.value) await put(`/admin/org/${editingOrg.value.id}`, { ...orgForm });
    else await post('/admin/org', { ...orgForm });
    ElMessage.success('保存成功');
    orgDialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function approveOrg(id) {
  try { await post('/admin/audit/approve', { type: 'org', id }); ElMessage.success('已通过'); fetchData(); } catch (e) { /* ignore */ }
}

async function rejectOrg(id) {
  try { await post('/admin/audit/reject', { type: 'org', id }); ElMessage.success('已拒绝'); fetchData(); } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定删除该组织？', '提示', { type: 'warning' });
    await del(`/admin/org/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
