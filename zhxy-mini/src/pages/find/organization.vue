<template>
  <view class="page-find-org">
    <!-- 顶部 Banner -->
    <view class="org-banner">
      <view class="banner-building">
        <view class="bld bld-1" />
        <view class="bld bld-2" />
        <view class="bld bld-3" />
        <view class="bld bld-4" />
        <view class="bld-roof bld-roof-1" />
        <view class="bld-roof bld-roof-2" />
        <view class="bld-roof bld-roof-3" />
      </view>
      <text class="banner-slogan">传承 凝聚 温暖</text>
      <text class="banner-sub">商丘师范学院校友组织</text>
    </view>

    <!-- 搜索栏 + 创建按钮 -->
    <view class="search-row">
      <view class="search-box">
        <u-icon name="search" size="36" color="#B0B0B0" />
        <input
          class="search-input"
          v-model="keyword"
          placeholder="输入关键字搜索"
          placeholder-style="color:#C0C0C0;font-size:28rpx"
          @confirm="doSearch"
        />
      </view>
      <view class="btn-create" @click="goCreate">
        <u-icon name="plus" size="32" color="#fff" />
        <text>创建组织</text>
      </view>
    </view>

    <!-- 分类标签栏 -->
    <scroll-view scroll-x class="category-tabs" :show-scrollbar="false">
      <view
        v-for="tab in categoryTabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="activeTab === tab.key" class="tab-indicator" />
      </view>
    </scroll-view>

    <!-- 地区分会：中国地图 -->
    <view v-if="activeTab === 'region'" class="map-section">
      <view class="china-map">
        <view
          v-for="prov in provinces"
          :key="prov.name"
          class="province-dot"
          :class="{ active: prov.active, selected: selectedProvince === prov.name }"
          :style="{ left: prov.x + 'rpx', top: prov.y + 'rpx' }"
          @click="selectProvince(prov.name)"
        >
          <text class="prov-name">{{ prov.shortName || prov.name }}</text>
        </view>
      </view>
      <text class="map-hint">点击省份筛选该地区校友组织</text>
    </view>

    <!-- 组织列表 -->
    <scroll-view
      scroll-y
      class="org-list"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      @refresherrefresh="onRefresh"
      :refresher-triggered="refreshing"
    >
      <view v-for="org in list" :key="org.id" class="org-card" @click="goDetail(org.id)">
        <view class="org-card-top">
          <image
            :src="org.logo || '/static/images/default-org.png'"
            class="org-logo"
            mode="aspectFill"
          />
          <view class="org-card-info">
            <text class="org-name">{{ org.orgName }}</text>
            <view class="org-stats">
              <text class="org-members">成员 {{ org.memberCount || 0 }}人</text>
              <view class="org-stars">
                <text
                  v-for="s in 5"
                  :key="s"
                  class="star"
                  :class="{ filled: s <= calcStars(org.memberCount), half: s === Math.ceil(calcStars(org.memberCount)) && calcStars(org.memberCount) % 1 > 0 }"
                >★</text>
              </view>
            </view>
          </view>
          <view class="org-card-badge" v-if="org.orgType">
            <text>{{ org.orgType }}</text>
          </view>
        </view>
        <view class="org-card-bottom">
          <view class="org-contact-item" v-if="org.contactName">
            <u-icon name="account" size="28" color="#999" />
            <text class="contact-text">联系人：{{ org.contactName }}</text>
          </view>
          <view class="org-contact-item" v-if="org.contactPhone">
            <u-icon name="phone" size="28" color="#999" />
            <text class="contact-text">联系方式：{{ org.contactPhone }}</text>
          </view>
          <view class="org-detail-btn" @click.stop="goDetail(org.id)">
            <u-icon name="info-circle" size="28" color="#1677FF" />
            <text>详情</text>
          </view>
        </view>
      </view>

      <view v-if="list.length === 0 && !loading" class="empty-state">
        <u-icon name="coupon" size="80" color="#DDD" />
        <text class="empty-text">暂无组织数据</text>
        <text class="empty-hint" v-if="selectedProvince">未找到「{{ selectedProvince }}」的组织</text>
      </view>

      <view v-if="loading" class="loading-more">
        <text>加载中...</text>
      </view>

      <view v-if="!loading && list.length > 0 && !noMore" class="view-more" @click="loadMore">
        <text>查看更多组织</text>
        <u-icon name="arrow-down" size="28" color="#1677FF" />
      </view>
    </scroll-view>

    <!-- 组织详情弹窗 -->
    <view v-if="detailVisible" class="detail-overlay" @click="detailVisible = false">
      <view class="detail-modal" @click.stop>
        <image
          :src="detailOrg.logo || '/static/images/default-org.png'"
          class="detail-logo"
          mode="aspectFill"
        />
        <text class="detail-name">{{ detailOrg.orgName }}</text>
        <text class="detail-type" v-if="detailOrg.orgType">{{ detailOrg.orgType }}</text>
        <view class="detail-stats">
          <text class="detail-members">成员 {{ detailOrg.memberCount || 0 }}人</text>
          <view class="org-stars">
            <text
              v-for="s in 5"
              :key="s"
              class="star"
              :class="{ filled: s <= calcStars(detailOrg.memberCount) }"
            >★</text>
          </view>
        </view>
        <text class="detail-desc" v-if="detailOrg.description">{{ detailOrg.description }}</text>
        <view class="detail-contacts">
          <view class="detail-contact-item" v-if="detailOrg.contactName">
            <text class="contact-label">联系人</text>
            <text class="contact-val">{{ detailOrg.contactName }}</text>
          </view>
          <view class="detail-contact-item" v-if="detailOrg.contactPhone">
            <text class="contact-label">电话</text>
            <text class="contact-val">{{ detailOrg.contactPhone }}</text>
          </view>
          <view class="detail-contact-item" v-if="detailOrg.region">
            <text class="contact-label">地区</text>
            <text class="contact-val">{{ detailOrg.region }}</text>
          </view>
        </view>
        <text class="detail-close" @click="detailVisible = false">关闭</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get } from '@/api/request';

// 分类标签
const categoryTabs = [
  { key: 'region', label: '地区分会' },
  { key: 'college', label: '学院分会' },
  { key: 'industry', label: '行业分会' },
  { key: 'interest', label: '兴趣社群' },
  { key: 'other', label: '其他' },
];

// 省份数据（简化地图定位）
const provinces = reactive([
  { name: '黑龙江', shortName: '黑龙江', x: 476, y: 36, active: false },
  { name: '吉林', shortName: '吉林', x: 470, y: 82, active: false },
  { name: '辽宁', shortName: '辽宁', x: 444, y: 108, active: false },
  { name: '内蒙古', shortName: '内蒙古', x: 310, y: 36, active: false },
  { name: '北京', shortName: '北京', x: 400, y: 100, active: false },
  { name: '天津', shortName: '天津', x: 412, y: 118, active: false },
  { name: '河北', shortName: '河北', x: 380, y: 130, active: false },
  { name: '山西', shortName: '山西', x: 340, y: 150, active: false },
  { name: '山东', shortName: '山东', x: 410, y: 170, active: false },
  { name: '河南', shortName: '河南', x: 350, y: 200, active: true },
  { name: '江苏', shortName: '江苏', x: 420, y: 210, active: false },
  { name: '安徽', shortName: '安徽', x: 390, y: 230, active: false },
  { name: '上海', shortName: '上海', x: 435, y: 235, active: false },
  { name: '浙江', shortName: '浙江', x: 415, y: 265, active: false },
  { name: '湖北', shortName: '湖北', x: 340, y: 260, active: false },
  { name: '湖南', shortName: '湖南', x: 310, y: 300, active: false },
  { name: '江西', shortName: '江西', x: 375, y: 290, active: false },
  { name: '福建', shortName: '福建', x: 395, y: 310, active: false },
  { name: '广东', shortName: '广东', x: 330, y: 350, active: true },
  { name: '广西', shortName: '广西', x: 260, y: 360, active: false },
  { name: '海南', shortName: '海南', x: 290, y: 410, active: false },
  { name: '陕西', shortName: '陕西', x: 290, y: 170, active: false },
  { name: '甘肃', shortName: '甘肃', x: 220, y: 130, active: false },
  { name: '宁夏', shortName: '宁夏', x: 260, y: 140, active: false },
  { name: '青海', shortName: '青海', x: 160, y: 170, active: false },
  { name: '新疆', shortName: '新疆', x: 40, y: 100, active: false },
  { name: '西藏', shortName: '西藏', x: 60, y: 260, active: false },
  { name: '四川', shortName: '四川', x: 180, y: 250, active: false },
  { name: '重庆', shortName: '重庆', x: 220, y: 275, active: false },
  { name: '贵州', shortName: '贵州', x: 210, y: 310, active: false },
  { name: '云南', shortName: '云南', x: 130, y: 330, active: false },
  { name: '台湾', shortName: '台湾', x: 440, y: 340, active: false },
]);

const keyword = ref('');
const activeTab = ref('region');
const selectedProvince = ref('');
const page = ref(1);
const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const noMore = ref(false);
const regionData = ref([]);

// 详情弹窗
const detailVisible = ref(false);
const detailOrg = ref({});

function calcStars(count) {
  if (!count) return 1;
  if (count < 100) return 1;
  if (count < 500) return 2;
  if (count < 2000) return 3;
  if (count < 10000) return 4;
  return 5;
}

function switchTab(key) {
  if (activeTab.value === key) return;
  activeTab.value = key;
  selectedProvince.value = '';
  doSearch();
}

function selectProvince(name) {
  if (selectedProvince.value === name) {
    selectedProvince.value = '';
  } else {
    selectedProvince.value = name;
  }
  doSearch();
}

async function doSearch() {
  page.value = 1;
  list.value = [];
  noMore.value = false;
  await loadMore();
}

async function loadMore() {
  if (loading.value || noMore.value) return;
  loading.value = true;
  try {
    const params = {
      page: page.value,
      size: 20,
      keyword: keyword.value.trim() || undefined,
    };
    // 分类标签映射到 type 参数
    const typeMap = { region: '地方分会', college: '院系分会', industry: '行业分会', interest: '兴趣社团', other: '其他' };
    if (activeTab.value !== 'region' || !selectedProvince.value) {
      params.type = typeMap[activeTab.value];
    }
    // 省份筛选
    if (selectedProvince.value) {
      params.region = selectedProvince.value;
    }
    const res = await get('/wx/social/orgs', params);
    const records = res.records || [];
    list.value = [...list.value, ...records];
    if (records.length >= 20) {
      page.value++;
    } else {
      noMore.value = true;
    }
  } catch (e) {
    console.error('加载组织列表失败:', e);
  }
  loading.value = false;
}

async function onRefresh() {
  refreshing.value = true;
  await doSearch();
  refreshing.value = false;
}

async function loadRegionStatus() {
  try {
    const res = await get('/wx/social/org-regions');
    regionData.value = (res || []).map(r => typeof r === 'string' ? r : r.region);
    // 高亮有数据的省份
    const regionSet = new Set(regionData.value);
    provinces.forEach(p => {
      p.active = regionSet.has(p.name);
    });
  } catch (e) { /* ignore */ }
}

function goDetail(id) {
  uni.navigateTo({ url: `/pages/find/org-detail?id=${id}` });
}

function goCreate() {
  uni.showToast({ title: '创建组织功能开发中', icon: 'none' });
}

onMounted(() => {
  loadRegionStatus();
  doSearch();
});
</script>

<style lang="scss" scoped>
.page-find-org {
  min-height: 100vh;
  background: #f5f5f5;
}

// ========== Banner ==========
.org-banner {
  height: 260rpx;
  background: linear-gradient(180deg, #1B3A5C 0%, #1E4D7B 50%, #225E8A 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.banner-building {
  position: absolute;
  inset: 0;
  opacity: 0.12;
  .bld {
    position: absolute;
    bottom: 0;
    background: #fff;
    border-radius: 4rpx 4rpx 0 0;
  }
  .bld-1 { left: 40rpx; width: 80rpx; height: 120rpx; }
  .bld-2 { left: 150rpx; width: 100rpx; height: 180rpx; }
  .bld-3 { left: 280rpx; width: 140rpx; height: 160rpx; }
  .bld-4 { left: 460rpx; width: 90rpx; height: 140rpx; }
  .bld-roof {
    position: absolute;
    width: 0;
    height: 0;
    border-left: 50rpx solid transparent;
    border-right: 50rpx solid transparent;
    border-bottom: 40rpx solid #fff;
  }
  .bld-roof-1 { left: 30rpx; bottom: 120rpx; border-left-width: 50rpx; border-right-width: 50rpx; }
  .bld-roof-2 { left: 140rpx; bottom: 180rpx; border-left-width: 60rpx; border-right-width: 60rpx; }
  .bld-roof-3 { left: 270rpx; bottom: 160rpx; border-left-width: 80rpx; border-right-width: 80rpx; }
}

.banner-slogan {
  font-size: 44rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 16rpx;
  z-index: 1;
}

.banner-sub {
  font-size: 24rpx;
  color: rgba(255,255,255,0.6);
  margin-top: 8rpx;
  z-index: 1;
}

// ========== 搜索栏 ==========
.search-row {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background: #f5f5f5;
  gap: 16rpx;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: #fff;
  height: 76rpx;
  border-radius: 38rpx;
  padding: 0 28rpx;
  box-shadow: 0 1rpx 6rpx rgba(0,0,0,0.04);
}

.search-input {
  flex: 1;
  margin-left: 14rpx;
  font-size: 28rpx;
  color: #333;
}

.btn-create {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6rpx;
  background: linear-gradient(135deg, #1677FF, #0E5FD9);
  color: #fff;
  font-size: 26rpx;
  font-weight: 500;
  padding: 16rpx 24rpx;
  border-radius: 38rpx;
  white-space: nowrap;
}

// ========== 分类标签 ==========
.category-tabs {
  background: #fff;
  white-space: nowrap;
  padding: 16rpx 0 0;
  margin-bottom: 14rpx;
}

.tab-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 0 28rpx 16rpx;
  position: relative;
}

.tab-text {
  font-size: 28rpx;
  color: #999;
}

.tab-item.active .tab-text {
  color: #1A1A1A;
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  width: 36rpx;
  height: 6rpx;
  background: #1677FF;
  border-radius: 3rpx;
}

// ========== 中国地图 ==========
.map-section {
  margin: 0 24rpx 16rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx 10rpx 12rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03);
}

.china-map {
  width: 100%;
  height: 480rpx;
  position: relative;
  background:
    radial-gradient(circle at 60% 30%, rgba(22,119,255,0.04) 0%, transparent 50%),
    radial-gradient(circle at 30% 50%, rgba(22,119,255,0.03) 0%, transparent 40%);
}

.province-dot {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 6rpx 10rpx;
  border-radius: 8rpx;

  .prov-name {
    font-size: 20rpx;
    color: #999;
    white-space: nowrap;
  }

  &.active .prov-name {
    color: #1677FF;
    font-weight: 500;
    background: rgba(22,119,255,0.08);
    padding: 4rpx 10rpx;
    border-radius: 6rpx;
  }

  &.selected .prov-name {
    color: #fff;
    background: #1677FF;
    padding: 4rpx 10rpx;
    border-radius: 6rpx;
    font-weight: 600;
  }
}

.map-hint {
  display: block;
  text-align: center;
  font-size: 22rpx;
  color: #BBB;
  margin-top: 4rpx;
}

// ========== 组织列表 ==========
.org-list {
  padding: 0 24rpx;
  height: calc(100vh - 620rpx);
}

.org-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03);
}

.org-card-top {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.org-logo {
  width: 72rpx;
  height: 72rpx;
  border-radius: 36rpx;
  margin-right: 18rpx;
  flex-shrink: 0;
  background: #F0F0F0;
}

.org-card-info {
  flex: 1;
  min-width: 0;
}

.org-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 6rpx;
}

.org-stats {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.org-members {
  font-size: 24rpx;
  color: #888;
}

.org-stars {
  display: flex;
  gap: 2rpx;
  .star {
    font-size: 24rpx;
    color: #E0E0E0;
    &.filled { color: #FFB400; }
    &.half { color: #FFD666; }
  }
}

.org-card-badge {
  flex-shrink: 0;
  margin-left: 12rpx;
  font-size: 20rpx;
  color: #1677FF;
  background: rgba(22,119,255,0.06);
  padding: 6rpx 14rpx;
  border-radius: 16rpx;
}

.org-card-bottom {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding-top: 16rpx;
  border-top: 1rpx solid #F5F5F5;
  gap: 20rpx;
}

.org-contact-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
  .contact-text {
    font-size: 24rpx;
    color: #888;
  }
}

.org-detail-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-left: auto;
  padding: 8rpx 18rpx;
  background: rgba(22,119,255,0.06);
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #1677FF;
}

// ========== 空态 & 加载 ==========
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  .empty-text { font-size: 28rpx; color: #BBB; margin-top: 20rpx; }
  .empty-hint { font-size: 24rpx; color: #CCC; margin-top: 8rpx; }
}

.loading-more {
  text-align: center;
  padding: 30rpx;
  font-size: 26rpx;
  color: #BBB;
}

.view-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  font-size: 26rpx;
  color: #1677FF;
  gap: 6rpx;
}

// ========== 详情弹窗 ==========
.detail-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.detail-modal {
  width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx 32rpx;
  text-align: center;
  max-height: 80vh;
  overflow-y: auto;
}

.detail-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: #F0F0F0;
  margin-bottom: 16rpx;
}

.detail-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
}

.detail-type {
  font-size: 22rpx;
  color: #1677FF;
  background: rgba(22,119,255,0.06);
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
  display: inline-block;
  margin-top: 8rpx;
}

.detail-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  margin: 16rpx 0;
  .detail-members { font-size: 26rpx; color: #888; }
}

.detail-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 24rpx;
  display: block;
}

.detail-contacts {
  text-align: left;
  margin-bottom: 24rpx;
}

.detail-contact-item {
  display: flex;
  justify-content: space-between;
  padding: 14rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
  .contact-label { font-size: 26rpx; color: #999; }
  .contact-val { font-size: 26rpx; color: #333; }
}

.detail-close {
  font-size: 26rpx;
  color: #BBB;
  display: block;
}
</style>
