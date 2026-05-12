<template>
  <view class="page-archive">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="nav-left" @click="goBack">
          <u-icon name="arrow-left" size="40" color="#fff" />
        </view>
        <text class="nav-title">学籍管理</text>
        <view class="nav-right">
          <view class="nav-icon" @click="showMore">
            <text class="nav-icon-dot">•••</text>
          </view>
          <view class="nav-icon" @click="goBack">
            <text class="nav-icon-close">✕</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 标签栏 -->
    <view class="tab-bar">
      <view
        class="tab-item"
        :class="{ active: activeTab === 0 }"
        @click="activeTab = 0"
      >
        <text class="tab-text">学籍信息</text>
        <view class="tab-underline" v-if="activeTab === 0" />
      </view>
      <view
        class="tab-item"
        :class="{ active: activeTab === 1 }"
        @click="activeTab = 1"
      >
        <text class="tab-text">修改记录</text>
        <view class="tab-underline" v-if="activeTab === 1" />
      </view>
    </view>

    <!-- 学籍信息 Tab -->
    <view class="tab-content" v-if="activeTab === 0">
      <view class="archive-list" v-if="archives.length">
        <view class="archive-card" v-for="(item, idx) in archives" :key="idx">
          <!-- 卡片标题行 -->
          <view class="card-header">
            <view class="card-title-row">
              <view class="title-bar" />
              <text class="card-title">{{ item.education || '本科' }}</text>
            </view>
            <view class="card-edit" @click="showEdit(item)">
              <u-icon name="edit-pen" size="32" color="#1677FF" />
            </view>
          </view>

          <!-- 卡片信息列表 -->
          <view class="card-body">
            <view class="info-row">
              <text class="info-label">学历</text>
              <text class="info-value">{{ item.education || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">入学年</text>
              <text class="info-value">{{ item.enrollmentYear || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">毕业年</text>
              <text class="info-value">{{ item.graduationYear || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">学院</text>
              <text class="info-value">{{ item.college || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">专业</text>
              <text class="info-value">{{ item.major || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">学号</text>
              <text class="info-value">{{ item.studentNo || '--' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <u-icon name="file-text" size="80" color="#DDD" />
        <text class="empty-text">暂无学籍信息</text>
        <text class="empty-hint">请认证校友身份或手动添加学籍</text>
      </view>

      <!-- 新增学籍按钮 -->
      <view class="add-btn-wrap">
        <view class="btn-add-archive" @click="showAdd">
          <text class="add-icon">+</text>
          <text class="add-text">新增学籍</text>
        </view>
      </view>
    </view>

    <!-- 修改记录 Tab -->
    <view class="tab-content" v-if="activeTab === 1">
      <view class="correction-list" v-if="corrections.length">
        <view class="correction-item" v-for="(item, idx) in corrections" :key="idx">
          <view class="correction-header">
            <text class="correction-field">{{ item.field || '--' }}</text>
            <text class="correction-time">{{ formatTime(item.createTime) }}</text>
          </view>
          <view class="correction-body">
            <view class="correction-row">
              <text class="correction-label">原值：</text>
              <text class="correction-val old-val">{{ item.originalValue || '--' }}</text>
            </view>
            <view class="correction-row">
              <text class="correction-label">修改为：</text>
              <text class="correction-val new-val">{{ item.correctedValue || '--' }}</text>
            </view>
            <view class="correction-row" v-if="item.reason">
              <text class="correction-label">原因：</text>
              <text class="correction-val">{{ item.reason }}</text>
            </view>
          </view>
          <view class="correction-status">
            <text class="status-tag" :class="item.status === 1 ? 'approved' : item.status === 2 ? 'rejected' : 'pending'">
              {{ item.status === 1 ? '已通过' : item.status === 2 ? '已拒绝' : '审核中' }}
            </text>
          </view>
        </view>
      </view>
      <view class="empty-state" v-else>
        <u-icon name="order" size="80" color="#DDD" />
        <text class="empty-text">暂无修改记录</text>
      </view>
    </view>

    <!-- 新增/编辑弹窗 -->
    <view class="modal-mask" v-if="dialogVisible" @click="dialogVisible = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">{{ editingId ? '编辑学籍' : '新增学籍' }}</text>
        <view class="form-list">
          <view class="form-item">
            <text class="form-label">学历</text>
            <input class="form-input" v-model="form.education" placeholder="如：本科、硕士、博士" placeholder-style="color:#CCC" />
          </view>
          <view class="form-item">
            <text class="form-label">入学年</text>
            <input class="form-input" v-model="form.enrollmentYear" type="number" placeholder="如：2011" placeholder-style="color:#CCC" />
          </view>
          <view class="form-item">
            <text class="form-label">毕业年</text>
            <input class="form-input" v-model="form.graduationYear" type="number" placeholder="如：2015" placeholder-style="color:#CCC" />
          </view>
          <view class="form-item">
            <text class="form-label">学院</text>
            <input class="form-input" v-model="form.college" placeholder="如：社会事业学院" placeholder-style="color:#CCC" />
          </view>
          <view class="form-item">
            <text class="form-label">专业</text>
            <input class="form-input" v-model="form.major" placeholder="如：劳动与社会保障" placeholder-style="color:#CCC" />
          </view>
          <view class="form-item">
            <text class="form-label">学号</text>
            <input class="form-input" v-model="form.studentNo" placeholder="请输入学号" placeholder-style="color:#CCC" />
          </view>
        </view>
        <view class="modal-btns">
          <view class="btn-cancel" @click="dialogVisible = false">取消</view>
          <view class="btn-confirm" @click="saveArchive">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const statusBarHeight = ref(20);
const activeTab = ref(0);
const archives = ref([]);
const corrections = ref([]);
const dialogVisible = ref(false);
const editingId = ref(null);

const form = reactive({
  education: '',
  enrollmentYear: '',
  graduationYear: '',
  college: '',
  major: '',
  studentNo: '',
});

onMounted(async () => {
  const sysInfo = uni.getSystemInfoSync();
  statusBarHeight.value = sysInfo.statusBarHeight || 20;

  await userStore.loginIfNeeded();
  if (userStore.token) {
    loadArchives();
    loadCorrections();
  }
});

async function loadArchives() {
  try {
    const data = await get('/wx/archive/my');
    archives.value = Array.isArray(data) ? data : [];
  } catch (e) { /* ignore */ }
}

async function loadCorrections() {
  try {
    const data = await get('/wx/archive/corrections');
    corrections.value = Array.isArray(data) ? data : [];
  } catch (e) { /* ignore */ }
}

function showAdd() {
  editingId.value = null;
  Object.assign(form, {
    education: '本科',
    enrollmentYear: '',
    graduationYear: '',
    college: '',
    major: '',
    studentNo: '',
  });
  dialogVisible.value = true;
}

function showEdit(item) {
  editingId.value = item.id;
  Object.assign(form, {
    education: item.education || '本科',
    enrollmentYear: item.enrollmentYear ? String(item.enrollmentYear) : '',
    graduationYear: item.graduationYear ? String(item.graduationYear) : '',
    college: item.college || '',
    major: item.major || '',
    studentNo: item.studentNo || '',
  });
  dialogVisible.value = true;
}

async function saveArchive() {
  const payload = {
    educationLevel: form.education,
    enrollmentYear: form.enrollmentYear ? Number(form.enrollmentYear) : null,
    graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
    college: form.college,
    major: form.major,
    studentNo: form.studentNo,
  };

  try {
    if (editingId.value) {
      await put('/wx/archive/' + editingId.value, payload);
      uni.showToast({ title: '修改成功', icon: 'success' });
    } else {
      await post('/wx/archive', payload);
      uni.showToast({ title: '新增成功', icon: 'success' });
    }
    dialogVisible.value = false;
    loadArchives();
  } catch (e) { /* ignore */ }
}

function formatTime(val) {
  if (!val) return '';
  const s = String(val);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function showMore() {
  uni.showActionSheet({
    itemList: ['刷新数据'],
    success: (res) => {
      if (res.tapIndex === 0) { loadArchives(); loadCorrections(); }
    },
  });
}

function goBack() {
  uni.navigateBack({ delta: 1 });
}
</script>

<style lang="scss" scoped>
.page-archive {
  min-height: 100vh;
  background: #F5F5F5;
}

/* ========== 自定义导航栏 ========== */
.nav-bar {
  background: #1677FF;
  padding-bottom: 12rpx;
}
.nav-content {
  height: 88rpx;
  display: flex;
  align-items: center;
  position: relative;
}
.nav-left {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 34rpx;
  color: #fff;
}
.nav-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding-right: 20rpx;
}
.nav-icon {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-icon-dot {
  color: #fff;
  font-size: 28rpx;
  letter-spacing: 2rpx;
}
.nav-icon-close {
  color: #fff;
  font-size: 32rpx;
}

/* ========== 标签栏 ========== */
.tab-bar {
  background: #fff;
  display: flex;
  border-bottom: 1rpx solid #F0F0F0;
}
.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 0 20rpx;
  position: relative;
}
.tab-text {
  font-size: 30rpx;
  color: #999;
}
.tab-item.active .tab-text {
  color: #333;
  font-weight: 500;
}
.tab-underline {
  position: absolute;
  bottom: 0;
  width: 56rpx;
  height: 4rpx;
  background: #1677FF;
  border-radius: 2rpx;
}

/* ========== Tab 内容区 ========== */
.tab-content {
  padding: 24rpx;
  padding-bottom: 160rpx;
}

/* ========== 学籍卡片 ========== */
.archive-card {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06);
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 28rpx 20rpx;
  border-bottom: 1rpx solid #F5F5F5;
}
.card-title-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.title-bar {
  width: 6rpx;
  height: 28rpx;
  background: #1677FF;
  border-radius: 3rpx;
}
.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}
.card-edit {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-body {
  padding: 8rpx 28rpx 28rpx;
}
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #F9F9F9;
}
.info-row:last-child {
  border-bottom: none;
}
.info-label {
  font-size: 28rpx;
  color: #999;
  flex-shrink: 0;
}
.info-value {
  font-size: 28rpx;
  color: #333;
  text-align: right;
}

/* ========== 新增按钮 ========== */
.add-btn-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx;
  background: #F5F5F5;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}
.btn-add-archive {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  height: 88rpx;
  border: 2rpx dashed #1677FF;
  border-radius: 16rpx;
  background: #fff;
}
.add-icon {
  font-size: 36rpx;
  color: #1677FF;
  font-weight: 300;
}
.add-text {
  font-size: 30rpx;
  color: #1677FF;
}

/* ========== 空状态 ========== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}
.empty-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 24rpx;
}
.empty-hint {
  font-size: 24rpx;
  color: #CCC;
  margin-top: 12rpx;
}

/* ========== 修改记录 ========== */
.correction-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.correction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}
.correction-field {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}
.correction-time {
  font-size: 24rpx;
  color: #BBB;
}
.correction-body {
  margin-bottom: 16rpx;
}
.correction-row {
  display: flex;
  padding: 8rpx 0;
  font-size: 26rpx;
}
.correction-label {
  color: #999;
  flex-shrink: 0;
}
.correction-val {
  color: #666;
  flex: 1;
}
.old-val {
  text-decoration: line-through;
}
.new-val {
  color: #1677FF;
}
.correction-status {
  display: flex;
  justify-content: flex-end;
}
.status-tag {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}
.status-tag.pending {
  background: #FFF7E6;
  color: #FA8C16;
}
.status-tag.approved {
  background: #F0FFF4;
  color: #52C41A;
}
.status-tag.rejected {
  background: #FFF0F0;
  color: #F5222D;
}

/* ========== 弹窗 ========== */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.modal-box {
  width: 640rpx;
  max-height: 80vh;
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx 32rpx;
  overflow-y: auto;
}
.modal-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  text-align: center;
  display: block;
  margin-bottom: 32rpx;
}
.form-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F5F5F5;
}
.form-label {
  width: 120rpx;
  font-size: 28rpx;
  color: #666;
  flex-shrink: 0;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  height: 64rpx;
  text-align: right;
}
.modal-btns {
  display: flex;
  gap: 24rpx;
  margin-top: 36rpx;
}
.btn-cancel {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: #F5F5F5;
  color: #666;
  border-radius: 12rpx;
  font-size: 28rpx;
}
.btn-confirm {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: #1677FF;
  color: #fff;
  border-radius: 12rpx;
  font-size: 28rpx;
}
</style>
