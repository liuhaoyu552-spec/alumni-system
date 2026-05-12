<template>
  <view class="page-help">
    <view class="filters">
      <picker mode="selector" :range="typeOptions" @change="onTypeChange">
        <view class="filter-tag" :class="{ active: helpType }">{{ helpType || '全部类型' }}</view>
      </picker>
    </view>
    <scroll-view scroll-y class="help-list" @scrolltolower="loadMore">
      <view v-for="item in list" :key="item.id" class="help-card">
        <view class="help-header">
          <text class="help-category">{{ item.helpType }}</text>
          <text class="help-status" :class="'status-' + item.status">{{ statusMap[item.status] || '' }}</text>
        </view>
        <text class="help-title">{{ item.title }}</text>
        <text class="help-content" v-if="item.content">{{ item.content }}</text>
        <view class="help-footer">
          <text>{{ item.viewCount || 0 }}次浏览</text>
          <text>{{ item.contactPhone || '' }}</text>
        </view>
      </view>
      <view v-if="list.length === 0 && !loading" class="empty">暂无互助信息</view>
      <view v-if="loading" class="loading">加载中...</view>
    </scroll-view>
    <view class="float-btn" @click="showPublish = true">+</view>
    <!-- 发布互助弹窗 -->
    <view class="modal-mask" v-if="showPublish" @click="showPublish = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">发布互助</text>
        <picker mode="selector" :range="typeOptions" @change="e => form.helpType = typeOptions[e.detail.value]">
          <view class="modal-input">{{ form.helpType || '选择互助类型' }}</view>
        </picker>
        <input class="modal-input" v-model="form.title" placeholder="标题" />
        <textarea class="modal-textarea" v-model="form.content" placeholder="详细描述您的需求或能提供的帮助" />
        <input class="modal-input" v-model="form.contactPhone" placeholder="联系电话（可选）" />
        <button class="btn-submit" @click="publishHelp" :loading="submitting">发布</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const helpType = ref('');
const page = ref(1);
const list = ref([]);
const loading = ref(false);
const noMore = ref(false);
const showPublish = ref(false);
const submitting = ref(false);
const form = ref({ helpType: '', title: '', content: '', contactPhone: '' });
const typeOptions = ['求职招聘', '资源对接', '技术咨询', '生活服务', '校友求助', '其他'];
const statusMap = { 1: '进行中', 2: '已解决', 3: '已关闭' };

async function loadData() {
  if (loading.value || noMore.value) return;
  loading.value = true;
  try {
    const res = await get('/wx/social/helps', { page: page.value, size: 20, helpType: helpType.value });
    const records = res.records || [];
    list.value = page.value === 1 ? records : [...list.value, ...records];
    if (records.length >= 20) {
      page.value++;
    } else {
      noMore.value = true;
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function onTypeChange(e) { helpType.value = typeOptions[e.detail.value]; page.value = 1; list.value = []; noMore.value = false; loadData(); }
function loadMore() { loadData(); }

async function publishHelp() {
  if (!form.value.helpType) {
    return uni.showToast({ title: '请选择互助类型', icon: 'none' });
  }
  if (!form.value.title || !form.value.title.trim()) {
    return uni.showToast({ title: '请输入标题', icon: 'none' });
  }
  if (!form.value.content || !form.value.content.trim()) {
    return uni.showToast({ title: '请输入详细描述', icon: 'none' });
  }
  submitting.value = true;
  try {
    await post('/wx/social/helps', form.value);
    uni.showToast({ title: '发布成功', icon: 'success' });
    showPublish.value = false;
    form.value = { helpType: '', title: '', content: '', contactPhone: '' };
    page.value = 1; list.value = []; noMore.value = false; loadData();
  } catch (e) {
    uni.showToast({ title: '发布失败，请重试', icon: 'none' });
  }
  submitting.value = false;
}

onMounted(loadData);
</script>

<style lang="scss" scoped>
.page-help { min-height: 100vh; background: #f5f5f5; }
.filters { display: flex; padding: 16rpx 30rpx; background: #fff; gap: 16rpx; }
.filter-tag {
  padding: 8rpx 24rpx; border-radius: 24rpx; font-size: 24rpx; color: #666; background: #f0f0f0;
  &.active { color: #fff; background: #1677FF; }
}
.help-list { padding: 20rpx 30rpx; height: calc(100vh - 100rpx); }
.help-card {
  background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  .help-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
  .help-category { font-size: 22rpx; color: #1677FF; background: rgba(22,119,255,0.1); padding: 4rpx 12rpx; border-radius: 8rpx; }
  .help-status { font-size: 22rpx; padding: 4rpx 12rpx; border-radius: 8rpx; }
  .status-1 { color: #52C41A; background: rgba(82,196,26,0.1); }
  .status-2 { color: #999; background: rgba(0,0,0,0.05); }
  .status-3 { color: #FF4D4F; background: rgba(255,77,79,0.1); }
  .help-title { font-size: 30rpx; font-weight: 600; display: block; margin-bottom: 8rpx; }
  .help-content { font-size: 26rpx; color: #666; display: block; line-height: 1.5; }
  .help-footer { display: flex; justify-content: space-between; font-size: 22rpx; color: #999; margin-top: 16rpx; }
}
.float-btn {
  position: fixed; right: 40rpx; bottom: 120rpx; width: 100rpx; height: 100rpx;
  border-radius: 50rpx; background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; font-size: 48rpx; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(22,119,255,0.4);
}
.modal-mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;
  .modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; max-height: 80vh; overflow-y: auto; }
  .modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
  .modal-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 16rpx; font-size: 28rpx; display: flex; align-items: center; color: #333; }
  .modal-textarea { width: 100%; height: 160rpx; background: #f5f5f5; border-radius: 12rpx; padding: 20rpx; margin-bottom: 16rpx; font-size: 28rpx; box-sizing: border-box; }
  .btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #1677FF; color: #fff; border-radius: 40rpx; font-size: 30rpx; border: none; margin-top: 20rpx; }
}
.empty, .loading { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
