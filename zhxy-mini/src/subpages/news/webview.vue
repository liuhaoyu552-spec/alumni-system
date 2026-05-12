<template>
  <web-view :src="url" />
</template>

<script setup>
import { ref } from 'vue';

const url = ref('');

// 从 onLoad 风格的页面参数获取 URL（uni-app 中通过 getCurrentPages 获取）
const pages = getCurrentPages();
const rawUrl = pages[pages.length - 1]?.options?.url;
if (rawUrl) {
  url.value = decodeURIComponent(rawUrl);
}
</script>
