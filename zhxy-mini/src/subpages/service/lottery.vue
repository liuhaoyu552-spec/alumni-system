<template>
  <view class="page-list">
    <view class="section-title">抽奖活动</view>
    <view v-if="activity.hasActivity" class="lottery-card">
      <text class="lottery-name">{{ activity.activity_name }}</text>
      <text class="lottery-time">{{ activity.start_time }} ~ {{ activity.end_time }}</text>
      <view class="prizes">
        <view v-for="p in activity.prizes" :key="p.id" class="prize-item">
          <text class="prize-name">{{ p.prize_name }}</text>
          <text class="prize-count">剩余 {{ p.remain_count }} 份</text>
        </view>
      </view>
      <button class="btn-draw" @click="doDraw" :loading="drawing">立即抽奖</button>
    </view>
    <view v-else class="empty">暂无抽奖活动</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const activity = ref({ hasActivity: false });
const drawing = ref(false);

onMounted(async () => {
  try {
    const res = await get('/wx/service/lottery/current');
    if (res) activity.value = res;
  } catch (e) { /* ignore */ }
});

async function doDraw() {
  drawing.value = true;
  try {
    const res = await post('/wx/service/lottery/draw', { activityId: activity.value.id });
    if (res.won) {
      uni.showModal({
        title: '恭喜中奖！',
        content: `获得 ${res.prize?.prize_name || '奖品'}，验证码：${res.verifyCode}`,
        showCancel: false,
      });
    } else {
      uni.showToast({ title: res.message || '未中奖', icon: 'none' });
    }
  } catch (e) { /* ignore */ }
  drawing.value = false;
}
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.lottery-card { background: #fff; margin: 0 30rpx; border-radius: 16rpx; padding: 30rpx; text-align: center; }
.lottery-name { font-size: 36rpx; font-weight: 700; display: block; }
.lottery-time { font-size: 24rpx; color: #999; display: block; margin-top: 8rpx; }
.prizes { margin-top: 24rpx; }
.prize-item { display: flex; justify-content: space-between; padding: 16rpx 0; border-bottom: 1rpx solid #f0f0f0; font-size: 28rpx; }
.prize-count { color: #999; font-size: 24rpx; }
.btn-draw { width: 100%; height: 88rpx; line-height: 88rpx; background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; border-radius: 44rpx; font-size: 32rpx; border: none; margin-top: 30rpx; }
.empty { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
