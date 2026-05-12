<template>
  <view class="page-points">
    <view class="points-header">
      <text class="points-value">{{ totalPoints }}</text>
      <text class="points-label">当前积分</text>
    </view>
    <view class="section-title">积分记录</view>
    <view v-for="r in records" :key="r.id" class="record-item">
      <view class="record-left">
        <text class="record-action">{{ r.actionName || r.ruleName }}</text>
        <text class="record-time">{{ r.createTime }}</text>
      </view>
      <text class="record-points" :class="r.points > 0 ? 'positive' : 'negative'">{{ r.points > 0 ? '+' : '' }}{{ r.points }}</text>
    </view>
    <view v-if="!records.length" class="empty">暂无积分记录</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const totalPoints = ref(0);
const records = ref([]);

onMounted(async () => {
  try {
    const pts = await get('/wx/points/my');
    if (pts) {
      totalPoints.value = pts.totalPoints || 0;
    }
    const res = await get('/wx/points/records', { page: 1, size: 50 });
    if (res) {
      records.value = res.records || [];
    }
  } catch (e) {
    console.error('Failed to load points:', e);
    uni.showToast({ title: '加载失败，请重试', icon: 'none' });
  }
});
</script>

<style lang="scss" scoped>
.page-points { min-height: 100vh; background: #f5f5f5; }
.points-header { background: linear-gradient(135deg, #FF8C00, #FFD700); padding: 60rpx; text-align: center; }
.points-value { font-size: 80rpx; font-weight: 700; color: #fff; display: block; }
.points-label { font-size: 28rpx; color: rgba(255,255,255,0.8); margin-top: 8rpx; display: block; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.record-item { display: flex; justify-content: space-between; align-items: center; background: #fff; margin: 0 30rpx 2rpx; padding: 24rpx; }
.record-action { font-size: 28rpx; display: block; }
.record-time { font-size: 24rpx; color: #999; }
.record-points { font-size: 32rpx; font-weight: 600; }
.record-points.positive { color: #52C41A; }
.record-points.negative { color: #FF4D4F; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
