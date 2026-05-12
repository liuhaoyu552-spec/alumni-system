<template>
  <view class="page-messages">
    <view class="section-title">消息中心</view>
    <scroll-view scroll-y class="msg-list" @scrolltolower="loadMore">
      <view v-for="msg in list" :key="msg.id" class="msg-item" :class="{ unread: !msg.isRead }">
        <view class="msg-icon">
          <u-icon v-if="msg.msgType === 'system'" name="info-circle" size="36" color="#1677FF" />
          <u-icon v-else-if="msg.msgType === 'interaction'" name="heart" size="36" color="#FF4D4F" />
          <u-icon v-else name="calendar" size="36" color="#52C41A" />
        </view>
        <view class="msg-body">
          <view class="msg-row">
            <text class="msg-title">{{ msg.title || '系统消息' }}</text>
            <text class="msg-time">{{ formatTime(msg.createTime) }}</text>
          </view>
          <text class="msg-content">{{ msg.content }}</text>
        </view>
      </view>
      <view v-if="!list.length && !loading" class="empty">
        <u-icon name="bell" size="80" color="#CCCCCC" />
        <text>暂无消息</text>
      </view>
      <view v-if="loading" class="loading">加载中...</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);
const loading = ref(false);
const page = ref(1);
const noMore = ref(false);

onMounted(() => fetchMessages());

async function fetchMessages() {
  loading.value = true;
  try {
    const res = await get('/wx/user/messages', { page: page.value, size: 20 });
    if (res) {
      const records = res.records || [];
      list.value = page.value === 1 ? records : [...list.value, ...records];
      noMore.value = records.length < 20;
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchMessages();
}

function formatTime(str) {
  if (!str) return '';
  return String(str).replace('T', ' ').substring(0, 16);
}
</script>

<style lang="scss" scoped>
.page-messages { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.msg-list { padding: 0 24rpx; height: calc(100vh - 80rpx); }
.msg-item {
  display: flex; background: #fff; border-radius: 12rpx; padding: 24rpx;
  margin-bottom: 12rpx;
  &.unread { background: #F0F7FF; }
}
.msg-icon { width: 72rpx; height: 72rpx; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-right: 16rpx; background: #F5F7FA; border-radius: 50%; }
.msg-body { flex: 1; min-width: 0; }
.msg-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8rpx; }
.msg-title { font-size: 28rpx; font-weight: 500; color: #333; }
.msg-time { font-size: 22rpx; color: #ccc; }
.msg-content { font-size: 26rpx; color: #666; line-height: 1.5; display: block; }
.empty { display: flex; flex-direction: column; align-items: center; padding-top: 200rpx; color: #999; font-size: 28rpx; gap: 16rpx; }
.loading { text-align: center; padding: 40rpx; color: #999; font-size: 26rpx; }
</style>
