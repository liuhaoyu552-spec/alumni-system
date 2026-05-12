<template>
  <div class="page-container">
    <h2 class="page-title">意见反馈管理</h2>
    <el-card>
      <el-tabs v-model="activeTab" @tab-change="fetchData">
        <el-tab-pane label="待回复" name="0" />
        <el-tab-pane label="已回复" name="1" />
        <el-tab-pane label="全部" name="all" />
      </el-tabs>
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="content" label="反馈内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="images" label="图片" width="120">
          <template #default="{ row }"><span v-if="row.images" style="color:#1677FF;font-size:13px">有图片</span><span v-else style="color:#ccc">无</span></template>
        </el-table-column>
        <el-table-column prop="createTime" label="反馈时间" width="170" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status == 1 ? 'success' : 'warning'" size="small">{{ row.status == 1 ? '已回复' : '待回复' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showReply(row)">{{ row.status == 1 ? '查看' : '回复' }}</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="page" :total="total" :page-size="20"
        layout="total, prev, pager, next" @current-change="fetchData" />
    </el-card>

    <el-dialog v-model="replyVisible" title="反馈详情与回复" width="600px">
      <el-form :model="replyForm" label-width="80px">
        <el-form-item label="反馈内容"><div style="color:#666;line-height:1.8">{{ replyForm.content }}</div></el-form-item>
        <el-form-item label="回复内容">
          <el-input v-model="replyForm.replyContent" type="textarea" :rows="4" placeholder="请输入回复内容" :disabled="replyForm.disabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyVisible = false">取消</el-button>
        <el-button v-if="!replyForm.disabled" type="primary" @click="submitReply">提交回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const activeTab = ref('0');
const loading = ref(false);
const tableData = ref([]);
const page = ref(1);
const total = ref(0);
const replyVisible = ref(false);
const replyForm = reactive({ id: null, content: '', replyContent: '', disabled: false });

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = { type: 'feedback', page: page.value, size: 20 };
    if (activeTab.value !== 'all') params.status = Number(activeTab.value);
    const res = await get('/admin/audit/list', params);
    tableData.value = res.records || [];
    total.value = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function showReply(row) {
  replyForm.id = row.id;
  replyForm.content = row.content;
  replyForm.replyContent = row.replyContent || '';
  replyForm.disabled = row.status == 1;
  replyVisible.value = true;
}

async function submitReply() {
  try {
    await post('/admin/audit/approve', { type: 'feedback', id: replyForm.id, remark: replyForm.replyContent });
    ElMessage.success('回复成功');
    replyVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDelete(id) {
  try { await ElMessageBox.confirm('确定删除该反馈？', '提示', { type: 'warning' }); await del(`/admin/audit/${id}`, { params: { type: 'feedback' } }); ElMessage.success('删除成功'); fetchData(); } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
</style>
