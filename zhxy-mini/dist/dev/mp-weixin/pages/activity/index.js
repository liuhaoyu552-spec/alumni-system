"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  (_easycom_u_icon + ZhxyEmptyState + ZhxyLoading)();
}
const ZhxyEmptyState = () => "../../components/zhxy-empty-state.js";
const ZhxyLoading = () => "../../components/zhxy-loading.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const activeTab = common_vendor.ref(0);
    const tabs = [
      { label: "全部", status: null },
      { label: "进行中", status: 1 },
      { label: "即将开始", status: 0 },
      { label: "已结束", status: 2 }
    ];
    const activities = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    common_vendor.onMounted(() => fetchData());
    async function fetchData() {
      loading.value = true;
      try {
        const tab = tabs[activeTab.value];
        const params = { page: page.value, size: 20 };
        if (tab.status !== null)
          params.status = tab.status;
        const res = await api_request.get("/wx/social/activities", params);
        if (res) {
          const records = res.records || [];
          activities.value = page.value === 1 ? records : [...activities.value, ...records];
          noMore.value = records.length < 20;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function switchTab(idx) {
      activeTab.value = idx;
      page.value = 1;
      noMore.value = false;
      fetchData();
    }
    function loadMore() {
      if (loading.value || noMore.value)
        return;
      page.value++;
      fetchData();
    }
    function viewDetail(item) {
      common_vendor.index.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` });
    }
    function statusClass(s) {
      if (s === 1)
        return "ongoing";
      if (s === 0)
        return "upcoming";
      return "ended";
    }
    function statusText(s) {
      if (s === 1)
        return "进行中";
      if (s === 0)
        return "即将开始";
      return "已结束";
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(tabs, (tab, idx, i0) => {
          return common_vendor.e({
            a: common_vendor.t(tab.label),
            b: activeTab.value === idx
          }, activeTab.value === idx ? {} : {}, {
            c: idx,
            d: activeTab.value === idx ? 1 : "",
            e: common_vendor.o(($event) => switchTab(idx), idx)
          });
        }),
        b: common_vendor.f(activities.value, (item, idx, i0) => {
          return {
            a: item.cover || item.posterUrl || "/static/images/default-activity.png",
            b: common_vendor.t(item.title),
            c: "4106ec1b-0-" + i0,
            d: common_vendor.t(item.startTime),
            e: "4106ec1b-1-" + i0,
            f: common_vendor.t(item.address),
            g: "4106ec1b-2-" + i0,
            h: common_vendor.t(item.currentParticipants || 0),
            i: common_vendor.t(item.maxParticipants || "不限"),
            j: common_vendor.t(statusText(item.status)),
            k: common_vendor.n(statusClass(item.status)),
            l: idx,
            m: common_vendor.o(($event) => viewDetail(item), idx)
          };
        }),
        c: common_vendor.p({
          name: "clock",
          size: "22",
          color: "#999999"
        }),
        d: common_vendor.p({
          name: "map",
          size: "22",
          color: "#999999"
        }),
        e: common_vendor.p({
          name: "account",
          size: "22",
          color: "#999999"
        }),
        f: !loading.value && !activities.value.length
      }, !loading.value && !activities.value.length ? {
        g: common_vendor.p({
          description: "暂无活动"
        })
      } : {}, {
        h: loading.value
      }, loading.value ? {
        i: common_vendor.p({
          type: "skeleton",
          count: 3
        })
      } : {}, {
        j: !loading.value && activities.value.length && noMore.value
      }, !loading.value && activities.value.length && noMore.value ? {} : {}, {
        k: common_vendor.o(loadMore, "46")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-4106ec1b"]]);
wx.createPage(MiniProgramPage);
