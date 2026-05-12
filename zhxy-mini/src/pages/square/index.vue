<template>
  <view class="page-square">
    <scroll-view scroll-x class="category-nav">
      <view v-for="(cat, idx) in categories" :key="idx" class="category-item" :class="{ active: activeCategory === idx }" @click="switchCategory(idx)">
        <text>{{ cat.label }}</text>
      </view>
    </scroll-view>

    <view class="publish-btn" @click="showPublish = true"><text>+</text></view>

    <scroll-view scroll-y class="post-scroll" @scrolltolower="loadMore">
    <view v-for="(item, idx) in posts" :key="idx" class="post-card">
      <view class="post-header">
        <image :src="item.avatar || '/static/images/default-avatar.png'" class="post-avatar" mode="aspectFill"></image>
        <view class="post-user">
          <text class="post-name">{{ item.userName || '校友' }}</text>
          <text class="post-time">{{ item.createTime }}</text>
        </view>
      </view>
      <text class="post-content">{{ item.content }}</text>
      <view v-if="item.images" class="post-images">
        <image v-for="(img, i) in (parseImages(item.images))" :key="i" :src="img" class="post-img" mode="aspectFill"></image>
      </view>
      <view v-if="item.location" class="post-location"><u-icon name="map" size="24" color="#999" /> {{ item.location }}</view>
      <view class="post-actions">
        <view class="action-btn" @click="handleLike(item)">
          <u-icon name="heart" size="32" :color="item.liked ? '#FF4D4F' : '#999'" />
          <text>{{ item.likeCount || 0 }}</text>
        </view>
        <view class="action-btn" @click="handleComment(item)">
          <u-icon name="chat" size="32" color="#999" />
          <text>{{ item.commentCount || 0 }}</text>
        </view>
        <view class="action-btn" @click="handleShare(item)">
          <u-icon name="share" size="32" color="#999" />
          <text>分享</text>
        </view>
      </view>
    </view>

      <view v-if="!loading && !posts.length" class="empty-state">暂无内容，快来发布第一条动态吧~</view>
    </scroll-view>

    <!-- 发布弹窗 -->
    <view class="modal-mask" v-if="showPublish" @click="showPublish = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">发布动态</text>
        <textarea class="modal-textarea" v-model="publishContent" placeholder="分享你的想法..." />
        <button class="btn-submit" @click="doPublish" :loading="publishing">发布</button>
      </view>
    </view>

    <!-- 评论弹窗 -->
    <view class="modal-mask" v-if="showComment" @click="closeComment">
      <view class="modal-box" @click.stop>
        <text class="modal-title">评论</text>
        <scroll-view scroll-y class="comment-list">
          <view v-for="c in comments" :key="c.id" class="comment-item">
            <text class="comment-user">{{ c.userName || '校友' }}</text>
            <text class="comment-text">{{ c.content }}</text>
            <text class="comment-time">{{ c.createTime }}</text>
          </view>
          <view v-if="!comments.length" class="comment-empty">暂无评论，来抢沙发吧~</view>
        </scroll-view>
        <view class="comment-input-row">
          <input class="comment-input" v-model="commentContent" placeholder="写下你的评论..." confirm-type="done" @confirm="submitComment" />
          <button class="comment-submit" @click="submitComment">发送</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post, del } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const activeCategory = ref(0);
const categories = [
  { label: '全部', value: '' },
  { label: '最新', value: '' },
  { label: '校友动态', value: '校友动态' },
  { label: '母校新闻', value: '母校新闻' },
  { label: '行业交流', value: '行业交流' },
  { label: '求职招聘', value: '求职招聘' },
];
const posts = ref([]);
const loading = ref(false);
const noMore = ref(false);
const page = ref(1);
const showPublish = ref(false);
const publishContent = ref('');
const publishing = ref(false);

// 评论弹窗
const commentPost = ref(null);
const commentContent = ref('');
const comments = ref([]);
const showComment = ref(false);

onMounted(() => fetchPosts());

async function fetchPosts() {
  loading.value = true;
  try {
    const cat = categories[activeCategory.value];
    const params = { page: page.value, size: 20 };
    if (cat.value) params.category = cat.value;
    const res = await get('/wx/social/posts', params);
    if (res) {
      const records = res.records || [];
      posts.value = page.value === 1 ? records : [...posts.value, ...records];
      noMore.value = records.length < 20;
      // 检查当前用户的点赞状态
      if (userStore.token && records.length) {
        const likedChecks = records.map(async (item) => {
          try {
            const r = await get(`/wx/social/posts/${item.id}/liked`);
            item.liked = r.liked || false;
          } catch (e) { item.liked = false; }
        });
        await Promise.all(likedChecks);
      }
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function switchCategory(idx) {
  activeCategory.value = idx;
  page.value = 1;
  noMore.value = false;
  fetchPosts();
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchPosts();
}

function parseImages(images) {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch (e) { return []; }
}

async function doPublish() {
  if (!publishContent.value.trim()) return uni.showToast({ title: '请输入内容', icon: 'none' });
  publishing.value = true;
  try {
    await post('/wx/social/posts', {
      content: publishContent.value,
      postCategory: categories[activeCategory.value].value || '校友动态',
    });
    uni.showToast({ title: '发布成功', icon: 'success' });
    showPublish.value = false;
    publishContent.value = '';
    fetchPosts();
  } catch (e) { /* ignore */ }
  publishing.value = false;
}

async function handleLike(item) {
  if (!userStore.token) return uni.showToast({ title: '请先登录', icon: 'none' });
  try {
    if (item.liked) {
      await del(`/wx/social/posts/${item.id}/like`);
      item.liked = false;
      item.likeCount = Math.max(0, (item.likeCount || 1) - 1);
    } else {
      await post(`/wx/social/posts/${item.id}/like`);
      item.liked = true;
      item.likeCount = (item.likeCount || 0) + 1;
    }
  } catch (e) { /* ignore */ }
}

async function handleComment(item) {
  if (!userStore.token) return uni.showToast({ title: '请先登录', icon: 'none' });
  commentPost.value = item;
  showComment.value = true;
  try {
    comments.value = await get(`/wx/social/posts/${item.id}/comments`) || [];
  } catch (e) { comments.value = []; }
}

async function submitComment() {
  if (!commentContent.value.trim()) return;
  try {
    await post(`/wx/social/posts/${commentPost.value.id}/comments`, {
      content: commentContent.value,
    });
    uni.showToast({ title: '评论成功', icon: 'success' });
    const newComment = {
      id: Date.now(),
      content: commentContent.value,
      userId: userStore.userInfo?.id,
      userName: userStore.userInfo?.nickName || '我',
      createTime: new Date().toISOString(),
    };
    comments.value.push(newComment);
    commentContent.value = '';
    commentPost.value.commentCount = (commentPost.value.commentCount || 0) + 1;
  } catch (e) { /* ignore */ }
}

function handleShare(item) {
  // 使用微信小程序原生分享
  uni.showActionSheet({
    itemList: ['分享给朋友', '生成海报'],
    success(res) {
      if (res.tapIndex === 0) {
        // 小程序内通过 open-type="share" 触发，这里做降级
        uni.setClipboardData({ data: item.content || '分享校友广场动态' });
        uni.showToast({ title: '已复制内容，请分享给好友', icon: 'none' });
      }
    },
  });
}

function closeComment() { showComment.value = false; commentContent.value = ''; }
</script>

<style lang="scss" scoped>
.page-square { min-height: 100vh; background: #f5f5f5; }
.category-nav { white-space: nowrap; background: #fff; padding: 20rpx 30rpx; position: sticky; top: 0; z-index: 10; }
.category-item { display: inline-block; padding: 10rpx 24rpx; margin-right: 16rpx; border-radius: 30rpx; font-size: 26rpx; color: #666; background: #f5f5f5; }
.category-item.active { background: #1677FF; color: #fff; }
.publish-btn { position: fixed; right: 40rpx; bottom: 160rpx; width: 100rpx; height: 100rpx; border-radius: 50rpx; background: linear-gradient(135deg, #1677FF, #52C41A); color: #fff; font-size: 60rpx; display: flex; align-items: center; justify-content: center; box-shadow: 0 8rpx 24rpx rgba(22,119,255,0.4); z-index: 100; }
.post-card { background: #fff; margin: 20rpx 30rpx; border-radius: 16rpx; padding: 24rpx; }
.post-header { display: flex; align-items: center; margin-bottom: 16rpx; }
.post-avatar { width: 72rpx; height: 72rpx; border-radius: 36rpx; margin-right: 16rpx; }
.post-name { font-size: 28rpx; font-weight: 600; display: block; }
.post-time { font-size: 22rpx; color: #ccc; }
.post-content { font-size: 30rpx; line-height: 1.6; margin-bottom: 16rpx; }
.post-images { display: flex; flex-wrap: wrap; gap: 10rpx; margin-bottom: 16rpx; }
.post-img { width: 210rpx; height: 210rpx; border-radius: 8rpx; }
.post-location { font-size: 24rpx; color: #999; margin-bottom: 16rpx; }
.post-actions { display: flex; gap: 40rpx; border-top: 1rpx solid #F0F0F0; padding-top: 16rpx; }
.action-btn { display: flex; align-items: center; gap: 8rpx; font-size: 26rpx; color: #999; }
.post-scroll { height: calc(100vh - 100rpx); }
.comment-list { max-height: 400rpx; margin-bottom: 16rpx; }
.comment-item { padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.comment-user { font-size: 24rpx; color: #1677FF; font-weight: 500; margin-right: 12rpx; }
.comment-text { font-size: 26rpx; color: #333; }
.comment-time { font-size: 20rpx; color: #ccc; display: block; margin-top: 4rpx; }
.comment-empty { text-align: center; padding: 40rpx; color: #ccc; font-size: 26rpx; }
.comment-input-row { display: flex; align-items: center; gap: 12rpx; }
.comment-input { flex: 1; height: 68rpx; background: #f5f5f5; border-radius: 34rpx; padding: 0 24rpx; font-size: 26rpx; }
.comment-submit { height: 68rpx; line-height: 68rpx; padding: 0 24rpx; background: #1677FF; color: #fff; border-radius: 34rpx; font-size: 26rpx; border: none; }

.post-scroll { height: calc(100vh - 100rpx); }
.empty-state { text-align: center; color: #999; padding: 100rpx 0; font-size: 28rpx; }
.modal-mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;
  .modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; }
  .modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
  .modal-textarea { width: 100%; height: 200rpx; background: #f5f5f5; border-radius: 12rpx; padding: 20rpx; font-size: 28rpx; margin-bottom: 20rpx; box-sizing: border-box; }
  .btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #1677FF; color: #fff; border-radius: 40rpx; font-size: 30rpx; border: none; }
}
</style>
