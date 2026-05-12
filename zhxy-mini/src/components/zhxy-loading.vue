<template>
  <!-- 骨架屏加载组件 -->
  <view class="zhxy-loading">
    <view v-if="type === 'skeleton'" class="zhxy-skeleton">
      <view class="zhxy-skeleton-item" v-for="i in count" :key="i">
        <view class="zhxy-skeleton-avatar" v-if="avatar" />
        <view class="zhxy-skeleton-lines">
          <view class="zhxy-skeleton-line is-short" />
          <view class="zhxy-skeleton-line" />
        </view>
      </view>
    </view>
    <view v-else class="zhxy-spinner">
      <u-loading-icon :mode="mode" :size="size" />
      <text class="zhxy-spinner-text" v-if="text">{{ text }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  type: { type: String, default: 'spinner' }, // spinner | skeleton
  mode: { type: String, default: 'flower' },  // uview loading mode
  size: { type: [Number, String], default: 36 },
  text: { type: String, default: '加载中...' },
  count: { type: Number, default: 3 },
  avatar: { type: Boolean, default: false },
});
</script>

<style lang="scss" scoped>
.zhxy-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.zhxy-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.zhxy-spinner-text {
  font-size: 24rpx;
  color: #999999;
}

.zhxy-skeleton {
  width: 100%;
}

.zhxy-skeleton-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  margin: 0 24rpx 16rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  gap: 24rpx;
}

.zhxy-skeleton-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  flex-shrink: 0;
}

.zhxy-skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.zhxy-skeleton-line {
  height: 28rpx;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8rpx;
}

.zhxy-skeleton-line.is-short {
  width: 60%;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
