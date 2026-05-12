<template>
  <view class="page-list">
    <view class="section-title">我的帖子</view>
    <scroll-view scroll-y class="post-scroll" @scrolltolower="loadMore">
      <view v-for="item in list" :key="item.id" class="list-item">
        <view class="item-info">
          <text class="item-name">{{ item.content }}</text>
          <view class="item-meta">
            <view class="item-action"><u-icon name="heart" size="22" color="#999" /> {{ item.likeCount || 0 }}</view>
            <view class="item-action"><u-icon name="chat" size="22" color="#999" /> {{ item.commentCount || 0 }}</view>
            <text>{{ item.createTime }}</text>
          </view>
        </view>
      </view>
      <view v-if="!list.length" class="empty">暂无帖子</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);
const page = ref(1);
const noMore = ref(false);

async function fetchPosts() {
  try {
    const res = await get('/wx/social/posts/my', { page: page.value, size: 20 });
    if (res) {
      const records = res.records || [];
      list.value = page.value === 1 ? records : [...list.value, ...records];
      noMore.value = records.length < 20;
    }
  } catch (e) { /* ignore */ }
}

function loadMore() {
  if (noMore.value) return;
  page.value++;
  fetchPosts();
}

onMounted(fetchPosts);
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; display: flex; flex-direction: column; }
.post-scroll { flex: 1; height: calc(100vh - 80rpx); }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.list-item { background: #fff; margin: 0 30rpx 2rpx; padding: 24rpx; }
.item-name { font-size: 28rpx; line-height: 1.5; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item-meta { display: flex; gap: 24rpx; margin-top: 12rpx; font-size: 24rpx; color: #999; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
