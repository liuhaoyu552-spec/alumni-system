<template>
  <view class="page-form">
    <!-- 导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: (statusBarHeight + 6) + 'px' }">
      <view class="nav-back" @click="goBack">
        <u-icon name="arrow-left" size="40" color="#fff" />
      </view>
      <text class="nav-title">{{ showRecords ? '预约记录' : '预约信息' }}</text>
      <view class="nav-placeholder" />
    </view>

    <!-- 预约记录模式 -->
    <view v-if="showRecords" class="records-wrap">
      <view v-if="records.length === 0" class="empty-state">
        <text class="empty-text">暂无预约记录</text>
      </view>
      <view v-for="r in records" :key="r.id" class="record-card" @click="viewDetail(r.id)">
        <view class="record-row">
          <text class="record-date">{{ r.bookingDate }}</text>
          <text class="record-status" :class="statusClass(r.status)">{{ statusLabel(r.status) }}</text>
        </view>
        <view class="record-row">
          <text class="record-name">{{ r.name }}</text>
          <text class="record-time">{{ r.createTime }}</text>
        </view>
      </view>
    </view>

    <!-- 预约详情模式 -->
    <view v-else-if="detailData" class="detail-wrap">
      <view class="detail-card">
        <view class="detail-row"><text class="dl">返校日期</text><text class="dv">{{ detailData.bookingDate }}</text></view>
        <view class="detail-row"><text class="dl">姓名</text><text class="dv">{{ detailData.name }}</text></view>
        <view class="detail-row"><text class="dl">手机号</text><text class="dv">{{ detailData.phone }}</text></view>
        <view class="detail-row"><text class="dl">身份证号</text><text class="dv">{{ detailData.idCard }}</text></view>
        <view class="detail-row"><text class="dl">入校时间</text><text class="dv">{{ detailData.inTime }}</text></view>
        <view class="detail-row"><text class="dl">离校时间</text><text class="dv">{{ detailData.outTime }}</text></view>
        <view class="detail-row"><text class="dl">进校方式</text><text class="dv">{{ detailData.inType }}</text></view>
        <view class="detail-row" v-if="detailData.college"><text class="dl">学院</text><text class="dv">{{ detailData.college }}</text></view>
        <view class="detail-row" v-if="detailData.graduationYear"><text class="dl">毕业年份</text><text class="dv">{{ detailData.graduationYear }}</text></view>
        <view class="detail-row" v-if="detailData.remark"><text class="dl">备注</text><text class="dv">{{ detailData.remark }}</text></view>
        <view class="detail-row" v-if="detailData.companionList && detailData.companionList.length">
          <text class="dl">随行人员</text>
          <view class="dv">
            <view v-for="(c, i) in detailData.companionList" :key="i" class="companion-tag">
              {{ c.companionName }}（{{ c.relation }}）
            </view>
          </view>
        </view>
        <view class="detail-status-row">
          <text class="dl">状态</text>
          <text class="dv" :class="statusClass(detailData.status)">{{ statusLabel(detailData.status) }}</text>
        </view>
      </view>
      <view class="btn-back" @click="detailData = null; loadRecords()">
        <text>返回列表</text>
      </view>
    </view>

    <!-- 预约填写模式 -->
    <scroll-view v-else scroll-y class="form-scroll">
      <!-- 返校日期 -->
      <view class="form-section">
        <text class="form-section-title">返校日期</text>
        <text class="date-display">{{ bookingDate }}（{{ weekdayLabel }}）</text>
      </view>

      <!-- 返校信息 -->
      <view class="form-section">
        <text class="form-section-title">返校信息</text>
        <view class="form-card">
          <view class="form-item">
            <text class="form-label"><text class="required">*</text>姓名</text>
            <input class="form-input" v-model="form.name" placeholder="请输入姓名" />
          </view>
          <view class="form-item">
            <text class="form-label"><text class="required">*</text>手机号</text>
            <input class="form-input" v-model="form.phone" type="number" maxlength="11" placeholder="请输入手机号" />
          </view>
          <view class="form-item">
            <text class="form-label"><text class="required">*</text>身份证号</text>
            <input class="form-input" v-model="form.idCard" maxlength="18" placeholder="请输入身份证号" />
          </view>
          <view class="form-item" @click="openDatePicker('inTime')">
            <text class="form-label"><text class="required">*</text>入校时间</text>
            <text class="form-value" :class="{ placeholder: !form.inTime }">{{ form.inTime || '请选择入校时间' }}</text>
            <u-icon name="arrow-right" size="24" color="#ccc" />
          </view>
          <view class="form-item" @click="openDatePicker('outTime')">
            <text class="form-label"><text class="required">*</text>离校时间</text>
            <text class="form-value" :class="{ placeholder: !form.outTime }">{{ form.outTime || '请选择离校时间' }}</text>
            <u-icon name="arrow-right" size="24" color="#ccc" />
          </view>
          <view class="form-item">
            <text class="form-label">所在学院</text>
            <input class="form-input" v-model="form.college" placeholder="请输入所在学院" />
          </view>
          <view class="form-item">
            <text class="form-label">毕业年份</text>
            <input class="form-input" v-model="form.graduationYear" type="number" maxlength="4" placeholder="请输入毕业年份" />
          </view>
          <view class="form-item" @click="showInTypePicker = true">
            <text class="form-label"><text class="required">*</text>进校方式</text>
            <text class="form-value" :class="{ placeholder: !form.inType }">{{ form.inType || '请选择进校方式' }}</text>
            <u-icon name="arrow-right" size="24" color="#ccc" />
          </view>
          <view class="form-item">
            <text class="form-label">备注</text>
            <input class="form-input" v-model="form.remark" placeholder="请输入备注" />
          </view>
        </view>
      </view>

      <!-- 随行人员信息 -->
      <view class="form-section">
        <view class="form-section-header">
          <text class="form-section-title">随行人员信息</text>
          <view class="btn-add" @click="addCompanion">
            <u-icon name="plus" size="32" color="#1677FF" />
          </view>
        </view>
        <view v-for="(c, idx) in form.companionList" :key="idx" class="companion-card">
          <view class="companion-header">
            <text class="companion-index">随行人员 {{ idx + 1 }}</text>
            <view class="btn-remove" @click="removeCompanion(idx)">
              <u-icon name="close" size="28" color="#FF4D4F" />
            </view>
          </view>
          <view class="form-item">
            <text class="form-label"><text class="required">*</text>姓名</text>
            <input class="form-input" v-model="c.companionName" placeholder="请输入" />
          </view>
          <view class="form-item">
            <text class="form-label"><text class="required">*</text>身份证号</text>
            <input class="form-input" v-model="c.companionIdCard" maxlength="18" placeholder="请输入" />
          </view>
          <view class="form-item" @click="openRelationPicker(idx)">
            <text class="form-label"><text class="required">*</text>与校友关系</text>
            <text class="form-value" :class="{ placeholder: !c.relation }">{{ c.relation || '请选择与校友关系' }}</text>
            <u-icon name="arrow-right" size="24" color="#ccc" />
          </view>
        </view>
      </view>

      <!-- 底部提交 -->
      <view class="submit-bar">
        <view class="btn-submit" @click="handleSubmit">
          <text class="btn-submit-text">提交信息</text>
        </view>
      </view>
    </scroll-view>

    <!-- 进校方式选择器 -->
    <u-picker :show="showInTypePicker" :columns="inTypeColumns" @confirm="onInTypeConfirm" @cancel="showInTypePicker = false" />

    <!-- 关系选择器 -->
    <u-picker :show="showRelationPicker" :columns="relationColumns" @confirm="onRelationConfirm" @cancel="showRelationPicker = false" />

    <!-- 日期选择器 -->
    <view class="date-mask" v-if="showDatePicker" @click="showDatePicker = false">
      <view class="date-picker-box" @click.stop>
        <view class="dp-title">选择{{ datePickField === 'inTime' ? '入校' : '离校' }}时间</view>
        <picker-view class="picker-view" :value="pickerValue" @change="onPickerChange" indicator-style="height: 50px;">
          <picker-view-column>
            <view v-for="y in years" :key="y" class="picker-item">{{ y }}年</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="m in 12" :key="m" class="picker-item">{{ m }}月</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="d in daysInMonth" :key="d" class="picker-item">{{ d }}日</view>
          </picker-view-column>
        </picker-view>
        <view class="dp-btn" @click="confirmDatePick">
          <text>确定</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { post, get } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const statusBarHeight = ref(20);
const bookingDate = ref('');
const showRecords = ref(false);
const records = ref([]);
const detailData = ref(null);

const form = reactive({
  name: '',
  phone: '',
  idCard: '',
  inTime: '',
  outTime: '',
  college: '',
  graduationYear: '',
  inType: '',
  remark: '',
  companionList: [],
});

const showInTypePicker = ref(false);
const showRelationPicker = ref(false);
const currentRelationIdx = ref(-1);
const showDatePicker = ref(false);
const datePickField = ref('');

const inTypeColumns = ref([['自驾', '公共交通', '出租车/网约车', '步行', '其他']]);
const relationColumns = ref([['家人', '朋友', '同学', '同事', '其他']]);

// Date picker state
const years = computed(() => {
  const currentYear = new Date().getFullYear();
  return [currentYear, currentYear + 1];
});
const pickerValue = ref([0, 0, 0]);
const tempYear = ref(0);
const tempMonth = ref(0);
const tempDay = ref(0);

const daysInMonth = computed(() => {
  const y = years.value[tempYear.value] || new Date().getFullYear();
  const m = (tempMonth.value || 0) + 1;
  return new Date(y, m, 0).getDate();
});

const weekdayLabel = computed(() => {
  if (!bookingDate.value) return '';
  const d = new Date(bookingDate.value);
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[d.getDay()];
});

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 20;
});

onLoad((options) => {
  if (options.date) {
    bookingDate.value = options.date;
    form.inTime = options.date;
    form.outTime = options.date;
  }
  if (options.showRecords === '1') {
    showRecords.value = true;
    loadRecords();
    return;
  }
  // 预填用户信息
  fillUserInfo();
});

async function fillUserInfo() {
  const info = userStore.userInfo;
  if (info) {
    form.name = info.realName || info.nickname || '';
    form.phone = info.phone || '';
    form.college = info.college || '';
    form.graduationYear = info.graduationYear ? String(info.graduationYear) : '';
  }
}

async function loadRecords() {
  try {
    const res = await post('/booking/myList');
    if (Array.isArray(res)) records.value = res;
  } catch (e) { /* ignore */ }
}

async function viewDetail(id) {
  try {
    const res = await post('/booking/detail', { id: Number(id) });
    if (res) detailData.value = res;
  } catch (e) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  }
}

function statusLabel(status) {
  const map = { 1: '待审核', 2: '已通过', 3: '已驳回' };
  return map[status] || '未知';
}
function statusClass(status) {
  const map = { 1: 'status-pending', 2: 'status-pass', 3: 'status-reject' };
  return map[status] || '';
}

function addCompanion() {
  form.companionList.push({ companionName: '', companionIdCard: '', relation: '' });
}

function removeCompanion(idx) {
  form.companionList.splice(idx, 1);
}

function openRelationPicker(idx) {
  currentRelationIdx.value = idx;
  showRelationPicker.value = true;
}

function onRelationConfirm(e) {
  if (currentRelationIdx.value >= 0 && form.companionList[currentRelationIdx.value]) {
    form.companionList[currentRelationIdx.value].relation = e.value[0];
  }
  showRelationPicker.value = false;
}

function onInTypeConfirm(e) {
  form.inType = e.value[0];
  showInTypePicker.value = false;
}

function openDatePicker(field) {
  datePickField.value = field;
  const currentDate = field === 'inTime' ? form.inTime : form.outTime;
  if (currentDate) {
    const d = new Date(currentDate);
    tempYear.value = d.getFullYear() === years.value[1] ? 1 : 0;
    tempMonth.value = d.getMonth();
    tempDay.value = d.getDate() - 1;
    pickerValue.value = [tempYear.value, tempMonth.value, tempDay.value];
  } else {
    const d = new Date(bookingDate.value || new Date());
    tempYear.value = 0;
    tempMonth.value = d.getMonth();
    tempDay.value = d.getDate() - 1;
    pickerValue.value = [0, tempMonth.value, tempDay.value];
  }
  showDatePicker.value = true;
}

function onPickerChange(e) {
  pickerValue.value = e.detail.value;
  tempYear.value = e.detail.value[0];
  tempMonth.value = e.detail.value[1];
  tempDay.value = e.detail.value[2];
}

function confirmDatePick() {
  const y = years.value[tempYear.value];
  const m = String(tempMonth.value + 1).padStart(2, '0');
  const d = String(tempDay.value + 1).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;
  if (datePickField.value === 'inTime') {
    form.inTime = dateStr;
  } else {
    form.outTime = dateStr;
  }
  showDatePicker.value = false;
}

function validate() {
  if (!form.name || !form.name.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' }); return false;
  }
  if (!form.phone || !/^1\d{10}$/.test(form.phone)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' }); return false;
  }
  if (!form.idCard || !/^\d{15,18}$/.test(form.idCard)) {
    uni.showToast({ title: '请输入正确的身份证号', icon: 'none' }); return false;
  }
  if (!form.inTime) {
    uni.showToast({ title: '请选择入校时间', icon: 'none' }); return false;
  }
  if (!form.outTime) {
    uni.showToast({ title: '请选择离校时间', icon: 'none' }); return false;
  }
  if (form.inTime > form.outTime) {
    uni.showToast({ title: '入校时间不能晚于离校时间', icon: 'none' }); return false;
  }
  if (!form.inType) {
    uni.showToast({ title: '请选择进校方式', icon: 'none' }); return false;
  }
  for (let i = 0; i < form.companionList.length; i++) {
    const c = form.companionList[i];
    if (!c.companionName || !c.companionName.trim()) {
      uni.showToast({ title: `请输入随行人员${i + 1}的姓名`, icon: 'none' }); return false;
    }
    if (!c.companionIdCard || !/^\d{15,18}$/.test(c.companionIdCard)) {
      uni.showToast({ title: `请输入随行人员${i + 1}正确的身份证号`, icon: 'none' }); return false;
    }
    if (!c.relation) {
      uni.showToast({ title: `请选择随行人员${i + 1}与校友关系`, icon: 'none' }); return false;
    }
  }
  return true;
}

async function handleSubmit() {
  if (!validate()) return;
  try {
    const data = {
      bookingDate: bookingDate.value,
      ...form,
    };
    await post('/booking/submit', data);
    uni.showToast({ title: '预约成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack({ delta: 1 });
    }, 1200);
  } catch (e) {
    // error handled by interceptor
  }
}

function goBack() {
  if (detailData.value) {
    detailData.value = null;
    loadRecords();
    return;
  }
  uni.navigateBack({ delta: 1 });
}
</script>

<style lang="scss" scoped>
.page-form {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 160rpx;
}

/* 导航栏 */
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 16rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
}
.nav-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #fff;
}
.nav-placeholder {
  width: 64rpx;
}

/* 表单区域 */
.form-scroll {
  height: calc(100vh - 88rpx - 60rpx);
}

.form-section {
  background: #fff;
  margin: 20rpx 24rpx;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
}
.form-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}
.form-section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 16rpx;
}
.form-section-header .form-section-title {
  margin-bottom: 0;
}
.date-display {
  font-size: 28rpx;
  color: #999;
}
.form-card {
  background: #fafafa;
  border-radius: 12rpx;
  overflow: hidden;
}
.form-item {
  display: flex;
  align-items: center;
  padding: 26rpx 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
  background: #fff;
}
.form-item:last-child {
  border-bottom: none;
}
.form-label {
  width: 160rpx;
  font-size: 28rpx;
  color: #333;
  flex-shrink: 0;
}
.required {
  color: #FF4D4F;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  text-align: right;
}
.form-value {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  text-align: right;
}
.form-value.placeholder {
  color: #ccc;
}

/* 随行人员 */
.btn-add {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e6f4ff;
  border-radius: 50%;
}
.companion-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #e8e8e8;
}
.companion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10rpx 0 16rpx;
}
.companion-index {
  font-size: 26rpx;
  color: #1677FF;
  font-weight: 500;
}
.btn-remove {
  padding: 8rpx;
}

/* 提交按钮 */
.submit-bar {
  padding: 24rpx;
}
.btn-submit {
  width: 100%;
  height: 96rpx;
  line-height: 96rpx;
  text-align: center;
  background: linear-gradient(135deg, #1677FF, #4096FF);
  border-radius: 48rpx;
}
.btn-submit-text {
  font-size: 32rpx;
  color: #fff;
  font-weight: 600;
}

/* 预约记录 */
.records-wrap {
  padding: 20rpx 24rpx;
}
.empty-state {
  text-align: center;
  padding: 100rpx 0;
}
.empty-text {
  font-size: 28rpx;
  color: #999;
}
.record-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
}
.record-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}
.record-row:last-child {
  margin-bottom: 0;
}
.record-date {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}
.record-status {
  font-size: 24rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}
.status-pending { background: #FFF7E6; color: #FA8C16; }
.status-pass { background: #F6FFED; color: #52C41A; }
.status-reject { background: #FFF2F0; color: #FF4D4F; }
.record-name {
  font-size: 26rpx;
  color: #666;
}
.record-time {
  font-size: 24rpx;
  color: #999;
}

/* 详情 */
.detail-wrap {
  padding: 20rpx 24rpx;
}
.detail-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
}
.detail-row {
  display: flex;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.detail-row:last-child {
  border-bottom: none;
}
.dl {
  width: 160rpx;
  font-size: 28rpx;
  color: #999;
  flex-shrink: 0;
}
.dv {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}
.detail-status-row {
  display: flex;
  padding: 16rpx 0;
  align-items: center;
}
.detail-status-row .dl {
  width: 160rpx;
  font-size: 28rpx;
  color: #999;
}
.companion-tag {
  font-size: 26rpx;
  color: #555;
  margin-bottom: 4rpx;
}
.btn-back {
  text-align: center;
  padding: 28rpx;
  font-size: 28rpx;
  color: #1677FF;
}

/* 日期选择器弹窗 */
.date-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}
.date-picker-box {
  width: 100%;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 24rpx 0 40rpx;
}
.dp-title {
  text-align: center;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  padding: 16rpx 0;
}
.picker-view {
  width: 100%;
  height: 400rpx;
}
.picker-item {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #333;
}
.dp-btn {
  width: 80%;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  margin: 20rpx auto 0;
  background: #1677FF;
  color: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
}
</style>
