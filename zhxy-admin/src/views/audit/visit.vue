<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>返校预约管理</span>
          <el-button size="small" @click="fetchData">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="返校日期"><el-date-picker v-model="searchForm.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" @change="fetchData" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable @change="fetchData">
            <el-option label="待审核" :value="1" />
            <el-option label="已通过" :value="2" />
            <el-option label="已驳回" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">搜索</el-button></el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading" style="width:100%">
        <el-table-column prop="name" label="姓名" width="90" fixed />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="bookingDate" label="返校日期" width="115" />
        <el-table-column prop="inTime" label="入校时间" width="115" />
        <el-table-column prop="outTime" label="离校时间" width="115" />
        <el-table-column prop="idCard" label="身份证号" width="180" show-overflow-tooltip />
        <el-table-column prop="college" label="学院" width="130" show-overflow-tooltip />
        <el-table-column prop="graduationYear" label="毕业年份" width="90" />
        <el-table-column prop="inType" label="进校方式" width="100" />
        <el-table-column label="随行人员" min-width="160">
          <template #default="{ row }">
            <template v-if="row.companionList && row.companionList.length">
              <el-tag v-for="(c, i) in row.companionList" :key="i" size="small" type="info" style="margin:2px">
                {{ c.companionName }}（{{ c.relation }}）
              </el-tag>
            </template>
            <span v-else style="color:#ccc">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="100" show-overflow-tooltip />
        <el-table-column prop="createTime" label="申请时间" width="170" />
        <el-table-column label="状态" width="90" fixed="right">
          <template #default="{ row }">
            <el-tag :type="row.status === 2 ? 'success' : row.status === 3 ? 'danger' : 'warning'" size="small">
              {{ row.status === 2 ? '已通过' : row.status === 3 ? '已驳回' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 1" type="success" size="small" @click="approve(row.id)">通过</el-button>
            <el-button v-if="row.status === 1" type="danger" size="small" @click="rejectVisit(row.id)">驳回</el-button>
            <el-button type="danger" size="small" plain @click="deleteBooking(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end"
        v-model:current-page="page" :total="total" :page-size="20"
        layout="total, prev, pager, next" @current-change="fetchData" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const searchForm = reactive({ date: '', status: null });
const tableData = ref([]);
const page = ref(1);
const total = ref(0);

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const params = { type: 'booking', page: page.value, size: 20 };
    if (searchForm.date) params.date = searchForm.date;
    if (searchForm.status != null) params.status = searchForm.status;
    const res = await get('/admin/audit/list', params);
    tableData.value = res.records || [];
    total.value = res.total || 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function approve(id) {
  try { await post('/admin/audit/approve', { type: 'booking', id }); ElMessage.success('已通过'); fetchData(); } catch (e) { /* ignore */ }
}

async function rejectVisit(id) {
  try { await post('/admin/audit/reject', { type: 'booking', id }); ElMessage.success('已驳回'); fetchData(); } catch (e) { /* ignore */ }
}

async function deleteBooking(id) {
  try {
    await ElMessageBox.confirm('确定删除该预约记录？', '提示', { type: 'warning' });
    await del(`/admin/audit/${id}`, { params: { type: 'booking' } });
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; align-items: center; } }
</style>
