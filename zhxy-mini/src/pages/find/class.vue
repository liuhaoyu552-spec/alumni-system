<template>
  <view class="page-find-class">
    <view class="search-bar">
      <input class="search-input" v-model="keyword" placeholder="搜索班级名称" @confirm="doSearch" />
      <text class="search-btn" @click="doSearch">搜索</text>
    </view>
    <view class="filters">
      <picker mode="selector" :range="yearOptions" @change="onYearChange">
        <view class="filter-tag" :class="{ active: year }">{{ year || '入学年' }}</view>
      </picker>
      <picker mode="selector" :range="collegeOptions" range-key="label" @change="onCollegeChange">
        <view class="filter-tag" :class="{ active: college }">{{ college || '学院' }}</view>
      </picker>
    </view>
    <scroll-view scroll-y class="class-list" @scrolltolower="loadMore">
      <view v-for="cls in list" :key="cls.id" class="class-card" @click="goDetail(cls.id)">
        <view class="class-body">
          <view class="class-header">
            <text class="class-name">{{ cls.className }}</text>
            <text class="class-score">凝聚力 {{ cls.cohesionScore || 0 }}</text>
          </view>
          <view class="class-meta">
            <text>{{ cls.college || '' }} · {{ cls.enrollmentYear || '' }}级</text>
            <text>{{ cls.memberCount || 0 }}人</text>
          </view>
        </view>
        <u-icon name="arrow-right" size="32" color="#CCCCCC" />
      </view>
      <view v-if="list.length === 0 && !loading" class="empty">暂无班级数据</view>
      <view v-if="loading" class="loading">加载中...</view>
    </scroll-view>
    <!-- 创建班级悬浮按钮 -->
    <view class="float-btn" @click="showCreate = true">+</view>
    <!-- 创建班级弹窗 -->
    <view class="modal-mask" v-if="showCreate" @click="showCreate = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">创建班级</text>
        <input class="modal-input" v-model="form.className" placeholder="班级名称（如：计算机科学2018级）" />
        <input class="modal-input" v-model="form.college" placeholder="学院" />
        <input class="modal-input" v-model="form.major" placeholder="专业" />
        <picker mode="selector" :range="yearOptions" @change="e => form.enrollmentYear = parseInt(yearOptions[e.detail.value])">
          <view class="modal-input">{{ form.enrollmentYear || '选择入学年份' }}</view>
        </picker>
        <button class="btn-submit" @click="createClass" :loading="submitting">提交创建</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const keyword = ref('');
const year = ref(null);
const college = ref('');
const page = ref(1);
const list = ref([]);
const loading = ref(false);
const noMore = ref(false);
const showCreate = ref(false);
const submitting = ref(false);
const form = ref({ className: '', college: '', major: '', enrollmentYear: '' });

const yearOptions = Array.from({ length: 50 }, (_, i) => `${new Date().getFullYear() - i}`);
const collegeOptions = ref([]);

async function loadCategories() {
  try {
    const res = await get('/wx/social/alumni/categories');
    collegeOptions.value = Object.keys(res.byCollege || {}).map(k => ({ label: k, value: k }));
  } catch (e) { /* ignore */ }
}

async function loadData() {
  if (loading.value || noMore.value) return;
  loading.value = true;
  try {
    const res = await get('/wx/social/classes', {
      page: page.value, size: 20, keyword: keyword.value,
      year: year.value, college: college.value,
    });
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

function doSearch() { page.value = 1; list.value = []; noMore.value = false; loadData(); }
function loadMore() { loadData(); }
function onYearChange(e) { year.value = parseInt(yearOptions[e.detail.value]); doSearch(); }
function onCollegeChange(e) { college.value = collegeOptions.value[e.detail.value]?.value || ''; doSearch(); }
async function goDetail(id) {
  try {
    const res = await get(`/wx/social/classes/${id}`);
    if (res) {
      const cls = res.class || {};
      const memberCount = res.members || 0;
      uni.showModal({
        title: cls.className || '班级详情',
        content: `学院：${cls.college || '-'}\n入学年份：${cls.enrollmentYear || '-'}级\n人数：${memberCount}人\n凝聚力：${cls.cohesionScore || 0}`,
        showCancel: false,
      });
    }
  } catch (e) { /* ignore */ }
}

async function createClass() {
  submitting.value = true;
  try {
    await post('/wx/social/classes', form.value);
    uni.showToast({ title: '创建成功', icon: 'success' });
    showCreate.value = false;
    doSearch();
  } catch (e) { /* ignore */ }
  submitting.value = false;
}

onMounted(() => { loadData(); loadCategories(); });
</script>

<style lang="scss" scoped>
.page-find-class { min-height: 100vh; background: #f5f5f5; }
.search-bar {
  display: flex; align-items: center; padding: 20rpx 30rpx; background: #fff;
  .search-input { flex: 1; height: 72rpx; background: #f5f5f5; border-radius: 36rpx; padding: 0 30rpx; font-size: 28rpx; }
  .search-btn { color: #1677FF; font-size: 28rpx; margin-left: 20rpx; }
}
.filters { display: flex; padding: 16rpx 30rpx; background: #fff; gap: 16rpx; }
.filter-tag {
  padding: 8rpx 24rpx; border-radius: 24rpx; font-size: 24rpx; color: #666; background: #f0f0f0;
  &.active { color: #fff; background: #1677FF; }
}
.class-list { padding: 20rpx 30rpx; height: calc(100vh - 200rpx); }
.class-card {
  display: flex; align-items: center; background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  .class-body { flex: 1; }
  .class-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
  .class-name { font-size: 30rpx; font-weight: 600; }
  .class-score { font-size: 22rpx; color: #FF6B00; background: rgba(255,107,0,0.1); padding: 4rpx 12rpx; border-radius: 8rpx; }
  .class-meta { display: flex; justify-content: space-between; font-size: 24rpx; color: #999; }
}
.float-btn {
  position: fixed; right: 40rpx; bottom: 120rpx; width: 100rpx; height: 100rpx;
  border-radius: 50rpx; background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; font-size: 48rpx; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(22,119,255,0.4);
}
.modal-mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;
  .modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; }
  .modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
  .modal-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 16rpx; font-size: 28rpx; display: flex; align-items: center; color: #333; }
  .btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #1677FF; color: #fff; border-radius: 40rpx; font-size: 30rpx; border: none; margin-top: 20rpx; }
}
.empty, .loading { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
