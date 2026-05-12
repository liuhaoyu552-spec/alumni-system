<template>
  <div class="page-container">
    <h2 class="page-title">系统配置</h2>

    <el-tabs v-model="activeTab" type="border-card">
      <!-- 认证配置 -->
      <el-tab-pane label="认证配置" name="auth">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card header="认证流程配置" shadow="never">
              <el-form label-width="140px">
                <el-form-item label="认证流程">
                  <el-radio-group v-model="authConfig.flow">
                    <el-radio value="auto">智能匹配自动通过</el-radio>
                    <el-radio value="manual">全部人工审核</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="匹配规则">
                  <el-checkbox-group v-model="authConfig.rules">
                    <el-checkbox value="student_no_idcard">学生：学号+身份证号</el-checkbox>
                    <el-checkbox value="teacher_no_idcard">教职工：工号+身份证号</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label="班级验证开关">
                  <el-switch v-model="authConfig.classmateVerify" />
                </el-form-item>
                <el-form-item label="验证通过人数">
                  <el-input-number v-model="authConfig.classmateCount" :min="1" :max="8" />
                </el-form-item>
                <el-form-item><el-button type="primary" @click="saveAuthConfig">保存认证配置</el-button></el-form-item>
              </el-form>
            </el-card>
          </el-col>

          <el-col :span="12">
            <el-card header="校友类型认证规则" shadow="never">
              <el-table :data="authTypeConfig" border size="small">
                <el-table-column prop="typeName" label="校友类型" width="100" />
                <el-table-column prop="method" label="认证方式" width="120" />
                <el-table-column prop="requiredFields" label="必填字段" min-width="150" />
                <el-table-column label="状态" width="80">
                  <template #default="{ row }">
                    <el-tag :type="row.enabled ? 'success' : 'info'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="80">
                  <template #default="{ row, $index }">
                    <el-button type="primary" link size="small" @click="editAuthType(row, $index)">编辑</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- 校友卡配置 -->
      <el-tab-pane label="校友卡配置" name="card">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card header="卡片显示" shadow="never">
              <el-form label-width="120px">
                <el-form-item label="背景颜色">
                  <el-color-picker v-model="cardConfig.bgColor" />
                </el-form-item>
                <el-form-item label="卡片名称">
                  <el-input v-model="cardConfig.cardName" placeholder="电子校友卡" />
                </el-form-item>
                <el-form-item label="审核方式">
                  <el-radio-group v-model="cardConfig.auditMode">
                    <el-radio value="auto">自动通过</el-radio>
                    <el-radio value="manual">人工审核</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item><el-button type="primary" @click="saveCardConfig">保存卡片配置</el-button></el-form-item>
              </el-form>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card header="校友权益配置" shadow="never">
              <div v-for="(right, idx) in cardRights" :key="idx" class="right-item">
                <el-input v-model="right.name" placeholder="权益名称" style="width:180px" size="small" />
                <el-input v-model="right.desc" placeholder="权益描述" style="width:260px;margin:0 8px" size="small" />
                <el-button type="danger" link size="small" @click="cardRights.splice(idx,1)">删除</el-button>
              </div>
              <el-button size="small" @click="cardRights.push({name:'',desc:''})" style="margin-top:12px">+ 添加权益</el-button>
              <el-button type="primary" size="small" style="margin-top:12px;margin-left:12px" @click="saveCardRights">保存权益</el-button>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- 积分规则 -->
      <el-tab-pane label="积分规则" name="points">
        <el-card header="积分获取规则" shadow="never">
          <el-table :data="pointsRules" border stripe>
            <el-table-column prop="name" label="行为动作" width="180">
              <template #default="{ row }">
                <el-input v-model="row.name" size="small" placeholder="行为名称" />
              </template>
            </el-table-column>
            <el-table-column prop="points" label="积分值" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.points" :min="1" :max="100" size="small" controls-position="right" />
              </template>
            </el-table-column>
            <el-table-column prop="limit" label="每日上限" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.limit" :min="0" :max="100" size="small" controls-position="right" />
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-switch v-model="row.enabled" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="{ $index }">
                <el-button type="danger" link size="small" @click="pointsRules.splice($index,1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div style="margin-top:16px">
            <el-button size="small" @click="addPointsRule">+ 添加规则</el-button>
            <el-button type="primary" size="small" @click="savePointsRules">保存规则</el-button>
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 权限管理 -->
      <el-tab-pane label="权限管理" name="perms">
        <el-tabs type="card">
          <el-tab-pane label="角色管理">
            <el-button type="primary" size="small" style="margin-bottom:12px" @click="showRoleDialog(null)">+ 新建角色</el-button>
            <el-table :data="roles" border stripe>
              <el-table-column prop="roleName" label="角色名称" />
              <el-table-column prop="roleCode" label="角色编码" />
              <el-table-column prop="roleSort" label="排序" width="80" />
              <el-table-column prop="status" label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="showRoleDialog(row)">编辑</el-button>
                  <el-button type="danger" link size="small" @click="deleteRole(row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="用户管理">
            <el-table :data="users" border stripe v-loading="userLoading">
              <el-table-column prop="username" label="用户名" />
              <el-table-column prop="nickname" label="昵称" />
              <el-table-column prop="phone" label="手机号" width="130" />
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="250">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="showUserEdit(row)">编辑</el-button>
                  <el-button type="warning" link size="small" @click="resetUserPwd(row)">重置密码</el-button>
                  <el-button :type="row.status === 1 ? 'danger' : 'success'" link size="small" @click="toggleUserStatus(row)">
                    {{ row.status === 1 ? '禁用' : '启用' }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>

    <!-- 角色编辑弹窗 -->
    <el-dialog v-model="roleDialogVisible" :title="editingRole ? '编辑角色' : '新建角色'" width="500px">
      <el-form :model="roleForm" label-width="100px">
        <el-form-item label="角色名称"><el-input v-model="roleForm.roleName" /></el-form-item>
        <el-form-item label="角色编码"><el-input v-model="roleForm.roleCode" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="roleForm.roleSort" :min="0" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="roleForm.remark" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="roleDialogVisible = false">取消</el-button><el-button type="primary" @click="saveRole">保存</el-button></template>
    </el-dialog>

    <!-- 用户编辑弹窗 -->
    <el-dialog v-model="userDialogVisible" title="编辑用户" width="400px">
      <el-form :model="userForm" label-width="100px">
        <el-form-item label="昵称"><el-input v-model="userForm.nickname" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="userForm.phone" /></el-form-item>
        <el-form-item label="邮箱"><el-input v-model="userForm.email" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="userDialogVisible = false">取消</el-button><el-button type="primary" @click="saveUser">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const activeTab = ref('auth');

// ========== 认证配置 ==========
const authConfig = reactive({
  flow: 'auto',
  rules: ['student_no_idcard', 'teacher_no_idcard'],
  classmateVerify: false,
  classmateCount: 2,
});

const authTypeConfig = ref([
  { typeName: '在校生/毕业生', method: '学号+身份证号', requiredFields: '姓名,性别,身份证号,学号', enabled: true },
  { typeName: '教职工', method: '工号+身份证号', requiredFields: '姓名,性别,身份证号,工号', enabled: true },
]);

function editAuthType(row, idx) { ElMessage.info('编辑功能：' + row.typeName); }

async function loadAuthConfig() {
  try {
    const configs = await get('/admin/system/config/auth');
    if (configs && configs.length) {
      const map = {};
      configs.forEach(c => { map[c.configKey] = c; });
      if (map['auth_flow']) authConfig.flow = map['auth_flow'].configValue;
      if (map['auth_rules']) authConfig.rules = map['auth_rules'].configValue.split(',');
      if (map['auth_classmate_verify']) authConfig.classmateVerify = String(map['auth_classmate_verify'].configValue).toLowerCase() === 'true';
      if (map['auth_classmate_count']) {
        const count = parseInt(map['auth_classmate_count'].configValue);
        authConfig.classmateCount = isNaN(count) ? 2 : count;
      }
    }
  } catch (e) { /* use defaults */ }
}

async function saveAuthConfig() {
  const configs = [
    { configKey: 'auth_flow', configValue: authConfig.flow, configType: 'auth' },
    { configKey: 'auth_rules', configValue: authConfig.rules.join(','), configType: 'auth' },
    { configKey: 'auth_classmate_verify', configValue: String(authConfig.classmateVerify), configType: 'auth' },
    { configKey: 'auth_classmate_count', configValue: String(authConfig.classmateCount), configType: 'auth' },
  ];
  try {
    await post('/admin/system/config/batch', { configs });
    ElMessage.success('认证配置保存成功');
  } catch (e) { /* ignore */ }
}

// ========== 校友卡配置 ==========
const cardConfig = reactive({ bgColor: '#1a1a2e', cardName: '电子校友卡', auditMode: 'manual' });
const cardRights = ref([
  { name: '校园通行', desc: '出示校友卡可进入校园' },
  { name: '图书馆阅览', desc: '凭卡可进入图书馆阅览' },
  { name: '食堂就餐', desc: '可在校内食堂就餐' },
  { name: '活动优先报名', desc: '优先报名参加校友活动' },
  { name: '纪念品折扣', desc: '购买纪念品享校友专属优惠' },
]);

async function loadCardConfig() {
  try {
    const configs = await get('/admin/system/config/card');
    if (configs && configs.length) {
      const map = {};
      configs.forEach(c => { map[c.configKey] = c; });
      if (map['card_bg_color']) cardConfig.bgColor = map['card_bg_color'].configValue;
      if (map['card_name']) cardConfig.cardName = map['card_name'].configValue;
      if (map['card_audit_mode']) cardConfig.auditMode = map['card_audit_mode'].configValue;
      if (map['card_rights']) {
        try { cardRights.value = JSON.parse(map['card_rights'].configValue); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* use defaults */ }
}

async function saveCardConfig() {
  const configs = [
    { configKey: 'card_bg_color', configValue: cardConfig.bgColor, configType: 'card' },
    { configKey: 'card_name', configValue: cardConfig.cardName, configType: 'card' },
    { configKey: 'card_audit_mode', configValue: cardConfig.auditMode, configType: 'card' },
  ];
  try {
    await post('/admin/system/config/batch', { configs });
    ElMessage.success('卡片配置保存成功');
  } catch (e) { /* ignore */ }
}

async function saveCardRights() {
  try {
    await post('/admin/system/config/batch', {
      configs: [{ configKey: 'card_rights', configValue: JSON.stringify(cardRights.value), configType: 'card' }]
    });
    ElMessage.success('权益配置保存成功');
  } catch (e) { /* ignore */ }
}

// ========== 积分规则 ==========
const pointsRules = ref([
  { name: '每日签到', points: 5, limit: 1, enabled: true },
  { name: '发布留言', points: 3, limit: 5, enabled: true },
  { name: '完善信息', points: 10, limit: 1, enabled: true },
  { name: '交换名片', points: 2, limit: 10, enabled: true },
  { name: '发布互助', points: 5, limit: 3, enabled: true },
  { name: '参加活动', points: 15, limit: 3, enabled: true },
  { name: '领取校友卡', points: 20, limit: 1, enabled: true },
]);

function addPointsRule() {
  pointsRules.value.push({ name: '新规则', points: 5, limit: 1, enabled: true });
}

async function loadPointsRules() {
  try {
    const configs = await get('/admin/system/points-rules');
    if (configs && configs.length) {
      const rules = configs.map(c => {
        try { return JSON.parse(c.configValue); } catch (e) { return null; }
      }).filter(Boolean);
      if (rules.length) pointsRules.value = rules;
    }
  } catch (e) { /* use defaults */ }
}

async function savePointsRules() {
  try {
    const configs = pointsRules.value.map(r => ({
      configKey: 'points_rule_' + r.name, configValue: JSON.stringify(r), configType: 'points_rule'
    }));
    await post('/admin/system/points-rules', configs);
    ElMessage.success('积分规则保存成功');
  } catch (e) { /* ignore */ }
}

// ========== 权限管理 ==========
const roles = ref([]);
const users = ref([]);
const userLoading = ref(false);

// 角色
const roleDialogVisible = ref(false);
const editingRole = ref(null);
const roleForm = reactive({ roleName: '', roleCode: '', roleSort: 0, remark: '' });

async function loadRoles() {
  try { roles.value = await get('/admin/system/roles') || []; } catch (e) { /* ignore */ }
}

function showRoleDialog(row) {
  editingRole.value = row;
  if (row) Object.assign(roleForm, { roleName: row.roleName, roleCode: row.roleCode, roleSort: row.roleSort, remark: row.remark || '' });
  else Object.assign(roleForm, { roleName: '', roleCode: '', roleSort: 0, remark: '' });
  roleDialogVisible.value = true;
}

async function saveRole() {
  try {
    if (editingRole.value) await put(`/admin/system/roles/${editingRole.value.id}`, { ...roleForm });
    else await post('/admin/system/roles', { ...roleForm });
    ElMessage.success('保存成功');
    roleDialogVisible.value = false;
    loadRoles();
  } catch (e) { /* ignore */ }
}

async function deleteRole(id) {
  try {
    await ElMessageBox.confirm('确定删除该角色？', '提示', { type: 'warning' });
    await del(`/admin/system/roles/${id}`);
    ElMessage.success('删除成功');
    loadRoles();
  } catch (e) { /* ignore */ }
}

// 用户
const userDialogVisible = ref(false);
const editingUser = ref(null);
const userForm = reactive({ nickname: '', phone: '', email: '' });

async function loadUsers() {
  userLoading.value = true;
  try {
    const res = await get('/admin/system/users', { page: 1, size: 100 });
    users.value = res.records || [];
  } catch (e) { /* ignore */ }
  userLoading.value = false;
}

function showUserEdit(row) {
  editingUser.value = row;
  Object.assign(userForm, { nickname: row.nickname || '', phone: row.phone || '', email: row.email || '' });
  userDialogVisible.value = true;
}

async function saveUser() {
  try {
    await put(`/admin/system/users/${editingUser.value.id}`, { ...userForm });
    ElMessage.success('保存成功');
    userDialogVisible.value = false;
    loadUsers();
  } catch (e) { /* ignore */ }
}

async function resetUserPwd(row) {
  try {
    await ElMessageBox.confirm(`确定重置用户 "${row.username}" 的密码？`, '提示', { type: 'warning' });
    const newPassword = Math.random().toString(36).slice(-8) + 'A1';
    await put(`/admin/system/users/${row.id}/password`, { password: newPassword });
    ElMessage.success(`密码已重置为 ${newPassword}`);
  } catch (e) { /* ignore */ }
}

async function toggleUserStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1;
  try {
    await put(`/admin/system/users/${row.id}/status`, { status: newStatus });
    row.status = newStatus;
    ElMessage.success(newStatus === 1 ? '已启用' : '已禁用');
  } catch (e) { /* ignore */ }
}

onMounted(() => {
  loadAuthConfig();
  loadCardConfig();
  loadPointsRules();
  loadRoles();
  loadUsers();
});
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.right-item { display: flex; align-items: center; margin-bottom: 8px; }
</style>
