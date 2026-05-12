<template>
  <view class="page-card">
    <!-- 欢迎回家横幅 -->
    <view class="welcome-home-banner" v-if="fromRegister">
      <text class="welcome-home-icon">🏠</text>
      <text class="welcome-home-text">欢迎回家</text>
      <text class="welcome-home-sub">亲爱的校友，欢迎回到商丘师范学院</text>
    </view>

    <!-- 校友卡展示 -->
    <view class="card-wrapper" v-if="cardData.hasCard">
      <view class="alumni-card">
        <!-- 顶部栏 -->
        <view class="card-top">
          <view class="top-left">
            <image src="/static/images/school-logo.png" class="top-logo" mode="aspectFit" />
            <view class="top-school">
              <text class="top-school-name">商丘师范学院</text>
              <text class="top-school-en">SHANGQIU NORMAL UNIVERSITY</text>
            </view>
          </view>
          <text class="top-label">校友卡</text>
        </view>

        <!-- 中部信息区 -->
        <view class="card-middle">
          <view class="middle-bg-pattern">
            <image src="/static/images/school-logo.png" class="watermark-img" mode="aspectFit" />
          </view>
          <view class="middle-info">
            <view class="info-name-row">
              <text class="info-name">{{ cardData.name || '未认证' }}</text>
              <text class="info-degree">{{ cardData.educationLevel || cardData.education || '本科' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">毕业时间：</text>
              <text class="info-value">{{ cardData.graduationYear ? cardData.graduationYear + '年' : '----年' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">所属院部：</text>
              <text class="info-value">{{ cardData.college || '----学院' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">所学专业：</text>
              <text class="info-value">{{ cardData.major || '----' }}</text>
            </view>
            <view class="info-card-no">No. {{ cardData.cardNo || '----------' }}</view>
          </view>
          <view class="middle-photo">
            <image v-if="cardData.photo" :src="resolveImage(cardData.photo)" class="photo-img" mode="aspectFill" />
            <image v-else :src="resolveImage(cardData.avatar)" class="photo-img" mode="aspectFill" />
          </view>
        </view>

        <!-- 底部栏 -->
        <view class="card-bottom">
          <text class="bottom-motto">应天归德 智圆行方</text>
          <view class="bottom-stamp">
            <text class="stamp-text">{{ formatTime(cardData.applyTime) || '----- --  --' }}</text>
          </view>
        </view>

        <!-- 状态水印 -->
        <view class="status-overlay" v-if="cardData.cardStatus === 0">
          <text class="status-text">审核中</text>
        </view>
      </view>
    </view>

    <!-- 未申请状态 -->
    <view v-else class="no-card">
      <view class="card-placeholder">
        <view class="placeholder-card-preview">
          <view class="preview-top" />
          <view class="preview-middle">
            <text class="preview-icon">🎓</text>
          </view>
          <view class="preview-bottom" />
        </view>
        <text class="placeholder-title">您还没有电子校友卡</text>
        <text class="placeholder-desc">申请校友卡，享受校友专属权益</text>
      </view>
      <button class="btn-apply" @click="applyCard" :loading="applying">立即申请</button>
    </view>

    <!-- 校友权益 -->
    <view class="rights-section">
      <text class="section-title">校友专属权益</text>
      <view class="rights-list">
        <view v-for="(right, idx) in rights" :key="idx" class="right-item">
          <view class="right-icon-box">
            <text>{{ right.emoji }}</text>
          </view>
          <view class="right-body">
            <text class="right-name">{{ right.name }}</text>
            <text class="right-desc">{{ right.desc }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 使用说明 -->
    <view class="guide-section">
      <text class="section-title">使用说明</text>
      <view class="guide-list">
        <view class="guide-item">
          <text class="guide-num">1</text>
          <text class="guide-text">完成身份认证后即可申请电子校友卡</text>
        </view>
        <view class="guide-item">
          <text class="guide-num">2</text>
          <text class="guide-text">校友卡审核通过后，在校园内出示电子卡即可享受权益</text>
        </view>
        <view class="guide-item">
          <text class="guide-num">3</text>
          <text class="guide-text">校友卡有效期为终身，无需续期</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { get, post, BASE_URL } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const cardData = ref({ hasCard: false });
const applying = ref(false);
const fromRegister = ref(false);

onLoad((options) => {
  fromRegister.value = options?.from === 'register';
});

const SERVER_BASE = BASE_URL.replace(/\/api\/?$/, '');

function resolveImage(url) {
  if (!url) return '/static/images/default-avatar.png';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return SERVER_BASE + url;
  return url;
}

function formatTime(val) {
  if (!val) return '';
  const s = String(val);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

const rightLabelMap = {
  '校园通行': { emoji: '🚗', desc: '出示校友卡可进入校园' },
  '图书馆阅览': { emoji: '📖', desc: '凭卡可进入图书馆阅览' },
  '食堂就餐': { emoji: '🍽️', desc: '可在校内食堂就餐' },
  '活动优先报名': { emoji: '🎉', desc: '优先报名参加校友活动' },
  '纪念品折扣': { emoji: '🎁', desc: '购买纪念品享校友专属优惠' },
};

const rights = computed(() => {
  const list = cardData.value.rights;
  if (list && list.length) {
    return list.map(r => {
      const meta = rightLabelMap[r] || { emoji: '⭐', desc: '校友专属权益' };
      return { emoji: meta.emoji, name: r, desc: meta.desc };
    });
  }
  return [
    { emoji: '🚗', name: '校园通行', desc: '出示校友卡可进入校园' },
    { emoji: '📖', name: '图书馆阅览', desc: '凭卡可进入图书馆阅览' },
    { emoji: '🍽️', name: '食堂就餐', desc: '可在校内食堂就餐' },
    { emoji: '🎉', name: '活动优先', desc: '优先报名参加校友活动' },
    { emoji: '🎁', name: '纪念品折扣', desc: '购买纪念品享校友专属优惠' },
  ];
});

async function loadCard() {
  try {
    const data = await get('/wx/alumni-card/my');
    cardData.value = data || { hasCard: false };
  } catch (e) {
    console.error(e);
  }
}

async function applyCard() {
  if (userStore.needRegister) {
    uni.showToast({ title: '请先注册账号', icon: 'none' });
    setTimeout(() => uni.navigateTo({ url: '/pages/auth/register' }), 800);
    return;
  }
  applying.value = true;
  try {
    await post('/wx/alumni-card/apply');
    uni.showToast({ title: '申请已提交，请等待审核', icon: 'success' });
    loadCard();
  } catch (e) {
    // 错误已在request中处理
  } finally {
    applying.value = false;
  }
}

onMounted(loadCard);
</script>

<style lang="scss" scoped>
.page-card { min-height: 100vh; background: #f5f5f5; padding: 24rpx; }

/* ========== 欢迎回家横幅 ========== */
.welcome-home-banner {
  background: linear-gradient(135deg, #1677FF, #4096FF);
  border-radius: 16rpx;
  padding: 32rpx 28rpx;
  margin-bottom: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 16rpx rgba(22, 119, 255, 0.25);
}

.welcome-home-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.welcome-home-text {
  font-size: 38rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 4rpx;
}

.welcome-home-sub {
  font-size: 24rpx;
  color: rgba(255,255,255,0.75);
  margin-top: 8rpx;
}

/* ========== 校友卡主体 ========== */
.card-wrapper { margin-bottom: 24rpx; }
.alumni-card {
  width: 702rpx; height: 440rpx; border-radius: 20rpx; overflow: hidden;
  position: relative;
  box-shadow: 0 8rpx 32rpx rgba(230, 74, 25, 0.25);
  display: flex; flex-direction: column;
}

/* ---- 顶部栏 ---- */
.card-top {
  height: 90rpx; padding: 0 28rpx;
  background: linear-gradient(135deg, #e64a19 0%, #ff6e40 60%, #ff8a65 100%);
  display: flex; align-items: center; justify-content: space-between;
}
.top-left { display: flex; align-items: center; gap: 12rpx; }
.top-logo { width: 48rpx; height: 48rpx; border-radius: 8rpx; }
.top-school { display: flex; flex-direction: column; }
.top-school-name { font-size: 26rpx; font-weight: 700; color: #fff; letter-spacing: 2rpx; }
.top-school-en { font-size: 14rpx; color: rgba(255,255,255,0.75); letter-spacing: 1rpx; }
.top-label { font-size: 30rpx; font-weight: 700; color: #fff; letter-spacing: 4rpx; }

/* ---- 中部信息区 ---- */
.card-middle {
  flex: 1; background: #fff3e0;
  display: flex; position: relative;
  padding: 20rpx 28rpx;
  overflow: hidden;
}
/* 淡水印 */
.middle-bg-pattern {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none;
  opacity: 0.06;
}
.watermark-img { width: 300rpx; height: 300rpx; }
/* 左侧信息 */
.middle-info { flex: 1; display: flex; flex-direction: column; justify-content: center; z-index: 1; }
.info-name-row { display: flex; align-items: baseline; gap: 12rpx; margin-bottom: 12rpx; }
.info-name { font-size: 36rpx; font-weight: 700; color: #bf360c; letter-spacing: 2rpx; }
.info-degree { font-size: 22rpx; color: #e64a19; }
.info-item { display: flex; align-items: center; margin-bottom: 6rpx; }
.info-label { font-size: 22rpx; color: #e64a19; }
.info-value { font-size: 22rpx; color: #bf360c; }
.info-card-no { font-size: 22rpx; color: #e64a19; margin-top: 10rpx; letter-spacing: 1rpx; }
/* 右侧照片 */
.middle-photo {
  z-index: 1; display: flex; align-items: center; justify-content: center;
  padding-left: 20rpx;
}
.photo-img {
  width: 130rpx; height: 170rpx; border-radius: 8rpx;
  border: 4rpx solid #fff;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.1);
}

/* ---- 底部栏 ---- */
.card-bottom {
  height: 80rpx; padding: 0 28rpx;
  background: linear-gradient(135deg, #e64a19 0%, #ff8a65 100%);
  display: flex; align-items: center; justify-content: space-between;
}
.bottom-motto { font-size: 24rpx; color: rgba(255,255,255,0.9); font-style: italic; letter-spacing: 4rpx; }
.bottom-stamp { background: rgba(255,255,255,0.2); border-radius: 8rpx; padding: 6rpx 16rpx; }
.stamp-text { font-size: 18rpx; color: rgba(255,255,255,0.9); }

/* ---- 审核状态覆盖 ---- */
.status-overlay {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-15deg);
  pointer-events: none; z-index: 9;
}
.status-text {
  font-size: 48rpx; font-weight: 700; color: rgba(230, 74, 25, 0.35);
  border: 6rpx solid rgba(230, 74, 25, 0.35); border-radius: 12rpx;
  padding: 12rpx 36rpx;
}

/* ========== 未申请占位 ========== */
.no-card { margin-bottom: 24rpx; }
.card-placeholder {
  background: #fff; border-radius: 20rpx; padding: 48rpx 30rpx 36rpx;
  margin-bottom: 24rpx;
  display: flex; flex-direction: column; align-items: center;
}
.placeholder-card-preview {
  width: 280rpx; height: 176rpx; border-radius: 12rpx; overflow: hidden;
  display: flex; flex-direction: column; margin-bottom: 28rpx;
  border: 2rpx dashed #e0e0e0;
}
.preview-top { height: 36rpx; background: linear-gradient(135deg, #e64a19, #ff8a65); }
.preview-middle {
  flex: 1; background: #fff3e0;
  display: flex; align-items: center; justify-content: center;
}
.preview-icon { font-size: 40rpx; opacity: 0.4; }
.preview-bottom { height: 32rpx; background: linear-gradient(135deg, #e64a19, #ff8a65); }
.placeholder-title { font-size: 30rpx; font-weight: 600; color: #333; display: block; }
.placeholder-desc { font-size: 26rpx; color: #999; margin-top: 8rpx; display: block; }

.btn-apply {
  width: 100%; height: 88rpx; line-height: 88rpx;
  background: linear-gradient(135deg, #e64a19, #ff8a65);
  color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none;
}

/* ========== 权益 & 说明 ========== */
.rights-section, .guide-section {
  background: #fff; border-radius: 16rpx; padding: 28rpx; margin-bottom: 20rpx;
  .section-title { font-size: 30rpx; font-weight: 600; color: #333; margin-bottom: 20rpx; display: block; }
}

.right-item { display: flex; align-items: flex-start; padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.right-item:last-child { border-bottom: none; }
.right-icon-box {
  width: 56rpx; height: 56rpx; border-radius: 14rpx;
  background: #fff3e0; display: flex; align-items: center; justify-content: center;
  margin-right: 18rpx; flex-shrink: 0; font-size: 28rpx;
}
.right-body { flex: 1; }
.right-name { font-size: 28rpx; font-weight: 500; color: #333; display: block; }
.right-desc { font-size: 24rpx; color: #999; display: block; margin-top: 4rpx; }

.guide-item { display: flex; align-items: center; padding: 16rpx 0; }
.guide-num {
  width: 40rpx; height: 40rpx; border-radius: 20rpx;
  background: linear-gradient(135deg, #e64a19, #ff8a65);
  color: #fff; font-size: 24rpx; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  margin-right: 18rpx; flex-shrink: 0;
}
.guide-text { font-size: 26rpx; color: #666; flex: 1; }
</style>
