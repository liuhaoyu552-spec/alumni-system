<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>标签管理</span>
          <div>
            <el-button type="primary" size="small" @click="showDialog(null)">新建标签</el-button>
            <el-button size="small" @click="executeSmartTags">执行智能标签</el-button>
          </div>
        </div>
      </template>

      <el-table :data="tags" border stripe>
        <el-table-column prop="tagName" label="标签名称" width="150" />
        <el-table-column prop="tagColor" label="颜色" width="100">
          <template #default="{ row }">
            <el-tag :color="row.tagColor" size="small">{{ row.tagColor }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="tagType" label="类型" width="100">
          <template #default="{ row }">{{ row.tagType === 1 ? '普通标签' : '智能标签' }}</template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showDialog(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="deleteTag(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 标签编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingTag?.id ? '编辑标签' : '新建标签'" width="560px">
      <el-form :model="tagForm" label-width="100px">
        <el-form-item label="标签名称">
          <el-input v-model="tagForm.tagName" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="颜色标识">
          <el-color-picker v-model="tagForm.tagColor" />
        </el-form-item>
        <el-form-item label="标签类型">
          <el-radio-group v-model="tagForm.tagType">
            <el-radio :value="1">普通标签</el-radio>
            <el-radio :value="2">智能标签</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="tagForm.tagType === 2" label="智能条件">
          <div v-for="(cond, idx) in smartConditions" :key="idx" class="smart-cond">
            <el-select v-model="cond.field" placeholder="字段" style="width:140px">
              <el-option label="学历" value="education" />
              <el-option label="行业" value="industry" />
              <el-option label="城市" value="currentCity" />
              <el-option label="校友类型" value="alumniType" />
            </el-select>
            <el-select v-model="cond.op" placeholder="操作" style="width:100px">
              <el-option label="等于" value="eq" />
            </el-select>
            <el-input v-model="cond.value" placeholder="值" style="width:160px" />
            <el-button type="danger" link @click="smartConditions.splice(idx,1)">删除</el-button>
          </div>
          <el-button size="small" @click="smartConditions.push({field:'',op:'eq',value:''})">+ 添加条件</el-button>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="tagForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTag">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage } from 'element-plus';

const tags = ref([]);
const dialogVisible = ref(false);
const editingTag = ref(null);
const smartConditions = ref([]);
const tagForm = reactive({ tagName: '', tagColor: '#409EFF', tagType: 1, sort: 0, conditions: null });

async function loadTags() {
  try {
    tags.value = await get('/admin/alumni/tags') || [];
  } catch (e) {
    ElMessage.error('加载标签失败');
  }
}

function showDialog(row) {
  editingTag.value = row;
  if (row) {
    Object.assign(tagForm, row);
    tagForm.tagType = row.tagType || 1;
    smartConditions.value = row.conditions ? JSON.parse(row.conditions) : [];
  } else {
    Object.assign(tagForm, { tagName: '', tagColor: '#409EFF', tagType: 1, sort: 0 });
    smartConditions.value = [];
  }
  dialogVisible.value = true;
}

async function saveTag() {
  try {
    if (tagForm.tagType === 2) {
      tagForm.conditions = JSON.stringify(smartConditions.value.filter(c => c.field));
    }
    if (editingTag.value?.id) {
      await put(`/admin/alumni/tags/${editingTag.value.id}`, tagForm);
    } else {
      await post('/admin/alumni/tags', tagForm);
    }
    dialogVisible.value = false;
    loadTags();
    ElMessage.success('保存成功');
  } catch (e) {
    ElMessage.error('保存失败');
  }
}

async function deleteTag(id) {
  try {
    await del(`/admin/alumni/tags/${id}`);
    ElMessage.success('删除成功');
    loadTags();
  } catch (e) {
    ElMessage.error('删除失败');
  }
}

async function executeSmartTags() {
  try {
    await post('/admin/alumni/tags/smart/execute');
    ElMessage.success('智能标签执行完成');
  } catch (e) {
    ElMessage.error('执行失败');
  }
}

onMounted(loadTags);
</script>

<style lang="scss" scoped>
.page-container { .card-header { display: flex; justify-content: space-between; } .smart-cond { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; } }
</style>

