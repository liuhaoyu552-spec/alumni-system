<template>
  <view class="page-detail">
    <image v-if="activity.cover || activity.posterUrl" :src="activity.cover || activity.posterUrl" class="detail-cover" mode="aspectFill" />
    <view class="detail-body">
      <text class="detail-title">{{ activity.title }}</text>
      <view class="detail-meta">
        <text class="meta-row"><text class="meta-label">开始时间：</text>{{ activity.startTime }}</text>
        <text v-if="activity.endTime" class="meta-row"><text class="meta-label">结束时间：</text>{{ activity.endTime }}</text>
        <text class="meta-row"><text class="meta-label">地点：</text>{{ activity.address || '待定' }}</text>
        <text class="meta-row"><text class="meta-label">类型：</text>{{ activity.activityType || '其他' }}</text>
        <text class="meta-row"><text class="meta-label">报名人数：</text>{{ signupCount }} / {{ activity.maxParticipants || '不限' }}</text>
      </view>
      <view v-if="activity.description" class="detail-section">
        <text class="section-title">活动介绍</text>
        <text class="section-content">{{ activity.description }}</text>
      </view>
      <button v-if="activity.status === 0 || activity.status === 1" class="btn-signup" @click="doSignup" :loading="signingUp">立即报名</button>
      <button v-else-if="activity.status === 2" class="btn-signup disabled" disabled>活动已结束</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const activity = ref({});
const signupCount = ref(0);
const signingUp = ref(false);

onMounted(() => {
  const query = getCurrentPages();
  const page = query[query.length - 1];
  const id = page.$page?.options?.id || page.options?.id;
  if (id) loadDetail(id);
});

async function loadDetail(id) {
  try {
    const res = await get(`/wx/social/activities/${id}`);
    if (res) {
      activity.value = res.activity || {};
      signupCount.value = res.signupCount || 0;
    }
  } catch (e) {
    console.error('Failed to load activity:', e);
    uni.showToast({ title: '加载失败，请重试', icon: 'none' });
  }
}

async function doSignup() {
  if (!userStore.token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }
  if (activity.value.maxParticipants && signupCount.value >= activity.value.maxParticipants) {
    return uni.showToast({ title: '名额已满', icon: 'none' });
  }
  signingUp.value = true;
  try {
    await post(`/wx/social/activities/${activity.value.id}/signup`, {});
    uni.showToast({ title: '报名成功', icon: 'success' });
    signupCount.value++;
  } catch (e) {
    uni.showToast({ title: '报名失败，请重试', icon: 'none' });
  }
  signingUp.value = false;
}
</script>

<style lang="scss" scoped>
.page-detail { min-height: 100vh; background: #f5f5f5; padding-bottom: 40rpx; }
.detail-cover { width: 100%; height: 400rpx; }
.detail-body { padding: 24rpx 30rpx; }
.detail-title { font-size: 36rpx; font-weight: 700; }
.detail-meta { background: #fff; border-radius: 12rpx; padding: 24rpx; margin-top: 20rpx; }
.meta-row { display: block; font-size: 28rpx; color: #333; margin-bottom: 12rpx; }
.meta-label { color: #999; }
.detail-section { background: #fff; border-radius: 12rpx; padding: 24rpx; margin-top: 20rpx; }
.section-title { font-size: 30rpx; font-weight: 600; display: block; margin-bottom: 12rpx; }
.section-content { font-size: 28rpx; color: #333; line-height: 1.7; }
.btn-signup { width: 100%; height: 88rpx; line-height: 88rpx; background: #1677FF; color: #fff; border-radius: 44rpx; font-size: 32rpx; border: none; margin-top: 30rpx; }
.btn-signup.disabled { background: #ccc; }
</style>
