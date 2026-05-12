<template>
  <view class="page-news-detail">
    <template v-if="loading">
      <view class="loading-center">
        <u-loading-icon mode="circle" size="40" color="#C0392B" />
      </view>
    </template>

    <template v-else-if="article">
      <!-- 标题区 -->
      <view class="detail-header">
        <text class="detail-title">{{ article.title }}</text>
        <view class="detail-meta-bar">
          <view class="meta-item">
            <u-icon name="calendar" size="24" color="#C0392B" />
            <text class="meta-text">{{ formatDate(article.publishTime || article.createTime) }}</text>
          </view>
          <view class="meta-item">
            <u-icon name="eye" size="24" color="#999" />
            <text class="meta-text">{{ article.viewCount || 0 }}阅读</text>
          </view>
        </view>
      </view>

      <!-- 封面图 -->
      <view class="cover-wrap" v-if="article.coverImg">
        <image :src="article.coverImg" mode="widthFix" class="cover-img" />
      </view>

      <!-- 摘要框 -->
      <view class="summary-box" v-if="article.summary">
        <view class="summary-bar" />
        <text class="summary-text">{{ article.summary }}</text>
      </view>

      <!-- 正文 -->
      <view class="content-body" v-if="article.content">
        <rich-text :nodes="formatRichText(article.content)" class="rich-content" />
      </view>

      <view class="content-body empty-content" v-else>
        <text class="empty-hint">暂未编辑正文内容</text>
      </view>

      <!-- 底部声明 -->
      <view class="footer-notice">
        <text class="notice-line">商丘师范学院校友会 · 官方发布</text>
        <text class="notice-line">新闻资讯仅供校友内部阅读</text>
      </view>
    </template>

    <view v-else class="loading-center">
      <text class="empty-text">文章不存在或已被删除</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const article = ref(null);
const loading = ref(true);
const contentType = ref('news'); // 'news' | 'notice'

onMounted(() => {
  const pages = getCurrentPages();
  const opts = pages[pages.length - 1]?.options || {};
  const id = opts.id;
  contentType.value = opts.type || 'news';
  if (id) fetchDetail(id);
  else loading.value = false;
});

async function fetchDetail(id) {
  loading.value = true;
  try {
    const apiPath = contentType.value === 'notice' ? `/cms/notices/${id}` : `/cms/news/${id}`;
    const data = await get(apiPath);
    article.value = data;
  } catch (e) {
    uni.showToast({ title: '加载失败，请重试', icon: 'none' });
  }
  loading.value = false;
}

function formatDate(str) {
  if (!str) return '';
  const s = String(str);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function formatRichText(content) {
  if (!content) return '';
  // 如果内容本身就是 HTML，直接返回
  if (/<[^>]+>/.test(content)) return content;
  // 否则将纯文本换行转为段落
  return content.split('\n').filter(Boolean).map(p => `<p style="margin-bottom:16rpx;line-height:1.8">${p}</p>`).join('');
}
</script>

<style lang="scss" scoped>
$primary: #C0392B;

.page-news-detail {
  min-height: 100vh;
  background: #F5F5F5;
}

/* ========== 标题区 ========== */
.detail-header {
  background: #fff;
  padding: 32rpx 28rpx 24rpx;
}

.detail-title {
  font-size: 38rpx;
  font-weight: 700;
  color: #1A1A1A;
  line-height: 1.5;
}

.detail-meta-bar {
  display: flex;
  align-items: center;
  gap: 32rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #F0F0F0;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #888;
}

/* ========== 封面图 ========== */
.cover-wrap {
  margin: 16rpx 24rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #F0F0F0;
}
.cover-img {
  width: 100%;
  display: block;
}

/* ========== 摘要框 ========== */
.summary-box {
  margin: 0 24rpx 16rpx;
  background: #FFF8F0;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  display: flex;
  gap: 14rpx;
}

.summary-bar {
  width: 6rpx;
  background: #E67E22;
  border-radius: 3rpx;
  flex-shrink: 0;
}

.summary-text {
  font-size: 26rpx;
  color: #8B6914;
  line-height: 1.7;
}

/* ========== 正文 ========== */
.content-body {
  margin: 0 24rpx 24rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx 28rpx;
}

.empty-content {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-hint {
  font-size: 26rpx;
  color: #CCC;
}

.rich-content {
  font-size: 30rpx;
  color: #333;
  line-height: 1.9;
  word-break: break-all;
}

/* ========== 底部声明 ========== */
.footer-notice {
  padding: 32rpx 24rpx 60rpx;
  text-align: center;
}

.notice-line {
  font-size: 22rpx;
  color: #CCC;
  display: block;
  line-height: 1.8;
}

/* ========== 状态 ========== */
.loading-center {
  display: flex;
  justify-content: center;
  padding: 300rpx 0;
}
.empty-text { font-size: 28rpx; color: #CCC; }
</style>
