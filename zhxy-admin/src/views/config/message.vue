<template>
  <div class="page-container">
    <h2 class="page-title">消息管理</h2>
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="短信模板" name="sms-template">
        <el-button type="primary" size="small" style="margin-bottom:16px" @click="showSmsDialog(null)">新建模板</el-button>
        <el-table :data="smsTemplates" border stripe>
          <el-table-column prop="templateName" label="模板名称" width="160" />
          <el-table-column prop="templateCode" label="第三方编码" width="140" />
          <el-table-column prop="templateContent" label="模板内容" min-width="250" />
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="showSmsDialog(row)">编辑</el-button>
              <el-button type="danger" link size="small" @click="delSmsTemplate(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="批量发短信" name="sms-send">
        <el-form :model="smsForm" label-width="100px" style="max-width:600px">
          <el-form-item label="选择模板">
            <el-select v-model="smsForm.templateId" placeholder="请选择" style="width:100%">
              <el-option v-for="t in smsTemplates" :key="t.id" :label="t.templateName" :value="t.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="接收手机号"><el-input v-model="smsForm.phones" type="textarea" :rows="3" placeholder="每行一个手机号，或英文逗号分隔" /></el-form-item>
          <el-form-item label="短信内容"><el-input v-model="smsForm.content" type="textarea" :rows="3" /></el-form-item>
          <el-form-item><el-button type="primary" @click="sendSms">发送</el-button></el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="邮件模板" name="email-template">
        <el-button type="primary" size="small" style="margin-bottom:16px" @click="showEmailDialog(null)">新建模板</el-button>
        <el-table :data="emailTemplates" border stripe>
          <el-table-column prop="templateName" label="模板名称" width="160" />
          <el-table-column prop="subject" label="邮件主题" min-width="200" />
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="showEmailDialog(row)">编辑</el-button>
              <el-button type="danger" link size="small" @click="delEmailTemplate(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="批量发邮件" name="email-send">
        <el-form :model="emailForm" label-width="100px" style="max-width:600px">
          <el-form-item label="选择模板">
            <el-select v-model="emailForm.templateId" placeholder="请选择" style="width:100%">
              <el-option v-for="t in emailTemplates" :key="t.id" :label="t.templateName" :value="t.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="邮件主题"><el-input v-model="emailForm.subject" /></el-form-item>
          <el-form-item label="接收邮箱"><el-input v-model="emailForm.emails" type="textarea" :rows="3" placeholder="每行一个邮箱，或英文逗号分隔" /></el-form-item>
          <el-form-item label="邮件内容"><el-input v-model="emailForm.content" type="textarea" :rows="5" /></el-form-item>
          <el-form-item><el-button type="primary" @click="sendEmail">发送</el-button></el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="短信发送日志" name="sms-logs">
        <el-table :data="smsLogs" border stripe v-loading="smsLogLoading">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="phone" label="手机号" width="140" />
          <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.sendStatus === 1 ? 'success' : 'danger'" size="small">{{ row.sendStatus === 1 ? '成功' : '失败' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sendResult" label="结果" width="100" />
          <el-table-column prop="sendTime" label="发送时间" width="170" />
        </el-table>
        <el-pagination style="margin-top:16px;justify-content:flex-end"
          v-model:current-page="smsLogPage" :total="smsLogTotal" :page-size="20"
          layout="total, prev, pager, next" @current-change="loadSmsLogs" />
      </el-tab-pane>

      <el-tab-pane label="邮件发送日志" name="email-logs">
        <el-table :data="emailLogs" border stripe v-loading="emailLogLoading">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="toEmail" label="收件邮箱" width="200" />
          <el-table-column prop="subject" label="主题" min-width="180" show-overflow-tooltip />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.sendStatus === 1 ? 'success' : 'danger'" size="small">{{ row.sendStatus === 1 ? '成功' : '失败' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sendTime" label="发送时间" width="170" />
        </el-table>
        <el-pagination style="margin-top:16px;justify-content:flex-end"
          v-model:current-page="emailLogPage" :total="emailLogTotal" :page-size="20"
          layout="total, prev, pager, next" @current-change="loadEmailLogs" />
      </el-tab-pane>
    </el-tabs>

    <!-- 短信模板弹窗 -->
    <el-dialog v-model="smsDialogVisible" :title="editingSms ? '编辑短信模板' : '新建短信模板'" width="500px">
      <el-form :model="smsDialogForm" label-width="100px">
        <el-form-item label="模板名称"><el-input v-model="smsDialogForm.templateName" /></el-form-item>
        <el-form-item label="第三方编码"><el-input v-model="smsDialogForm.templateCode" /></el-form-item>
        <el-form-item label="模板内容"><el-input v-model="smsDialogForm.templateContent" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="smsDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSmsTemplate">保存</el-button>
      </template>
    </el-dialog>

    <!-- 邮件模板弹窗 -->
    <el-dialog v-model="emailDialogVisible" :title="editingEmail ? '编辑邮件模板' : '新建邮件模板'" width="500px">
      <el-form :model="emailDialogForm" label-width="100px">
        <el-form-item label="模板名称"><el-input v-model="emailDialogForm.templateName" /></el-form-item>
        <el-form-item label="邮件主题"><el-input v-model="emailDialogForm.subject" /></el-form-item>
        <el-form-item label="模板内容"><el-input v-model="emailDialogForm.templateContent" type="textarea" :rows="5" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="emailDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEmailTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';

const activeTab = ref('sms-template');
const smsTemplates = ref([]);
const emailTemplates = ref([]);

const smsForm = reactive({ templateId: null, phones: '', content: '' });
const emailForm = reactive({ templateId: null, subject: '', emails: '', content: '' });

const smsDialogVisible = ref(false);
const editingSms = ref(null);
const smsDialogForm = reactive({ templateName: '', templateCode: '', templateContent: '' });

const emailDialogVisible = ref(false);
const editingEmail = ref(null);
const emailDialogForm = reactive({ templateName: '', subject: '', templateContent: '' });

async function loadSmsTemplates() { smsTemplates.value = await get('/admin/message/sms/templates') || []; }
async function loadEmailTemplates() { emailTemplates.value = await get('/admin/message/email/templates') || []; }

function showSmsDialog(row) {
  editingSms.value = row;
  if (row) Object.assign(smsDialogForm, row);
  else Object.assign(smsDialogForm, { templateName: '', templateCode: '', templateContent: '' });
  smsDialogVisible.value = true;
}

async function saveSmsTemplate() {
  try {
    const data = { ...smsDialogForm };
    if (editingSms.value) await put(`/admin/message/sms/templates/${editingSms.value.id}`, data);
    else await post('/admin/message/sms/templates', data);
    ElMessage.success('保存成功');
    smsDialogVisible.value = false;
    loadSmsTemplates();
  } catch (e) { /* ignore */ }
}

async function delSmsTemplate(id) {
  try {
    await ElMessageBox.confirm('确定删除该短信模板？', '提示', { type: 'warning' });
    await del(`/admin/message/sms/templates/${id}`);
    ElMessage.success('删除成功');
    loadSmsTemplates();
  } catch (e) { /* 用户取消 */ }
}

function showEmailDialog(row) {
  editingEmail.value = row;
  if (row) Object.assign(emailDialogForm, row);
  else Object.assign(emailDialogForm, { templateName: '', subject: '', templateContent: '' });
  emailDialogVisible.value = true;
}

async function saveEmailTemplate() {
  try {
    const data = { ...emailDialogForm };
    if (editingEmail.value) await put(`/admin/message/email/templates/${editingEmail.value.id}`, data);
    else await post('/admin/message/email/templates', data);
    ElMessage.success('保存成功');
    emailDialogVisible.value = false;
    loadEmailTemplates();
  } catch (e) { /* ignore */ }
}

async function delEmailTemplate(id) {
  try {
    await ElMessageBox.confirm('确定删除该邮件模板？', '提示', { type: 'warning' });
    await del(`/admin/message/email/templates/${id}`);
    ElMessage.success('删除成功');
    loadEmailTemplates();
  } catch (e) { /* 用户取消 */ }
}

async function sendSms() {
  const phones = smsForm.phones.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
  if (!phones.length) return ElMessage.warning('请输入手机号');
  await post('/admin/message/sms/send', { phones, templateId: smsForm.templateId, content: smsForm.content });
  ElMessage.success('发送完成');
}

async function sendEmail() {
  const emails = emailForm.emails.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
  if (!emails.length) return ElMessage.warning('请输入邮箱');
  await post('/admin/message/email/send', { emails, templateId: emailForm.templateId, subject: emailForm.subject, content: emailForm.content });
  ElMessage.success('发送完成');
}

const smsLogs = ref([]);
const smsLogLoading = ref(false);
const smsLogPage = ref(1);
const smsLogTotal = ref(0);

const emailLogs = ref([]);
const emailLogLoading = ref(false);
const emailLogPage = ref(1);
const emailLogTotal = ref(0);

async function loadSmsLogs() {
  smsLogLoading.value = true;
  try {
    const res = await get('/admin/message/sms/logs/page', { page: smsLogPage.value, size: 20 });
    smsLogs.value = res.records || [];
    smsLogTotal.value = res.total || 0;
  } catch (e) { /* ignore */ }
  smsLogLoading.value = false;
}

async function loadEmailLogs() {
  emailLogLoading.value = true;
  try {
    const res = await get('/admin/message/email/logs/page', { page: emailLogPage.value, size: 20 });
    emailLogs.value = res.records || [];
    emailLogTotal.value = res.total || 0;
  } catch (e) { /* ignore */ }
  emailLogLoading.value = false;
}

onMounted(() => { loadSmsTemplates(); loadEmailTemplates(); loadSmsLogs(); loadEmailLogs(); });
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
</style>
