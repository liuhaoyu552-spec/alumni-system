<template>
  <view class="page-realname">
    <view class="header-info">
      <u-icon name="lock" size="56" color="rgba(255,255,255,0.8)" />
      <text class="info-title">实名认证</text>
      <text class="info-desc">根据相关法律法规，需要完成实名认证后方可使用完整功能</text>
    </view>

    <view class="form-card">
      <view class="form-item">
        <text class="form-label">真实姓名</text>
        <input v-model="form.realName" class="form-input" placeholder="请输入身份证上的真实姓名" />
      </view>
      <view class="form-item">
        <text class="form-label">身份证号</text>
        <input v-model="form.idCard" class="form-input" placeholder="请输入18位身份证号" maxlength="18" />
      </view>
    </view>

    <!-- 人脸识别区域 -->
    <view class="face-section">
      <text class="section-title">人脸识别验证</text>
      <view class="face-camera" @click="startFaceRecognition">
        <view v-if="!faceCaptured" class="face-placeholder">
          <u-icon name="camera" size="64" color="#999" />
          <text class="face-hint">点击进行人脸识别</text>
          <text class="face-desc">请确保光线充足，面部正对摄像头</text>
        </view>
        <image v-else :src="faceImage" class="face-image" mode="aspectFill"></image>
      </view>
      <view class="face-status" v-if="faceStatus">
        <text :class="faceStatus === 'ok' ? 'status-ok' : 'status-fail'">
          {{ faceStatus === 'ok' ? '' : '' }}
          <text v-if="faceStatus === 'ok'" class="status-ok"><u-icon name="checkmark-circle-fill" size="24" color="#52C41A" /> 活体检测通过</text>
          <text v-else class="status-fail"><u-icon name="close-circle-fill" size="24" color="#F5222D" /> 识别失败，请重试</text>
        </text>
      </view>
    </view>

    <button class="btn-submit" @click="submitAuth" :disabled="!canSubmit" :loading="loading">
      {{ loading ? '认证中...' : '提交认证' }}
    </button>

    <text class="privacy-note">提交即表示同意《用户协议》和《隐私政策》</text>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { post } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const loading = ref(false);
const faceCaptured = ref(false);
const faceImage = ref('');
const faceStatus = ref('');

const form = reactive({ realName: '', idCard: '' });
const canSubmit = computed(() => form.realName && form.idCard.length === 18 && faceCaptured.value);

async function startFaceRecognition() {
  try {
    uni.showLoading({ title: '启动人脸识别...' });

    const res = await new Promise((resolve, reject) => {
      wx.startFacialRecognitionVerify({
        name: form.realName,
        idCardNumber: form.idCard,
        success: resolve,
        fail: reject,
      });
    });

    uni.hideLoading();

    if (res.errCode === 0) {
      faceCaptured.value = true;
      faceStatus.value = 'ok';
      faceImage.value = res.verifyResult || '';
      uni.showToast({ title: '人脸识别通过', icon: 'success' });
    } else {
      faceStatus.value = 'fail';
      uni.showToast({ title: res.errMsg || '人脸识别失败，请重试', icon: 'none' });
    }
  } catch (err) {
    uni.hideLoading();
    faceStatus.value = 'fail';
    uni.showToast({ title: '人脸识别失败，请重试', icon: 'none' });
    console.error('Face recognition error:', err);
  }
}

async function submitAuth() {
  loading.value = true;
  try {
    const res = await post('/wx/auth/realname', {
      realnameData: JSON.stringify({
        realName: form.realName,
        idCard: form.idCard,
        faceImage: faceImage.value,
      }),
    });
    if (res.status === 'success') {
      uni.showToast({ title: '实名认证成功', icon: 'success' });
      userStore.fetchUserInfo();
      setTimeout(() => uni.navigateBack(), 1500);
    }
  } catch (e) {
    uni.showToast({ title: '认证失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}
</script>

<style lang="scss" scoped>
.page-realname { min-height: 100vh; background: #f5f5f5; padding: 30rpx; }

.header-info {
  background: linear-gradient(135deg, #1677FF, #52C41A);
  border-radius: 16rpx; padding: 40rpx; text-align: center; margin-bottom: 30rpx;
  .info-title { color: #fff; font-size: 34rpx; font-weight: 600; display: block; margin: 16rpx 0; }
  .info-desc { color: rgba(255,255,255,0.8); font-size: 24rpx; display: block; }
}

.form-card {
  background: #fff; border-radius: 16rpx; padding: 10rpx 30rpx; margin-bottom: 30rpx;
  .form-item { padding: 24rpx 0; border-bottom: 1rpx solid #f0f0f0; }
  .form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
  .form-input { font-size: 28rpx; padding: 10rpx 0; }
}

.face-section {
  background: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 30rpx;
  .section-title { font-size: 30rpx; font-weight: 600; margin-bottom: 20rpx; display: block; }
  .face-camera {
    width: 100%; height: 500rpx; border-radius: 12rpx;
    background: #f5f5f5; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }
  .face-placeholder { text-align: center; }
  .face-icon { font-size: 80rpx; display: block; margin-bottom: 12rpx; }
  .face-hint { font-size: 28rpx; color: #333; display: block; }
  .face-desc { font-size: 22rpx; color: #999; margin-top: 8rpx; display: block; }
  .face-image { width: 100%; height: 100%; }
  .face-status { margin-top: 16rpx; text-align: center; }
  .status-ok { color: #52C41A; font-size: 28rpx; }
  .status-fail { color: #F5222D; font-size: 28rpx; }
}

.btn-submit {
  width: 100%; height: 88rpx; line-height: 88rpx;
  background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none;
  margin-bottom: 20rpx;
  &[disabled] { opacity: 0.5; }
}

.privacy-note { display: block; text-align: center; font-size: 22rpx; color: #ccc; }
</style>
