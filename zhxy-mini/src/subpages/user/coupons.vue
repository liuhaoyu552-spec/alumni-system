<template>
  <view class="page-list">
    <view class="section-title">优惠券</view>
    <view v-for="item in list" :key="item.id" class="coupon-item">
      <view class="coupon-left">
        <text class="coupon-value">¥{{ item.amount || 0 }}</text>
        <text class="coupon-condition">满{{ item.minAmount || 0 }}可用</text>
      </view>
      <view class="coupon-right">
        <text class="coupon-name">{{ item.couponName }}</text>
        <text class="coupon-expire">有效期至 {{ item.expireTime }}</text>
      </view>
    </view>
    <view v-if="!list.length" class="empty">暂无优惠券</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try { list.value = await get('/wx/service/my-coupons') || []; } catch (e) { /* ignore */ }
});
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.coupon-item { display: flex; background: #fff; margin: 0 30rpx 16rpx; border-radius: 12rpx; overflow: hidden; }
.coupon-left { background: #FF4D4F; color: #fff; width: 180rpx; text-align: center; padding: 30rpx 0; }
.coupon-value { font-size: 40rpx; font-weight: 700; display: block; }
.coupon-condition { font-size: 22rpx; opacity: 0.8; }
.coupon-right { flex: 1; padding: 24rpx; }
.coupon-name { font-size: 28rpx; font-weight: 500; display: block; }
.coupon-expire { font-size: 24rpx; color: #999; margin-top: 8rpx; display: block; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
