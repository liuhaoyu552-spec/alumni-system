<template>
  <view class="page-feedback">
    <view class="form-section">
      <text class="section-title">意见反馈</text>
      <text class="section-desc">欢迎您提出宝贵意见，帮助我们不断改进</text>
      <textarea class="content-input" v-model="content" placeholder="请详细描述您的意见或建议..." />
      <view class="image-row">
        <view v-for="(img, idx) in images" :key="idx" class="img-item" @click="removeImage(idx)">
          <image :src="img" mode="aspectFill" /><text class="del-badge">×</text>
        </view>
        <view class="add-img" @click="chooseImage" v-if="images.length < 3">+</view>
      </view>
      <button class="btn-submit" @click="submit" :loading="submitting">提交反馈</button>
    </view>
    <!-- 历史反馈 -->
    <view class="history-section">
      <text class="section-label">我的反馈</text>
      <view v-for="fb in feedbacks" :key="fb.id" class="fb-item">
        <view class="fb-header">
          <text :class="'status-' + fb.status">{{ statusMap[fb.status] || '待处理' }}</text>
          <text>{{ fb.createTime }}</text>
        </view>
        <text class="fb-content">{{ fb.content }}</text>
        <view v-if="fb.replyContent" class="fb-reply">
          <text class="reply-label">管理员回复：</text>
          <text>{{ fb.replyContent }}</text>
        </view>
      </view>
      <view v-if="feedbacks.length === 0" class="empty">暂无反馈记录</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const content = ref('');
const images = ref([]);
const feedbacks = ref([]);
const submitting = ref(false);
const statusMap = { 0: '待处理', 1: '已回复', 2: '已关闭' };

async function loadFeedbacks() {
  try { feedbacks.value = await get('/wx/service/feedback/my') || []; } catch (e) { /* ignore */ }
}

function chooseImage() {
  uni.chooseImage({ count: 3 - images.value.length, success: (res) => images.value.push(...res.tempFilePaths) });
}

function removeImage(idx) { images.value.splice(idx, 1); }

async function submit() {
  if (!content.value.trim()) return uni.showToast({ title: '请输入反馈内容', icon: 'none' });
  submitting.value = true;
  try {
    await post('/wx/service/feedback', { content: content.value, images: JSON.stringify(images.value) });
    uni.showToast({ title: '感谢您的反馈！', icon: 'success' });
    content.value = ''; images.value = [];
    loadFeedbacks();
  } catch (e) { /* ignore */ }
  submitting.value = false;
}

onMounted(loadFeedbacks);
</script>

<style lang="scss" scoped>
.page-feedback { min-height: 100vh; background: #f5f5f5; }
.form-section { background: #fff; margin: 20rpx 30rpx; border-radius: 16rpx; padding: 30rpx; }
.section-title { font-size: 32rpx; font-weight: 700; display: block; }
.section-desc { font-size: 26rpx; color: #999; display: block; margin-top: 6rpx; }
.content-input { width: 100%; height: 200rpx; background: #f5f5f5; border-radius: 12rpx; padding: 20rpx; margin-top: 20rpx; font-size: 28rpx; box-sizing: border-box; }
.image-row { display: flex; gap: 16rpx; margin-top: 16rpx; flex-wrap: wrap; }
.img-item { width: 160rpx; height: 160rpx; border-radius: 10rpx; overflow: hidden; position: relative; }
.img-item image { width: 100%; height: 100%; }
.del-badge { position: absolute; top: 0; right: 0; background: rgba(0,0,0,0.6); color: #fff; width: 40rpx; height: 40rpx; display: flex; align-items: center; justify-content: center; border-radius: 0 10rpx 0 10rpx; font-size: 28rpx; }
.add-img { width: 160rpx; height: 160rpx; border: 2rpx dashed #ddd; border-radius: 10rpx; display: flex; align-items: center; justify-content: center; font-size: 48rpx; color: #ccc; }
.btn-submit { width: 100%; height: 88rpx; line-height: 88rpx; background: #1677FF; color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none; margin-top: 24rpx; }
.history-section { background: #fff; margin: 20rpx 30rpx; border-radius: 16rpx; padding: 24rpx; }
.section-label { font-size: 28rpx; font-weight: 600; display: block; margin-bottom: 16rpx; }
.fb-item { padding: 16rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.fb-header { display: flex; justify-content: space-between; font-size: 24rpx; margin-bottom: 8rpx; }
.status-0 { color: #FFA500; } .status-1 { color: #52C41A; } .status-2 { color: #999; }
.fb-content { font-size: 26rpx; color: #333; }
.fb-reply { background: #f5f7fa; padding: 16rpx; border-radius: 8rpx; margin-top: 10rpx; font-size: 26rpx; }
.reply-label { color: #1677FF; }
.empty { text-align: center; padding: 30rpx; color: #999; font-size: 26rpx; }
</style>
