<template>
  <view class="page-booking">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: (statusBarHeight + 6) + 'px' }">
      <view class="nav-back" @click="goBack">
        <u-icon name="arrow-left" size="40" color="#fff" />
      </view>
      <text class="nav-title">返校预约</text>
      <view class="nav-placeholder" />
    </view>

    <!-- 日历选择区 -->
    <view class="date-section">
      <text class="section-title">请选择返校日期</text>

      <!-- 月份切换 -->
      <view class="month-header">
        <view class="month-arrow" @click="prevMonth"><u-icon name="arrow-left" size="36" color="#333" /></view>
        <text class="month-label">{{ currentYear }}年{{ currentMonth }}月</text>
        <view class="month-arrow" @click="nextMonth"><u-icon name="arrow-right" size="36" color="#333" /></view>
      </view>

      <!-- 星期头 -->
      <view class="weekday-row">
        <text v-for="w in weekHeaders" :key="w" class="weekday-cell">{{ w }}</text>
      </view>

      <!-- 日期网格 -->
      <view class="calendar-grid">
        <view
          v-for="(cell, idx) in calendarCells"
          :key="idx"
          class="day-cell"
          :class="{
            'day-other-month': !cell.inMonth,
            'day-today': cell.isToday,
            'day-selected': selectedDate === cell.date,
            'day-disabled': !cell.available,
            'day-available': cell.available && cell.inMonth
          }"
          @click="selectDay(cell)"
        >
          <text class="day-num">{{ cell.day }}</text>
          <text class="day-label">{{ cell.isToday ? '今天' : cell.weekday }}</text>
        </view>
      </view>

      <!-- 已选日期 -->
      <view class="selected-info" v-if="selectedDate">
        <text class="selected-label">返校日期：</text>
        <text class="selected-date">{{ selectedDate }}</text>
        <text class="selected-weekday">（{{ selectedWeekday }}）</text>
      </view>
    </view>

    <!-- 预约说明 -->
    <view class="intro-section">
      <text class="intro-title">预约说明</text>
      <view class="intro-card">
        <text class="intro-welcome">欢迎回家</text>
        <text class="intro-text">欢迎广大校友回访母校！为更好地为校友返校提供所需的帮助和服务，达成更好的校友返校活动效果和服务体验，校友总会特制订返校服务指南：</text>
        <text class="intro-text">一、返校活动主要内容和方式选择：</text>
        <text class="intro-text">1. 邀请学校领导、学院领导、班导师、辅导员、任课教师举行师生座谈会、餐会、联谊会等活动；</text>
        <text class="intro-text">2. 参观校园、校史馆、学生宿舍等场地；</text>
        <text class="intro-text">3. 借用学校教室、体育场馆举办返校聚会活动；</text>
        <text class="intro-text">4. 与有关单位洽谈产学研合作、开展校友招聘等相关事宜；</text>
        <text class="intro-text">5. 查阅毕业证、学位证等个人档案信息；</text>
        <text class="intro-text">6. 以集体或个人名义捐物捐资或设立奖助学金等公益活动；</text>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-bar">
      <view class="btn-record" @click="goToRecords">
        <text class="btn-record-text">预约记录</text>
      </view>
      <view class="btn-booking" @click="goToForm">
        <text class="btn-booking-text">返校预约</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { post } from '@/api/request';

const statusBarHeight = ref(20);
const dateList = ref([]);
const selectedDate = ref('');

const currentYear = ref(2026);
const currentMonth = ref(5);

const weekHeaders = ['日', '一', '二', '三', '四', '五', '六'];

onMounted(async () => {
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 20;

  const today = new Date();
  currentYear.value = today.getFullYear();
  currentMonth.value = today.getMonth() + 1;

  try {
    const res = await post('/booking/getDateList');
    if (res && Array.isArray(res)) {
      dateList.value = res;
      const todayItem = res.find(d => d.isToday && d.available);
      if (todayItem) {
        selectedDate.value = todayItem.date;
      } else {
        const first = res.find(d => d.available);
        if (first) selectedDate.value = first.date;
      }
    }
  } catch (e) {
    generateFallbackDates();
  }
});

function generateFallbackDates() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today);
  end.setDate(end.getDate() + 90);
  const list = [];
  const weekNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const cursor = new Date(start);
  while (cursor <= end) {
    const dateStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    const isToday = cursor.toDateString() === today.toDateString();
    const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    list.push({
      date: dateStr,
      year: cursor.getFullYear(),
      month: cursor.getMonth() + 1,
      day: cursor.getDate(),
      weekday: weekNames[cursor.getDay() === 0 ? 6 : cursor.getDay() - 1],
      dayOfWeek: cursor.getDay(),
      isToday,
      available: cursor >= dayStart,
    });
    if (isToday) selectedDate.value = dateStr;
    cursor.setDate(cursor.getDate() + 1);
  }
  dateList.value = list;
}

// 日历格子计算
const calendarCells = computed(() => {
  const cells = [];
  const firstDayOfMonth = new Date(currentYear.value, currentMonth.value - 1, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0=周日
  const daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // 上月填充
  const prevMonthDays = new Date(currentYear.value, currentMonth.value - 1, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = currentMonth.value === 1 ? 12 : currentMonth.value - 1;
    const y = currentMonth.value === 1 ? currentYear.value - 1 : currentYear.value;
    cells.push({
      date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      inMonth: false,
      isToday: false,
      available: false,
      weekday: '',
    });
  }

  // 当月日期
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const match = dateList.value.find(item => item.date === dateStr);
    const isToday = dateStr === todayStr;
    const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const dayOfWeek = new Date(currentYear.value, currentMonth.value - 1, d).getDay();
    cells.push({
      date: dateStr,
      day: d,
      inMonth: true,
      isToday: isToday || (match && match.isToday),
      available: match ? match.available : (dateStr >= todayStr),
      weekday: isToday ? '今天' : weekNames[dayOfWeek],
    });
  }

  // 下月填充
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      const m = currentMonth.value === 12 ? 1 : currentMonth.value + 1;
      const y = currentMonth.value === 12 ? currentYear.value + 1 : currentYear.value;
      cells.push({
        date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
        inMonth: false,
        isToday: false,
        available: false,
        weekday: '',
      });
    }
  }

  return cells;
});

const selectedWeekday = computed(() => {
  if (!selectedDate.value) return '';
  const match = dateList.value.find(d => d.date === selectedDate.value);
  return match ? match.weekday : '';
});

function selectDay(cell) {
  if (!cell.available || !cell.inMonth) return;
  selectedDate.value = cell.date;
}

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12;
    currentYear.value--;
  } else {
    currentMonth.value--;
  }
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1;
    currentYear.value++;
  } else {
    currentMonth.value++;
  }
}

function goToForm() {
  if (!selectedDate.value) {
    return uni.showToast({ title: '请先选择返校日期', icon: 'none' });
  }
  uni.navigateTo({ url: `/pages/booking/form?date=${selectedDate.value}` });
}

function goToRecords() {
  uni.navigateTo({ url: `/pages/booking/form?showRecords=1&date=${selectedDate.value}` });
}

function goBack() {
  uni.navigateBack({ delta: 1 });
}
</script>

<style lang="scss" scoped>
.page-booking {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

/* 导航栏 */
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 16rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
}
.nav-back { width: 64rpx; height: 64rpx; display: flex; align-items: center; justify-content: center; }
.nav-title { font-size: 34rpx; font-weight: 600; color: #fff; }
.nav-placeholder { width: 64rpx; }

/* 日期选择区 */
.date-section {
  background: #fff;
  margin: 20rpx 24rpx;
  border-radius: 16rpx;
  padding: 28rpx 20rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

/* 月份切换 */
.month-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
}
.month-arrow {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.month-label {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  min-width: 200rpx;
  text-align: center;
}

/* 星期头 */
.weekday-row {
  display: flex;
  margin-bottom: 8rpx;
}
.weekday-cell {
  flex: 1;
  text-align: center;
  font-size: 26rpx;
  color: #999;
  height: 56rpx;
  line-height: 56rpx;
}

/* 日期网格 */
.calendar-grid {
  display: flex;
  flex-wrap: wrap;
}
.day-cell {
  width: calc(100% / 7);
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  position: relative;
}
.day-other-month {
  opacity: 0;
  pointer-events: none;
}
.day-available {
  background: #fff;
}
.day-available:active {
  background: #e6f4ff;
}
.day-selected {
  background: #e6f4ff;
  border: 2rpx solid #1677FF;
}
.day-disabled {
  opacity: 0.35;
}
.day-today .day-num {
  color: #1677FF;
  font-weight: 700;
}
.day-num {
  font-size: 30rpx;
  color: #333;
}
.day-label {
  font-size: 20rpx;
  color: #999;
  margin-top: 2rpx;
}
.day-today .day-label {
  color: #1677FF;
}

/* 已选日期 */
.selected-info {
  margin-top: 20rpx;
  font-size: 28rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}
.selected-label { color: #1677FF; }
.selected-date { color: #1677FF; font-weight: 500; }
.selected-weekday { color: #999; font-size: 26rpx; }

/* 预约说明 */
.intro-section { margin: 0 24rpx 20rpx; }
.intro-title { font-size: 30rpx; font-weight: 600; color: #333; display: block; margin-bottom: 16rpx; }
.intro-card { background: #fff; border-radius: 16rpx; padding: 32rpx 28rpx; }
.intro-welcome { font-size: 36rpx; font-weight: 700; color: #1677FF; display: block; text-align: center; margin-bottom: 24rpx; }
.intro-text { font-size: 26rpx; color: #555; line-height: 1.8; display: block; margin-bottom: 6rpx; }

/* 底部按钮 */
.bottom-bar {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  display: flex;
  padding: 20rpx 24rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0,0,0,0.06);
  gap: 20rpx;
}
.btn-record {
  flex: 1; height: 88rpx; line-height: 88rpx; text-align: center;
  background: #D4A84B; border-radius: 44rpx;
}
.btn-record-text { font-size: 30rpx; color: #fff; font-weight: 500; }
.btn-booking {
  flex: 1; height: 88rpx; line-height: 88rpx; text-align: center;
  background: linear-gradient(135deg, #1677FF, #4096FF); border-radius: 44rpx;
}
.btn-booking-text { font-size: 30rpx; color: #fff; font-weight: 500; }
</style>
