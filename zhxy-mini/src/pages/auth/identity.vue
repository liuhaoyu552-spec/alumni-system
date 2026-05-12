<template>
  <view class="page-identity">
    <view class="header-section">
      <u-icon name="credit-card" size="48" color="rgba(255,255,255,0.8)" />
      <text class="header-title">校友卡认证</text>
      <text class="header-desc">完成认证后即可领取专属电子校友卡</text>
    </view>

    <!-- 未注册手机号提示 -->
    <view v-if="!hasPhone" class="no-phone-tip">
      <u-icon name="info-circle-fill" size="36" color="#FAAD14" />
      <view class="tip-content">
        <text class="tip-title">请先完成手机号注册</text>
        <text class="tip-desc">只有完成手机号注册的用户才能进行校友卡认证</text>
      </view>
      <button class="tip-btn" @click="goToRegister">去注册</button>
    </view>

    <!-- 认证表单 -->
    <view v-else class="form-section">
      <!-- 认证说明 -->
      <view class="auth-notice">
        <u-icon name="info-circle" size="32" color="#1677FF" />
        <text class="notice-text">系统将与学校档案数据库比对验证，匹配成功后自动颁发校友卡</text>
      </view>

      <!-- 身份类型选择 -->
      <view class="id-type-cards">
        <view class="id-type-card" :class="{ selected: identityType === 'student' }" @click="identityType = 'student'">
          <u-icon name="star" size="48" color="#1677FF" />
          <text class="type-name">在校生/毕业生</text>
          <text class="type-desc">通过身份证号认证</text>
        </view>
        <view class="id-type-card" :class="{ selected: identityType === 'teacher' }" @click="identityType = 'teacher'">
          <u-icon name="account-fill" size="48" color="#52C41A" />
          <text class="type-name">教职工</text>
          <text class="type-desc">通过工号+身份证号认证</text>
        </view>
      </view>

      <!-- 基本信息 -->
      <view class="form-card">
        <text class="form-section-title">基本信息（必填）</text>

        <view class="form-item">
          <text class="form-label required">姓名</text>
          <input v-model="form.realName" class="form-input" placeholder="请输入真实姓名" />
        </view>
        <view class="form-item">
          <text class="form-label required">性别</text>
          <view class="gender-switch">
            <view class="gender-btn" :class="{ active: form.gender === '男' }" @click="form.gender = '男'">
              <u-icon name="man" size="32" :color="form.gender === '男' ? '#fff' : '#999'" />
              <text>男</text>
            </view>
            <view class="gender-btn" :class="{ active: form.gender === '女' }" @click="form.gender = '女'">
              <u-icon name="woman" size="32" :color="form.gender === '女' ? '#fff' : '#999'" />
              <text>女</text>
            </view>
          </view>
        </view>
        <view class="form-item">
          <text class="form-label required">身份证号</text>
          <input v-model="form.idCard" class="form-input" placeholder="请输入18位身份证号" maxlength="18" />
        </view>

        <!-- 学生字段 -->
        <template v-if="identityType === 'student'">
          <view class="form-item">
            <text class="form-label">学历层次</text>
            <picker :range="educationLevels" @change="(e) => form.educationLevel = educationLevels[e.detail.value]">
              <view class="form-picker">{{ form.educationLevel || '请选择学历' }}</view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">入学年份</text>
            <picker :range="enrollmentYearRange" @change="(e) => form.enrollmentYear = enrollmentYearRange[e.detail.value]">
              <view class="form-picker">{{ form.enrollmentYear || '请选择' }}</view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">毕业年份</text>
            <picker :range="graduationYearRange" @change="(e) => form.graduationYear = graduationYearRange[e.detail.value]">
              <view class="form-picker">{{ form.graduationYear || '请选择' }}</view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">学院</text>
            <input v-model="form.college" class="form-input" placeholder="请输入学院名称" />
          </view>
          <view class="form-item">
            <text class="form-label">专业</text>
            <input v-model="form.major" class="form-input" placeholder="请输入专业名称" />
          </view>
          <view class="form-item">
            <text class="form-label">辅导员</text>
            <input v-model="form.counselor" class="form-input" placeholder="请输入辅导员姓名（选填）" />
          </view>
        </template>

        <!-- 教师字段 -->
        <template v-if="identityType === 'teacher'">
          <view class="form-item">
            <text class="form-label required">工号</text>
            <input v-model="form.teacherNo" class="form-input" placeholder="请输入教职工工号" />
          </view>
          <view class="form-item">
            <text class="form-label">部门/院系</text>
            <input v-model="form.college" class="form-input" placeholder="请输入所属部门" />
          </view>
        </template>
      </view>

      <!-- 职业信息 -->
      <view class="form-card">
        <text class="form-section-title">职业信息</text>

        <view class="form-item">
          <text class="form-label">工作单位</text>
          <input v-model="form.company" class="form-input" placeholder="请输入工作单位" />
        </view>
        <view class="form-item">
          <text class="form-label">行业</text>
          <input v-model="form.industry" class="form-input" placeholder="如：IT互联网、教育、金融等" />
        </view>
        <view class="form-item">
          <text class="form-label">所在城市</text>
          <input v-model="form.currentCity" class="form-input" placeholder="请输入当前所在城市" />
        </view>
      </view>

      <button class="btn-submit" @click="submitIdentityAuth" :loading="loading" :disabled="!canSubmit">
        {{ loading ? '认证中...' : (hasAuth ? '已认证' : '提交认证，领取校友卡') }}
      </button>

      <text class="privacy-note">提交即表示信息真实有效，系统将严格比对学校档案数据</text>
    </view>

    <!-- 认证结果弹窗 -->
    <view v-if="resultVisible" class="result-overlay" @click="resultVisible = false">
      <view class="result-modal" @click.stop>
        <u-icon v-if="resultStatus === 'success'" name="checkmark-circle-fill" size="80" color="#52C41A" />
        <u-icon v-else-if="resultStatus === 'fail'" name="close-circle-fill" size="80" color="#F5222D" />
        <u-icon v-else name="clock" size="80" color="#FAAD14" />
        <text class="result-msg">{{ resultMessage }}</text>
        <text v-if="resultExtra" class="result-extra">{{ resultExtra }}</text>

        <!-- 多匹配候选 -->
        <view v-if="needManualSelect" class="candidates-list">
          <text class="candidates-title">请选择您的档案记录</text>
          <view v-for="c in candidates" :key="c.id" class="candidate-item" @click="selectArchive(c)">
            <text class="candidate-name">{{ c.realName || '--' }}</text>
            <text class="candidate-info">{{ c.college || c.department }} · {{ c.major || c.positionTitle }} · {{ c.graduationYear || '' }}</text>
            <text v-if="c.className" class="candidate-info">{{ c.className }}</text>
          </view>
        </view>

        <button v-if="resultStatus === 'success'" class="btn-done" @click="goToCard">查看我的校友卡</button>
        <button v-else class="btn-retry" @click="resultVisible = false">关闭</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { post, get } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const loading = ref(false);
const hasPhone = ref(false);
const hasAuth = ref(false);
const identityType = ref('student');

const form = reactive({
  realName: '', gender: '', idCard: '',
  teacherNo: '',
  educationLevel: '', enrollmentYear: '', graduationYear: '',
  college: '', major: '', counselor: '',
  company: '', industry: '', currentCity: '',
});

const currentYear = new Date().getFullYear();
const enrollmentYearRange = Array.from({ length: 60 }, (_, i) => String(currentYear - i));
const graduationYearRange = Array.from({ length: 40 }, (_, i) => String(currentYear - 20 + i));
const educationLevels = ['本科', '硕士', '博士', '大专', '中专', '其他'];

const canSubmit = computed(() => {
  if (hasAuth.value) return false;
  if (!form.realName || !form.gender || form.idCard.length !== 18) return false;
  if (identityType.value === 'teacher' && !form.teacherNo) return false;
  return true;
});

// 结果弹窗
const resultVisible = ref(false);
const resultStatus = ref('');
const resultMessage = ref('');
const resultExtra = ref('');
const needManualSelect = ref(false);
const candidates = ref([]);

onMounted(async () => {
  await userStore.loginIfNeeded();
  if (userStore.token) {
    await userStore.fetchUserInfo();
    const info = userStore.userInfo;
    if (info) {
      hasPhone.value = !!info.phone;
      hasAuth.value = info.identityAuthStatus === 1;
      // 只有已认证的用户才预填表单（用于纠错场景），未认证用户保持空白
      // 防止注销后重新注册时看到前一个账号的残留信息
      if (hasAuth.value) {
        if (info.realName) form.realName = info.realName;
        if (info.gender) form.gender = info.gender;
        if (info.idCard) form.idCard = info.idCard;
        if (info.teacherNo) form.teacherNo = info.teacherNo;
        if (info.college) form.college = info.college;
        if (info.major) form.major = info.major;
        if (info.company) form.company = info.company;
        if (info.industry) form.industry = info.industry;
        if (info.currentCity) form.currentCity = info.currentCity;
      }
    }
  }
});

async function submitIdentityAuth() {
  if (!canSubmit.value) return;
  loading.value = true;
  try {
    const identityData = {
      identityType: identityType.value,
      realName: form.realName.trim(),
      gender: form.gender,
      idCard: form.idCard.trim().toUpperCase(),
      educationLevel: form.educationLevel,
      college: form.college.trim(),
      company: form.company.trim(),
      industry: form.industry.trim(),
      currentCity: form.currentCity.trim(),
    };

    if (identityType.value === 'student') {
      identityData.enrollmentYear = form.enrollmentYear;
      identityData.graduationYear = form.graduationYear;
      identityData.major = form.major.trim();
      identityData.counselor = form.counselor.trim();
    } else {
      identityData.teacherNo = form.teacherNo.trim();
    }

    const res = await post('/wx/auth/identity', {
      identityData: JSON.stringify(identityData),
    });

    if (res.status === 'success') {
      resultStatus.value = 'success';
      resultMessage.value = res.message || '认证通过，已为您颁发电子校友卡';
      resultExtra.value = res.cardNo ? '校友卡号：' + res.cardNo : '';
      hasAuth.value = true;
      await userStore.fetchUserInfo();
    } else if (res.status === 'multi_match') {
      resultStatus.value = 'multi';
      resultMessage.value = '找到多条档案记录，请选择';
      needManualSelect.value = true;
      candidates.value = res.candidates || [];
    } else {
      resultStatus.value = 'fail';
      resultMessage.value = res.message || '认证失败，请检查所填信息';
    }
    resultVisible.value = true;
  } catch (e) {
    uni.showToast({ title: e.message || '认证失败，请重试', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

async function selectArchive(candidate) {
  try {
    await post('/wx/auth/manual-select', {
      archiveId: candidate.id,
      type: identityType.value,
    });
    resultStatus.value = 'success';
    resultMessage.value = '认证通过，已为您颁发电子校友卡';
    needManualSelect.value = false;
    hasAuth.value = true;
    await userStore.fetchUserInfo();
  } catch (e) {
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
}

function goToCard() {
  resultVisible.value = false;
  uni.navigateTo({ url: '/pages/alumni-card/index' });
}

function goToRegister() {
  uni.navigateTo({ url: '/pages/auth/register' });
}
</script>

<style lang="scss" scoped>
.page-identity { min-height: 100vh; background: #f5f5f5; padding: 30rpx; }

.header-section {
  background: linear-gradient(135deg, #1677FF, #52C41A);
  border-radius: 16rpx; padding: 48rpx 40rpx; text-align: center; margin-bottom: 30rpx;
  .header-title { color: #fff; font-size: 36rpx; font-weight: 600; display: block; margin: 16rpx 0 8rpx; }
  .header-desc { color: rgba(255,255,255,0.8); font-size: 26rpx; display: block; }
}

/* 未注册提示 */
.no-phone-tip {
  background: #FFFBE6; border-radius: 16rpx; padding: 32rpx;
  display: flex; align-items: center; gap: 16rpx; margin-bottom: 30rpx;
  .tip-content { flex: 1; }
  .tip-title { font-size: 28rpx; font-weight: 600; color: #333; display: block; }
  .tip-desc { font-size: 24rpx; color: #999; margin-top: 4rpx; display: block; }
  .tip-btn { flex-shrink: 0; padding: 12rpx 28rpx; background: #1677FF; color: #fff; border-radius: 32rpx; font-size: 24rpx; border: none; }
}

/* 认证说明 */
.auth-notice {
  display: flex; align-items: flex-start; gap: 12rpx;
  background: #E6F4FF; border-radius: 12rpx; padding: 20rpx 24rpx; margin-bottom: 24rpx;
  .notice-text { flex: 1; font-size: 24rpx; color: #1677FF; line-height: 1.6; }
}

/* 身份类型卡片 */
.id-type-cards { display: flex; gap: 20rpx; margin-bottom: 24rpx; }
.id-type-card {
  flex: 1; background: #fff; border-radius: 16rpx; padding: 32rpx 20rpx;
  text-align: center; border: 3rpx solid transparent;
  &.selected { border-color: #1677FF; background: #E6F4FF; }
  .type-name { font-size: 28rpx; font-weight: 600; display: block; margin-top: 10rpx; }
  .type-desc { font-size: 22rpx; color: #999; margin-top: 6rpx; display: block; }
}

.form-card {
  background: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 24rpx;
}
.form-section-title { font-size: 30rpx; font-weight: 600; color: #333; margin-bottom: 24rpx; display: block; padding-bottom: 16rpx; border-bottom: 1rpx solid #f0f0f0; }

.form-item { padding: 20rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.form-item:last-child { border-bottom: none; }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
.form-label.required::before { content: '* '; color: #F5222D; }
.form-input { font-size: 28rpx; background: #F7F8FA; border-radius: 12rpx; padding: 18rpx 20rpx; }
.form-picker { font-size: 28rpx; color: #1677FF; padding: 18rpx 20rpx; background: #F7F8FA; border-radius: 12rpx; }

.gender-switch { display: flex; gap: 20rpx; }
.gender-btn {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 10rpx;
  padding: 20rpx; background: #F7F8FA; border-radius: 12rpx;
  border: 2rpx solid transparent; font-size: 28rpx; color: #999;
  &.active { border-color: #1677FF; background: #E6F4FF; color: #1677FF; font-weight: 500; }
}

.btn-submit {
  width: 100%; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; border-radius: 48rpx; font-size: 32rpx; font-weight: 600;
  border: none; margin-bottom: 20rpx;
  &[disabled] { opacity: 0.5; }
}

.privacy-note { display: block; text-align: center; font-size: 22rpx; color: #ccc; margin-bottom: 40rpx; }

/* 结果弹窗 */
.result-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.result-modal {
  width: 600rpx; background: #fff; border-radius: 24rpx;
  padding: 60rpx 40rpx; text-align: center;
  .result-msg { font-size: 34rpx; font-weight: 600; color: #333; display: block; margin: 20rpx 0 8rpx; }
  .result-extra { font-size: 26rpx; color: #999; display: block; margin-bottom: 20rpx; }
}
.btn-done, .btn-retry {
  width: 100%; height: 88rpx; line-height: 88rpx;
  border-radius: 44rpx; font-size: 30rpx; border: none; margin-top: 24rpx;
}
.btn-done { background: linear-gradient(135deg, #1677FF, #52C41A); color: #fff; }
.btn-retry { background: #F5F5F5; color: #666; }

.candidates-list { text-align: left; margin-top: 24rpx; }
.candidates-title { font-size: 26rpx; font-weight: 600; color: #333; display: block; margin-bottom: 16rpx; }
.candidate-item {
  padding: 24rpx; margin-bottom: 12rpx; background: #F7F8FA; border-radius: 12rpx;
  border: 2rpx solid transparent;
  &:active { border-color: #1677FF; background: #E6F4FF; }
  .candidate-name { font-size: 30rpx; font-weight: 500; color: #333; display: block; }
  .candidate-info { font-size: 24rpx; color: #999; margin-top: 4rpx; display: block; }
}
</style>
