<template>
  <!-- 板块卡片组件 - 统一的"标题+更多+内容"板块 -->
  <view class="zhxy-section">
    <view class="zhxy-section-header" v-if="title">
      <view class="zhxy-section-title-bar">
        <view class="zhxy-section-bar" v-if="showBar" />
        <text class="zhxy-section-title">{{ title }}</text>
      </view>
      <view class="zhxy-section-more" v-if="moreUrl" @click="goMore">
        <text class="zhxy-section-more-text">更多</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" />
      </view>
    </view>
    <slot />
  </view>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: '' },
  moreUrl: { type: String, default: '' },
  showBar: { type: Boolean, default: true },
});

const goMore = () => {
  if (props.moreUrl) {
    uni.navigateTo({ url: props.moreUrl });
  }
};
</script>

<style lang="scss" scoped>
.zhxy-section {
  margin: 24rpx;
}

.zhxy-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0 24rpx;
}

.zhxy-section-title-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.zhxy-section-bar {
  width: 6rpx;
  height: 28rpx;
  background: linear-gradient(180deg, #1677FF, #4096FF);
  border-radius: 3rpx;
}

.zhxy-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.zhxy-section-more {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.zhxy-section-more-text {
  font-size: 24rpx;
  color: #CCCCCC;
}
</style>
