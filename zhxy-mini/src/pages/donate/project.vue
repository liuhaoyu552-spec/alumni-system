<template>
  <view class="page-project">
    <view class="project-hero" v-if="project">
      <image :src="project.posterUrl || '/static/images/default-banner.png'" class="hero-img" mode="aspectFill" />
    </view>
    <view class="project-body" v-if="project">
      <text class="p-title">{{ project.projectName }}</text>
      <view class="p-stats">
        <view class="stat-item"><text class="stat-num">¥{{ project.raisedAmount || 0 }}</text><text class="stat-label">已筹金额</text></view>
        <view class="stat-item"><text class="stat-num">{{ project.donateCount || 0 }}</text><text class="stat-label">捐赠人次</text></view>
      </view>
      <text class="p-desc" v-if="project.description">{{ project.description }}</text>
      <text class="p-detail" v-if="project.detail">{{ project.detail }}</text>

      <!-- 捐赠表单 -->
      <view class="donate-form">
        <text class="form-title">捐赠金额</text>
        <view class="amount-options">
          <view v-for="a in amounts" :key="a" class="amount-item" :class="{ active: amount === a }" @click="amount = a">{{ a }}元</view>
        </view>
        <input class="amount-input" v-model="customAmount" type="digit" placeholder="自定义金额" @focus="amount = 0" />
        <view class="form-row">
          <text>支付方式</text><picker :range="['微信支付']" disabled><text>微信支付</text></picker>
        </view>
        <view class="form-row">
          <text>匿名捐赠</text><switch :checked="anonymous" @change="anonymous = $event.detail.value" />
        </view>
        <textarea class="msg-input" v-model="message" placeholder="写下您的寄语（选填）" />
        <button class="btn-donate" @click="doDonate" :loading="submitting">确认捐赠 ¥{{ finalAmount }}</button>
      </view>
    </view>
    <view v-else class="loading">加载中...</view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { get, post } from '@/api/request';

const project = ref(null);
const amount = ref(100);
const customAmount = ref('');
const anonymous = ref(false);
const message = ref('');
const submitting = ref(false);
const amounts = [10, 50, 100, 200, 500, 1000, 5000];

const finalAmount = computed(() => {
  if (amount.value === 0 && customAmount.value) return customAmount.value;
  return amount.value;
});

async function loadProject() {
  try {
    const pages = getCurrentPages();
    const id = pages[pages.length - 1].options?.id || pages[pages.length - 1].$page?.options?.id;
    if (!id) return;
    const res = await get(`/donate/wx/project/${id}`);
    project.value = res.project;
  } catch (e) { /* ignore */ }
}

async function doDonate() {
  if (submitting.value) return;
  if (!finalAmount.value || parseFloat(finalAmount.value) <= 0) {
    return uni.showToast({ title: '请输入捐赠金额', icon: 'none' });
  }
  submitting.value = true;
  try {
    const pages = getCurrentPages();
    const id = pages[pages.length - 1].options?.id;
    await post('/donate/wx/donate', {
      projectId: id, amount: finalAmount.value, anonymous: anonymous.value, message: message.value
    });
    uni.showToast({ title: '捐赠成功，感谢您的爱心！', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 1500);
  } catch (e) { /* ignore */ }
  submitting.value = false;
}

onMounted(loadProject);
</script>

<style lang="scss" scoped>
.page-project { min-height: 100vh; background: #f5f5f5; }
.hero-img { width: 100%; height: 400rpx; }
.project-body { padding: 24rpx 30rpx; }
.p-title { font-size: 34rpx; font-weight: 700; display: block; }
.p-stats { display: flex; margin-top: 20rpx; gap: 40rpx; }
.stat-item { display: flex; flex-direction: column; }
.stat-num { font-size: 36rpx; color: #e74c3c; font-weight: 700; }
.stat-label { font-size: 22rpx; color: #999; }
.p-desc { font-size: 28rpx; color: #666; display: block; margin-top: 20rpx; line-height: 1.6; }
.p-detail { font-size: 26rpx; color: #333; display: block; margin-top: 20rpx; line-height: 1.8; }
.donate-form { background: #fff; border-radius: 16rpx; padding: 30rpx; margin-top: 30rpx; }
.form-title { font-size: 28rpx; font-weight: 600; display: block; margin-bottom: 16rpx; }
.amount-options { display: flex; flex-wrap: wrap; gap: 16rpx; margin-bottom: 16rpx; }
.amount-item {
  padding: 14rpx 28rpx; border: 2rpx solid #e0e0e0; border-radius: 8rpx; font-size: 26rpx; color: #333;
  &.active { border-color: #e74c3c; color: #e74c3c; background: rgba(231,76,60,0.05); }
}
.amount-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; font-size: 28rpx; margin-bottom: 16rpx; }
.form-row { display: flex; justify-content: space-between; align-items: center; padding: 16rpx 0; font-size: 28rpx; border-bottom: 1rpx solid #f0f0f0; }
.msg-input { width: 100%; height: 120rpx; background: #f5f5f5; border-radius: 12rpx; padding: 20rpx; font-size: 28rpx; margin-top: 16rpx; box-sizing: border-box; }
.btn-donate { width: 100%; height: 88rpx; line-height: 88rpx; background: linear-gradient(135deg, #e74c3c, #c0392b); color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none; margin-top: 24rpx; }
.loading { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
