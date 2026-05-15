"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _component_rect = common_vendor.resolveComponent("rect");
  const _component_circle = common_vendor.resolveComponent("circle");
  const _component_svg = common_vendor.resolveComponent("svg");
  const _component_path = common_vendor.resolveComponent("path");
  (_component_rect + _component_circle + _component_svg + _component_path)();
}
const _sfc_main = {
  __name: "activities",
  setup(__props) {
    const tabs = common_vendor.reactive([
      { key: "signed", label: "我报名的" },
      { key: "published", label: "我发布的" }
    ]);
    const activeTab = common_vendor.ref("signed");
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    const cache = {
      signed: { list: [], page: 1, noMore: false },
      published: { list: [], page: 1, noMore: false }
    };
    common_vendor.onMounted(() => fetchData());
    function switchTab(key) {
      if (activeTab.value === key)
        return;
      activeTab.value = key;
      const c = cache[key];
      list.value = c.list;
      page.value = c.page;
      noMore.value = c.noMore;
      if (c.list.length === 0) {
        fetchData();
      }
    }
    function getApiUrl() {
      return activeTab.value === "signed" ? "/wx/social/activities/my" : "/wx/social/activities/published";
    }
    async function fetchData() {
      loading.value = true;
      try {
        const res = await api_request.get(getApiUrl(), { page: page.value, size: 10 });
        if (res) {
          const records = res.records || [];
          const merged = page.value === 1 ? records : [...list.value, ...records];
          list.value = merged;
          const hasNoMore = records.length < 10;
          noMore.value = hasNoMore;
          cache[activeTab.value] = { list: merged, page: page.value, noMore: hasNoMore };
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function loadMore() {
      if (loading.value || noMore.value)
        return;
      page.value++;
      fetchData();
    }
    async function onRefresh() {
      refreshing.value = true;
      page.value = 1;
      noMore.value = false;
      await fetchData();
      refreshing.value = false;
    }
    function handleClick(item) {
      common_vendor.index.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` });
    }
    async function handleCheckIn(item) {
      try {
        await api_request.post(`/wx/social/activities/${item.id}/check-in`);
        item.checkedIn = 1;
        common_vendor.index.showToast({ title: "签到成功", icon: "success" });
      } catch (e) {
      }
    }
    function canCheckIn(item) {
      return item.status === 1 && item.checkedIn !== 1;
    }
    function statusLabel(status) {
      if (status === 0)
        return "即将开始";
      if (status === 1)
        return "报名中";
      if (status === 2)
        return "已结束";
      return "未知";
    }
    function statusTagClass(status) {
      if (status === 0)
        return "upcoming";
      if (status === 1)
        return "ongoing";
      return "ended";
    }
    function formatDateTime(str) {
      if (!str)
        return "";
      const s = String(str);
      return s.substring(0, 16).replace("T", " ");
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(tabs, (tab, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(tab.label),
            b: activeTab.value === tab.key
          }, activeTab.value === tab.key ? {} : {}, {
            c: tab.key,
            d: activeTab.value === tab.key ? 1 : "",
            e: common_vendor.o(($event) => switchTab(tab.key), tab.key)
          });
        }),
        b: list.value.length > 0
      }, list.value.length > 0 ? {
        c: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: item.coverImg
          }, item.coverImg ? {
            b: item.coverImg
          } : {
            c: "c84ea599-1-" + i0 + "," + ("c84ea599-0-" + i0),
            d: common_vendor.p({
              x: "8",
              y: "6",
              width: "32",
              height: "36",
              rx: "4",
              fill: "#D0D0D0"
            }),
            e: "c84ea599-2-" + i0 + "," + ("c84ea599-0-" + i0),
            f: common_vendor.p({
              x: "12",
              y: "12",
              width: "24",
              height: "16",
              rx: "2",
              fill: "#E8E8E8"
            }),
            g: "c84ea599-3-" + i0 + "," + ("c84ea599-0-" + i0),
            h: common_vendor.p({
              cx: "24",
              cy: "34",
              r: "4",
              fill: "#E8E8E8"
            }),
            i: "c84ea599-0-" + i0,
            j: common_vendor.p({
              width: "48",
              height: "48",
              viewBox: "0 0 48 48",
              fill: "none",
              xmlns: "http://www.w3.org/2000/svg"
            })
          }, {
            k: common_vendor.t(statusLabel(item.status)),
            l: common_vendor.n(statusTagClass(item.status)),
            m: common_vendor.t(item.title),
            n: "c84ea599-5-" + i0 + "," + ("c84ea599-4-" + i0),
            o: "c84ea599-6-" + i0 + "," + ("c84ea599-4-" + i0),
            p: "c84ea599-4-" + i0,
            q: common_vendor.t(formatDateTime(item.startTime)),
            r: "c84ea599-8-" + i0 + "," + ("c84ea599-7-" + i0),
            s: "c84ea599-9-" + i0 + "," + ("c84ea599-7-" + i0),
            t: "c84ea599-7-" + i0,
            v: common_vendor.t(item.address || "待定"),
            w: common_vendor.t(item.signupCount || item.currentParticipants || 0),
            x: canCheckIn(item)
          }, canCheckIn(item) ? {
            y: common_vendor.o(($event) => handleCheckIn(item), item.id)
          } : item.checkedIn === 1 ? {} : {}, {
            z: item.checkedIn === 1,
            A: item.id,
            B: common_vendor.o(($event) => handleClick(item), item.id)
          });
        }),
        d: common_vendor.p({
          cx: "14",
          cy: "14",
          r: "10",
          stroke: "#B0B0B0",
          ["stroke-width"]: "2",
          fill: "none"
        }),
        e: common_vendor.p({
          d: "M14 8v6l4 4",
          stroke: "#B0B0B0",
          ["stroke-width"]: "2",
          ["stroke-linecap"]: "round"
        }),
        f: common_vendor.p({
          width: "28",
          height: "28",
          viewBox: "0 0 28 28",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg"
        }),
        g: common_vendor.p({
          d: "M14 6C10.5 6 7 9 6 14c1 5 4 8 8 8s7-3 8-8c-1-5-4.5-8-8-8z",
          stroke: "#B0B0B0",
          ["stroke-width"]: "2",
          fill: "none"
        }),
        h: common_vendor.p({
          cx: "14",
          cy: "14",
          r: "3",
          stroke: "#B0B0B0",
          ["stroke-width"]: "2",
          fill: "none"
        }),
        i: common_vendor.p({
          width: "28",
          height: "28",
          viewBox: "0 0 28 28",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg"
        })
      } : {}, {
        j: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {
        k: common_vendor.p({
          cx: "80",
          cy: "80",
          r: "72",
          fill: "#E8F4FD"
        }),
        l: common_vendor.p({
          x: "44",
          y: "52",
          width: "72",
          height: "56",
          rx: "6",
          fill: "#B0D4F0"
        }),
        m: common_vendor.p({
          x: "52",
          y: "60",
          width: "56",
          height: "28",
          rx: "4",
          fill: "#C8E2F8"
        }),
        n: common_vendor.p({
          cx: "80",
          cy: "96",
          r: "6",
          fill: "#7CB8E4"
        }),
        o: common_vendor.p({
          x: "60",
          y: "118",
          width: "40",
          height: "4",
          rx: "2",
          fill: "#7CB8E4"
        }),
        p: common_vendor.p({
          x: "68",
          y: "126",
          width: "24",
          height: "4",
          rx: "2",
          fill: "#7CB8E4"
        }),
        q: common_vendor.p({
          width: "160",
          height: "160",
          viewBox: "0 0 160 160",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg"
        })
      } : {}, {
        r: loading.value
      }, loading.value ? {} : {}, {
        s: noMore.value && list.value.length > 0
      }, noMore.value && list.value.length > 0 ? {} : {}, {
        t: refreshing.value,
        v: common_vendor.o(onRefresh, "8d"),
        w: common_vendor.o(loadMore, "90")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c84ea599"]]);
wx.createPage(MiniProgramPage);
