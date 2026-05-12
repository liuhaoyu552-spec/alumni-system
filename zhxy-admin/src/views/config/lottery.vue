<template>
  <div class="page-container">
    <h2 class="page-title">抽奖活动管理</h2>

    <el-card class="mb-card">
      <template #header>
        <div class="card-header">
          <span>活动列表</span>
          <el-button type="primary" size="small" @click="showActivityDialog(null)">+ 新建活动</el-button>
        </div>
      </template>
      <el-table :data="activities" border stripe v-loading="loading" @row-click="selectActivity">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="activityName" label="活动名称" min-width="160" />
        <el-table-column prop="startTime" label="开始时间" width="170" />
        <el-table-column prop="endTime" label="结束时间" width="170" />
        <el-table-column prop="perDayLimit" label="每日次数" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '进行中' : '已结束' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="showActivityDialog(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click.stop="handleDeleteActivity(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-if="selectedActivity">
      <template #header>
        <div class="card-header">
          <span>奖品管理 — {{ selectedActivity.activityName }}</span>
          <div>
            <el-button type="primary" size="small" @click="showPrizeDialog(null)">+ 新增奖品</el-button>
            <el-button size="small" @click="loadWinRecords">中奖记录</el-button>
          </div>
        </div>
      </template>
      <el-table :data="prizes" border stripe>
        <el-table-column prop="prizeName" label="奖品名称" min-width="140" />
        <el-table-column prop="prizeType" label="类型" width="80" />
        <el-table-column prop="prizeValue" label="价值" width="100" />
        <el-table-column label="概率" width="100">
          <template #default="{ row }">{{ ((row.probability ?? 0) * 100).toFixed(2) }}%</template>
        </el-table-column>
        <el-table-column prop="totalCount" label="总数" width="60" />
        <el-table-column prop="remainCount" label="剩余" width="60" />
        <el-table-column prop="sort" label="排序" width="60" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showPrizeDialog(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeletePrize(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 活动弹窗 -->
    <el-dialog v-model="activityDialogVisible" :title="editingActivity ? '编辑活动' : '新建活动'" width="500px">
      <el-form :model="activityForm" label-width="100px">
        <el-form-item label="活动名称"><el-input v-model="activityForm.activityName" /></el-form-item>
        <el-form-item label="开始时间"><el-date-picker v-model="activityForm.startTime" type="datetime" style="width:100%" value-format="YYYY-MM-DD HH:mm:ss" /></el-form-item>
        <el-form-item label="结束时间"><el-date-picker v-model="activityForm.endTime" type="datetime" style="width:100%" value-format="YYYY-MM-DD HH:mm:ss" /></el-form-item>
        <el-form-item label="每日次数"><el-input-number v-model="activityForm.perDayLimit" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="活动描述"><el-input v-model="activityForm.description" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="activityForm.status">
            <el-radio :value="1">进行中</el-radio>
            <el-radio :value="0">已结束</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="activityDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveActivity">保存</el-button>
      </template>
    </el-dialog>

    <!-- 奖品弹窗 -->
    <el-dialog v-model="prizeDialogVisible" :title="editingPrize ? '编辑奖品' : '新增奖品'" width="450px">
      <el-form :model="prizeForm" label-width="100px">
        <el-form-item label="奖品名称"><el-input v-model="prizeForm.prizeName" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="prizeForm.prizeType" style="width:100%">
            <el-option label="实物" value="实物" />
            <el-option label="虚拟" value="虚拟" />
            <el-option label="积分" value="积分" />
            <el-option label="优惠券" value="优惠券" />
          </el-select>
        </el-form-item>
        <el-form-item label="价值"><el-input v-model="prizeForm.prizeValue" /></el-form-item>
        <el-form-item label="中奖概率"><el-input-number v-model="prizeForm.probability" :min="0" :max="1" :precision="4" :step="0.0001" style="width:100%" /></el-form-item>
        <el-form-item label="总数量"><el-input-number v-model="prizeForm.totalCount" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="prizeForm.sort" :min="0" style="width:100%" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="prizeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePrize">保存</el-button>
      </template>
    </el-dialog>

    <!-- 中奖记录弹窗 -->
    <el-dialog v-model="winRecordsVisible" title="中奖记录" width="700px">
      <el-table :data="winRecords" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="userId" label="用户ID" width="80" />
        <el-table-column prop="prizeId" label="奖品ID" width="80" />
        <el-table-column prop="verifyCode" label="核销码" width="120" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.prizeStatus === 1 ? 'success' : 'warning'" size="small">{{ row.prizeStatus === 1 ? '已核销' : '未核销' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="中奖时间" width="170" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const activities = ref([]);
const selectedActivity = ref(null);
const prizes = ref([]);
const winRecords = ref([]);

const activityDialogVisible = ref(false);
const editingActivity = ref(null);
const defaultActivity = () => ({ activityName: '', startTime: '', endTime: '', perDayLimit: 3, description: '', status: 1 });
const activityForm = reactive(defaultActivity());

const prizeDialogVisible = ref(false);
const editingPrize = ref(null);
const defaultPrize = () => ({ activityId: null, prizeName: '', prizeType: '实物', prizeValue: '', probability: 0.1, totalCount: 100, sort: 0 });
const prizeForm = reactive(defaultPrize());

const winRecordsVisible = ref(false);

onMounted(() => loadActivities());

async function loadActivities() {
  loading.value = true;
  try { activities.value = await get('/admin/lottery/activities') || []; } catch (e) { /* ignore */ }
  loading.value = false;
}

function selectActivity(row) {
  selectedActivity.value = row;
  loadPrizes(row.id);
}

async function loadPrizes(activityId) {
  try { prizes.value = await get('/admin/lottery/prizes', { activityId }) || []; } catch (e) { /* ignore */ }
}

function showActivityDialog(row) {
  if (row) { editingActivity.value = row; Object.assign(activityForm, row); }
  else { editingActivity.value = null; Object.assign(activityForm, defaultActivity()); }
  activityDialogVisible.value = true;
}

async function saveActivity() {
  try {
    if (editingActivity.value) await put(`/admin/lottery/activities/${editingActivity.value.id}`, { ...activityForm });
    else await post('/admin/lottery/activities', { ...activityForm });
    ElMessage.success('保存成功');
    activityDialogVisible.value = false;
    loadActivities();
  } catch (e) { /* ignore */ }
}

async function handleDeleteActivity(id) {
  try {
    await ElMessageBox.confirm('删除活动将同时删除所有奖品和中奖记录，确定？', '提示', { type: 'warning' });
    await del(`/admin/lottery/activities/${id}`);
    ElMessage.success('删除成功');
    if (selectedActivity.value?.id === id) selectedActivity.value = null;
    loadActivities();
  } catch (e) { /* ignore */ }
}

function showPrizeDialog(row) {
  if (row) { editingPrize.value = row; Object.assign(prizeForm, row); }
  else { editingPrize.value = null; Object.assign(prizeForm, defaultPrize()); prizeForm.activityId = selectedActivity.value.id; }
  prizeDialogVisible.value = true;
}

async function savePrize() {
  try {
    if (editingPrize.value) await put(`/admin/lottery/prizes/${editingPrize.value.id}`, { ...prizeForm });
    else await post('/admin/lottery/prizes', { ...prizeForm });
    ElMessage.success('保存成功');
    prizeDialogVisible.value = false;
    loadPrizes(selectedActivity.value.id);
  } catch (e) { /* ignore */ }
}

async function handleDeletePrize(id) {
  try {
    await ElMessageBox.confirm('确定删除该奖品？', '提示', { type: 'warning' });
    await del(`/admin/lottery/prizes/${id}`);
    ElMessage.success('删除成功');
    loadPrizes(selectedActivity.value.id);
  } catch (e) { /* ignore */ }
}

async function loadWinRecords() {
  try {
    winRecords.value = await get('/admin/lottery/win-records', { activityId: selectedActivity.value.id }) || [];
    winRecordsVisible.value = true;
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.mb-card { margin-bottom: 20px; }
</style>
