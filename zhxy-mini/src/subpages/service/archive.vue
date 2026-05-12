<template>
  <view class="page-archive">
    <view class="section-title">学籍档案</view>
    <view v-if="archive" class="archive-card">
      <view class="archive-item"><text class="label">姓名</text><text class="val">{{ archive.realName || '-' }}</text></view>
      <view class="archive-item"><text class="label">学号</text><text class="val">{{ archive.studentNo || '-' }}</text></view>
      <view class="archive-item"><text class="label">性别</text><text class="val">{{ archive.gender === 1 ? '男' : archive.gender === 2 ? '女' : '-' }}</text></view>
      <view class="archive-item"><text class="label">学院</text><text class="val">{{ archive.college || '-' }}</text></view>
      <view class="archive-item"><text class="label">专业</text><text class="val">{{ archive.major || '-' }}</text></view>
      <view class="archive-item"><text class="label">班级</text><text class="val">{{ archive.className || '-' }}</text></view>
      <view class="archive-item"><text class="label">入学年份</text><text class="val">{{ archive.enrollmentYear || '-' }}</text></view>
      <view class="archive-item"><text class="label">毕业年份</text><text class="val">{{ archive.graduationYear || '-' }}</text></view>
    </view>
    <view v-else-if="!loading" class="empty">暂未绑定学籍档案，请先完成校友认证</view>
    <view v-if="loading" class="loading"><u-icon name="reload" size="40" color="#ccc" /> 加载中...</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const archive = ref(null);
const loading = ref(false);

onMounted(async () => {
  if (!userStore.token) return;
  loading.value = true;
  try {
    const data = await get('/wx/user/archive');
    archive.value = data;
  } catch (e) { /* ignore */ }
  loading.value = false;
});
</script>

<style lang="scss" scoped>
.page-archive { min-height: 100vh; background: #F5F7FA; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.archive-card { margin: 0 24rpx; background: #fff; border-radius: 16rpx; padding: 8rpx 24rpx; }
.archive-item { display: flex; align-items: center; padding: 22rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.archive-item:last-child { border-bottom: none; }
.label { font-size: 28rpx; color: #999; width: 160rpx; flex-shrink: 0; }
.val { font-size: 28rpx; color: #1A1A1A; flex: 1; }
.empty { text-align: center; padding: 120rpx 40rpx; color: #999; font-size: 28rpx; }
.loading { text-align: center; padding: 80rpx; color: #999; font-size: 26rpx; }
</style>
