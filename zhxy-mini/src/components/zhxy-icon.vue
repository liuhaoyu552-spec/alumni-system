<template>
  <!--
    智慧校友系统 - 通用图标组件
    支持 uview-plus 内置图标 + 语义图标（带彩色背景圆形容器）
  -->
  <view v-if="iconConfig" class="zhxy-icon-wrap" :class="{ 'zhxy-icon-circle': bgColor }" :style="wrapStyle">
    <u-icon :name="iconConfig.name" :size="size" :color="color || iconConfig.color" />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import {
  serviceIcons, userMenuIcons, squareCategoryIcons,
  findIcons, donateIcons, activityStatusIcons, actionIcons,
} from '@/utils/icons.js';

const props = defineProps({
  // 图标类型: service / menu / square / find / donate / activity / action
  type: { type: String, default: 'action' },
  // 图标键名
  name: { type: String, required: true },
  // 图标大小 (rpx)
  size: { type: [Number, String], default: 40 },
  // 覆盖颜色
  color: { type: String, default: '' },
});

const iconMap = {
  service: serviceIcons,
  menu: userMenuIcons,
  square: squareCategoryIcons,
  find: findIcons,
  donate: donateIcons,
  activity: activityStatusIcons,
  action: actionIcons,
};

const iconConfig = computed(() => {
  const map = iconMap[props.type] || actionIcons;
  const icon = map[props.name];
  if (!icon) return null;
  if (typeof icon === 'string') return { name: icon };
  return icon;
});

const bgColor = computed(() => iconConfig.value?.bg || '');

const wrapStyle = computed(() => {
  if (!bgColor.value) return {};
  const s = parseFloat(props.size) || 40;
  const pad = s * 0.35;
  return {
    backgroundColor: bgColor.value,
    width: `${s + pad * 2}rpx`,
    height: `${s + pad * 2}rpx`,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
});
</script>

<style lang="scss" scoped>
.zhxy-icon-wrap {
  display: inline-flex;
  align-items: center;
}

.zhxy-icon-circle {
  flex-shrink: 0;
}
</style>
