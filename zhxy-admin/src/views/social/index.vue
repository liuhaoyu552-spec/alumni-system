<template>
  <div class="page-container">
    <h2 class="page-title">社交互动管理</h2>

    <el-tabs v-model="activeTab" type="border-card" @tab-change="onTabChange">
      <el-tab-pane label="校友组织" name="org">
        <el-table :data="orgData" border stripe v-loading="loading">
          <el-table-column prop="orgName" label="组织名称" min-width="160" />
          <el-table-column prop="orgType" label="类型" width="100" />
          <el-table-column prop="region" label="地区" width="120" />
          <el-table-column prop="memberCount" label="成员数" width="80" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'warning'" size="small">{{ row.status === 1 ? '启用' : '待审核' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="success" link size="small" @click="approve('org', row.id)">通过</el-button>
              <el-button type="danger" link size="small" @click="rejectItem('org', row.id)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="校友班级" name="class">
        <el-table :data="classData" border stripe v-loading="loading">
          <el-table-column prop="className" label="班级名称" min-width="160" />
          <el-table-column prop="college" label="学院" width="120" />
          <el-table-column prop="enrollmentYear" label="入学年" width="80" />
          <el-table-column prop="memberCount" label="成员数" width="80" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'warning'" size="small">{{ row.status === 1 ? '已通过' : '待审核' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="success" link size="small" @click="approve('class', row.id)">通过</el-button>
              <el-button type="danger" link size="small" @click="rejectItem('class', row.id)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="广场帖子" name="post">
        <el-table :data="postData" border stripe v-loading="loading">
          <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
          <el-table-column prop="postCategory" label="分类" width="100" />
          <el-table-column prop="likeCount" label="点赞" width="70" />
          <el-table-column prop="commentCount" label="评论" width="70" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : row.status === 0 ? 'warning' : 'danger'" size="small">{{ row.status === 1 ? '已发布' : row.status === 0 ? '待审核' : '已拒绝' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="success" link size="small" @click="approve('post', row.id)">通过</el-button>
              <el-button type="danger" link size="small" @click="rejectItem('post', row.id)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="校友企业" name="enterprise">
        <el-table :data="enterpriseData" border stripe v-loading="loading">
          <el-table-column prop="enterpriseName" label="企业名称" min-width="160" />
          <el-table-column prop="industry" label="行业" width="100" />
          <el-table-column prop="scale" label="规模" width="80" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : row.status === 0 ? 'warning' : 'danger'" size="small">{{ row.status === 1 ? '已通过' : row.status === 0 ? '待审核' : '已拒绝' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="success" link size="small" @click="approve('enterprise', row.id)">通过</el-button>
              <el-button type="danger" link size="small" @click="rejectItem('enterprise', row.id)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-pagination
        style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="page" :total="total" :page-size="20"
        layout="total, prev, pager, next" @current-change="onPageChange" />
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const activeTab = ref('org');
const loading = ref(false);
const orgData = ref([]);
const classData = ref([]);
const postData = ref([]);
const enterpriseData = ref([]);
const page = ref(1);
const total = ref(0);

onMounted(() => loadTabData());

function onTabChange() { page.value = 1; loadTabData(); }

async function loadTabData() {
  loading.value = true;
  try {
    const type = activeTab.value;
    const res = await get('/admin/audit/list', { type, page: page.value, size: 20 });
    if (res && res.records) {
      const data = res.records;
      if (type === 'org') orgData.value = data;
      else if (type === 'class') classData.value = data;
      else if (type === 'post') postData.value = data;
      else if (type === 'enterprise') enterpriseData.value = data;
      total.value = res.total || 0;
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function onPageChange(p) { page.value = p; loadTabData(); }

async function approve(type, id) {
  try {
    await post('/admin/audit/approve', { type, id });
    loadTabData();
  } catch (e) { /* ignore */ }
}

async function rejectItem(type, id) {
  try {
    await post('/admin/audit/reject', { type, id });
    loadTabData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
</style>
