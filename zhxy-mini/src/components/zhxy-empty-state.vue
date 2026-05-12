<template>
  <!-- 空状态组件 -->
  <view class="zhxy-empty">
    <u-icon :name="icon" size="120" color="#CCCCCC" />
    <text class="zhxy-empty-text">{{ description }}</text>
    <u-button v-if="buttonText" type="primary" size="small" :text="buttonText" @click="$emit('action')" />
  </view>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'empty-search' },
  description: { type: String, default: '暂无数据' },
  buttonText: { type: String, default: '' },
});
defineEmits(['action']);
</script>

<style lang="scss" scoped>
.zhxy-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;
}
.zhxy-empty-text {
  font-size: 26rpx;
  color: #CCCCCC;
  margin-top: 24rpx;
  margin-bottom: 24rpx;
}
</style>
