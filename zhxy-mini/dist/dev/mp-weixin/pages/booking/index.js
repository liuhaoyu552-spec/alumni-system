"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const statusBarHeight = common_vendor.ref(20);
    const dateList = common_vendor.ref([]);
    const selectedDate = common_vendor.ref("");
    const currentYear = common_vendor.ref(2026);
    const currentMonth = common_vendor.ref(5);
    const weekHeaders = ["日", "一", "二", "三", "四", "五", "六"];
    common_vendor.onMounted(async () => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
      const today = /* @__PURE__ */ new Date();
      currentYear.value = today.getFullYear();
      currentMonth.value = today.getMonth() + 1;
      try {
        const res = await api_request.post("/booking/getDateList");
        if (res && Array.isArray(res)) {
          dateList.value = res;
          const todayItem = res.find((d) => d.isToday && d.available);
          if (todayItem) {
            selectedDate.value = todayItem.date;
          } else {
            const first = res.find((d) => d.available);
            if (first)
              selectedDate.value = first.date;
          }
        }
      } catch (e) {
        generateFallbackDates();
      }
    });
    function generateFallbackDates() {
      const today = /* @__PURE__ */ new Date();
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today);
      end.setDate(end.getDate() + 90);
      const list = [];
      const weekNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
      const cursor = new Date(start);
      while (cursor <= end) {
        const dateStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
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
          available: cursor >= dayStart
        });
        if (isToday)
          selectedDate.value = dateStr;
        cursor.setDate(cursor.getDate() + 1);
      }
      dateList.value = list;
    }
    const calendarCells = common_vendor.computed(() => {
      const cells = [];
      const firstDayOfMonth = new Date(currentYear.value, currentMonth.value - 1, 1);
      const startDayOfWeek = firstDayOfMonth.getDay();
      const daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate();
      const today = /* @__PURE__ */ new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const prevMonthDays = new Date(currentYear.value, currentMonth.value - 1, 0).getDate();
      for (let i = startDayOfWeek - 1; i >= 0; i--) {
        const d = prevMonthDays - i;
        const m = currentMonth.value === 1 ? 12 : currentMonth.value - 1;
        const y = currentMonth.value === 1 ? currentYear.value - 1 : currentYear.value;
        cells.push({
          date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
          day: d,
          inMonth: false,
          isToday: false,
          available: false,
          weekday: ""
        });
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${currentYear.value}-${String(currentMonth.value).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const match = dateList.value.find((item) => item.date === dateStr);
        const isToday = dateStr === todayStr;
        const weekNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
        const dayOfWeek = new Date(currentYear.value, currentMonth.value - 1, d).getDay();
        cells.push({
          date: dateStr,
          day: d,
          inMonth: true,
          isToday: isToday || match && match.isToday,
          available: match ? match.available : dateStr >= todayStr,
          weekday: isToday ? "今天" : weekNames[dayOfWeek]
        });
      }
      const remaining = 7 - cells.length % 7;
      if (remaining < 7) {
        for (let d = 1; d <= remaining; d++) {
          const m = currentMonth.value === 12 ? 1 : currentMonth.value + 1;
          const y = currentMonth.value === 12 ? currentYear.value + 1 : currentYear.value;
          cells.push({
            date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
            day: d,
            inMonth: false,
            isToday: false,
            available: false,
            weekday: ""
          });
        }
      }
      return cells;
    });
    const selectedWeekday = common_vendor.computed(() => {
      if (!selectedDate.value)
        return "";
      const match = dateList.value.find((d) => d.date === selectedDate.value);
      return match ? match.weekday : "";
    });
    function selectDay(cell) {
      if (!cell.available || !cell.inMonth)
        return;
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
        return common_vendor.index.showToast({ title: "请先选择返校日期", icon: "none" });
      }
      common_vendor.index.navigateTo({ url: `/pages/booking/form?date=${selectedDate.value}` });
    }
    function goToRecords() {
      common_vendor.index.navigateTo({ url: `/pages/booking/form?showRecords=1&date=${selectedDate.value}` });
    }
    function goBack() {
      common_vendor.index.navigateBack({ delta: 1 });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "arrow-left",
          size: "40",
          color: "#fff"
        }),
        b: common_vendor.o(goBack, "4c"),
        c: statusBarHeight.value + 6 + "px",
        d: common_vendor.p({
          name: "arrow-left",
          size: "36",
          color: "#333"
        }),
        e: common_vendor.o(prevMonth, "45"),
        f: common_vendor.t(currentYear.value),
        g: common_vendor.t(currentMonth.value),
        h: common_vendor.p({
          name: "arrow-right",
          size: "36",
          color: "#333"
        }),
        i: common_vendor.o(nextMonth, "73"),
        j: common_vendor.f(weekHeaders, (w, k0, i0) => {
          return {
            a: common_vendor.t(w),
            b: w
          };
        }),
        k: common_vendor.f(calendarCells.value, (cell, idx, i0) => {
          return {
            a: common_vendor.t(cell.day),
            b: common_vendor.t(cell.isToday ? "今天" : cell.weekday),
            c: idx,
            d: !cell.inMonth ? 1 : "",
            e: cell.isToday ? 1 : "",
            f: selectedDate.value === cell.date ? 1 : "",
            g: !cell.available ? 1 : "",
            h: cell.available && cell.inMonth ? 1 : "",
            i: common_vendor.o(($event) => selectDay(cell), idx)
          };
        }),
        l: selectedDate.value
      }, selectedDate.value ? {
        m: common_vendor.t(selectedDate.value),
        n: common_vendor.t(selectedWeekday.value)
      } : {}, {
        o: common_vendor.o(goToRecords, "01"),
        p: common_vendor.o(goToForm, "fe")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-4d1c7071"]]);
wx.createPage(MiniProgramPage);
