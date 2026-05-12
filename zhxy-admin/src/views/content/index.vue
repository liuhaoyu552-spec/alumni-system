<template>
  <div class="page-container">
    <h2 class="page-title">内容管理中心</h2>

    <el-tabs v-model="activeTab" type="card" @tab-change="onTabChange">
      <el-tab-pane label="通知公告" name="notice" />
      <el-tab-pane label="新闻资讯" name="news" />
      <el-tab-pane label="校友风采" name="style" />
      <el-tab-pane label="校友企业" name="enterprise" />
    </el-tabs>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>{{ activeTabLabel }}列表</span>
          <div>
            <el-button type="primary" size="small" @click="showEdit(null)">+ 新建</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <!-- 通知公告 / 新闻资讯 / 校友风采 通用表格 -->
      <template v-if="activeTab !== 'enterprise'">
        <el-table :data="tableData" border stripe v-loading="loading">
          <el-table-column prop="title" label="标题" min-width="220" />
          <el-table-column v-if="activeTab === 'news'" label="类型" width="90">
            <template #default="{ row }">
              <el-tag :type="row.newsType === 1 ? 'warning' : ''" size="small">{{ row.newsType === 1 ? '外链' : '自建' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="置顶" width="70">
            <template #default="{ row }">
              <el-tag :type="row.isTop ? 'warning' : 'info'" size="small">{{ row.isTop ? '是' : '否' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="publishTime" label="发布时间" width="170" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '已发布' : '草稿' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="showEdit(row)">编辑</el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <!-- 校友企业表格 -->
      <template v-else>
        <el-table :data="tableData" border stripe v-loading="loading">
          <el-table-column prop="enterpriseName" label="企业名称" min-width="180" />
          <el-table-column prop="industry" label="行业" width="120" />
          <el-table-column prop="scale" label="规模" width="100" />
          <el-table-column prop="contactName" label="联系人" width="100" />
          <el-table-column prop="createTime" label="提交时间" width="170" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'info'" size="small">
                {{ row.status === 1 ? '已通过' : row.status === 2 ? '已拒绝' : '待审核' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="showEdit(row)">编辑</el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <el-pagination v-model:current-page="page" :total="total" :page-size="20" layout="total,prev,pager,next" @current-change="fetchData" style="margin-top:16px;justify-content:flex-end" />
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑' + activeTabLabel : '新建' + activeTabLabel" width="700px">
      <!-- 通知公告 / 校友风采 表单 -->
      <el-form v-if="activeTab === 'notice' || activeTab === 'style'" :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="form.coverImg" placeholder="图片URL" /></el-form-item>
        <el-form-item label="摘要"><el-input v-model="form.summary" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="内容"><el-input v-model="form.content" type="textarea" :rows="6" /></el-form-item>
        <el-form-item label="置顶">
          <el-switch v-model="form.isTop" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">草稿</el-radio>
            <el-radio :value="1">发布</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <!-- 新闻资讯表单 -->
      <el-form v-if="activeTab === 'news'" :model="form" label-width="90px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="form.coverImg" placeholder="图片URL" /></el-form-item>
        <el-form-item label="摘要"><el-input v-model="form.summary" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="新闻类型">
          <el-radio-group v-model="form.newsType">
            <el-radio :value="0">自建内容</el-radio>
            <el-radio :value="1">外部链接</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="form.newsType !== 1" label="正文内容">
          <el-input v-model="form.content" type="textarea" :rows="6" placeholder="支持HTML富文本格式" />
        </el-form-item>
        <el-form-item v-if="form.newsType === 1" label="外部链接">
          <el-input v-model="form.sourceUrl" placeholder="微信公众号文章链接等" />
        </el-form-item>
        <el-form-item label="置顶">
          <el-switch v-model="form.isTop" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">草稿</el-radio>
            <el-radio :value="1">发布</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <!-- 校友企业表单 -->
      <el-form v-else :model="form" label-width="80px">
        <el-form-item label="企业名称"><el-input v-model="form.enterpriseName" /></el-form-item>
        <el-form-item label="LOGO"><el-input v-model="form.logo" placeholder="图片URL" /></el-form-item>
        <el-form-item label="行业"><el-input v-model="form.industry" /></el-form-item>
        <el-form-item label="规模"><el-input v-model="form.scale" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="企业介绍"><el-input v-model="form.description" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="联系人"><el-input v-model="form.contactName" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="form.contactPhone" /></el-form-item>
        <el-form-item label="网址"><el-input v-model="form.website" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">待审核</el-radio>
            <el-radio :value="1">已通过</el-radio>
            <el-radio :value="2">已拒绝</el-radio>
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
import { ref, computed } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessageBox } from 'element-plus';

const activeTab = ref('notice');
const tableData = ref([]);
const loading = ref(false);
const page = ref(1);
const total = ref(0);
const dialogVisible = ref(false);
const editingId = ref(null);
const form = ref({});

const tabLabelMap = { notice: '通知公告', news: '新闻资讯', style: '校友风采', enterprise: '校友企业' };
const activeTabLabel = computed(() => tabLabelMap[activeTab.value]);

const apiBase = computed(() => {
  if (activeTab.value === 'notice') return '/cms/notices';
  if (activeTab.value === 'news') return '/cms/news';
  if (activeTab.value === 'style') return '/cms/styles';
  return '/admin/enterprises';
});

async function fetchData() {
  loading.value = true;
  try {
    const params = { page: page.value, size: 20 };
    const res = await get(apiBase.value, params);
    tableData.value = res.records || [];
    total.value = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function onTabChange() {
  page.value = 1;
  fetchData();
}

function showEdit(row) {
  if (row) {
    editingId.value = row.id;
    if (activeTab.value === 'enterprise') {
      form.value = {
        enterpriseName: row.enterpriseName || '',
        logo: row.logo || '',
        industry: row.industry || '',
        scale: row.scale || '',
        address: row.address || '',
        description: row.description || '',
        contactName: row.contactName || '',
        contactPhone: row.contactPhone || '',
        website: row.website || '',
        status: row.status
      };
    } else {
      form.value = {
        title: row.title || '',
        coverImg: row.coverImg || '',
        summary: row.summary || '',
        content: row.content || '',
        sourceUrl: row.sourceUrl || '',
        newsType: row.newsType != null ? row.newsType : 0,
        isTop: row.isTop || 0,
        status: row.status
      };
    }
  } else {
    editingId.value = null;
    if (activeTab.value === 'enterprise') {
      form.value = { enterpriseName: '', logo: '', industry: '', scale: '', address: '', description: '', contactName: '', contactPhone: '', website: '', status: 0 };
    } else {
      form.value = { title: '', coverImg: '', summary: '', content: '', sourceUrl: '', newsType: 0, isTop: 0, status: 0 };
    }
  }
  dialogVisible.value = true;
}

async function handleSave() {
  try {
    if (editingId.value) {
      await put(`${apiBase.value}/${editingId.value}`, form.value);
    } else {
      await post(apiBase.value, form.value);
    }
    dialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' });
    await del(`${apiBase.value}/${id}`);
    fetchData();
  } catch (e) { /* ignore */ }
}

fetchData();
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
