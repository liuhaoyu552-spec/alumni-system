"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _component_circle = common_vendor.resolveComponent("circle");
  const _component_path = common_vendor.resolveComponent("path");
  const _component_rect = common_vendor.resolveComponent("rect");
  const _component_svg = common_vendor.resolveComponent("svg");
  (_component_circle + _component_path + _component_rect + _component_svg)();
}
const _sfc_main = {
  __name: "messages",
  setup(__props) {
    const tabs = common_vendor.reactive([
      { key: "all", label: "全部" },
      { key: "unread", label: "未读" },
      { key: "read", label: "已读" }
    ]);
    const activeTab = common_vendor.ref("all");
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    const cache = {
      all: { list: [], page: 1, noMore: false },
      unread: { list: [], page: 1, noMore: false },
      read: { list: [], page: 1, noMore: false }
    };
    common_vendor.onMounted(() => fetchMessages());
    function getIsReadParam() {
      if (activeTab.value === "unread")
        return 0;
      if (activeTab.value === "read")
        return 1;
      return void 0;
    }
    function switchTab(key) {
      if (activeTab.value === key)
        return;
      activeTab.value = key;
      const c = cache[key];
      list.value = c.list;
      page.value = c.page;
      noMore.value = c.noMore;
      if (c.list.length === 0) {
        fetchMessages();
      }
    }
    async function fetchMessages() {
      loading.value = true;
      try {
        const params = { page: page.value, size: 20 };
        const isRead = getIsReadParam();
        if (isRead !== void 0)
          params.isRead = isRead;
        const res = await api_request.get("/wx/user/messages", params);
        if (res) {
          const records = res.records || [];
          const merged = page.value === 1 ? records : [...list.value, ...records];
          list.value = merged;
          const hasNoMore = records.length < 20;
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
      fetchMessages();
    }
    async function onRefresh() {
      refreshing.value = true;
      page.value = 1;
      noMore.value = false;
      await fetchMessages();
      refreshing.value = false;
    }
    async function handleMsgClick(msg) {
      if (msg.isRead === 0) {
        try {
          await api_request.put(`/wx/user/messages/${msg.id}/read`);
          msg.isRead = 1;
          if (activeTab.value === "unread") {
            const idx = list.value.findIndex((m) => m.id === msg.id);
            if (idx >= 0)
              list.value.splice(idx, 1);
            cache.unread.list = [...list.value];
          }
        } catch (e) {
        }
      }
    }
    function formatDate(str) {
      if (!str)
        return "";
      const s = String(str);
      return s.substring(0, 10);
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
        c: common_vendor.f(list.value, (msg, k0, i0) => {
          return {
            a: msg.isRead === 1 ? 1 : "",
            b: common_vendor.t(msg.title || "系统消息"),
            c: common_vendor.t(formatDate(msg.createTime)),
            d: common_vendor.t(msg.content),
            e: msg.id,
            f: common_vendor.o(($event) => handleMsgClick(msg), msg.id)
          };
        })
      } : {}, {
        d: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {
        e: common_vendor.p({
          cx: "80",
          cy: "80",
          r: "72",
          fill: "#E8F4FD"
        }),
        f: common_vendor.p({
          d: "M48 88 L80 52 L112 88 L100 88 L100 116 L60 116 L60 88 Z",
          fill: "#B0D4F0"
        }),
        g: common_vendor.p({
          x: "64",
          y: "96",
          width: "32",
          height: "4",
          rx: "2",
          fill: "#7CB8E4"
        }),
        h: common_vendor.p({
          x: "60",
          y: "104",
          width: "40",
          height: "4",
          rx: "2",
          fill: "#7CB8E4"
        }),
        i: common_vendor.p({
          x: "72",
          y: "112",
          width: "16",
          height: "4",
          rx: "2",
          fill: "#7CB8E4"
        }),
        j: common_vendor.p({
          d: "M36 72 L56 60 L76 72 L70 72 L70 88 L42 88 L42 72 Z",
          fill: "#C8E2F8"
        }),
        k: common_vendor.p({
          width: "160",
          height: "160",
          viewBox: "0 0 160 160",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg"
        })
      } : {}, {
        l: loading.value
      }, loading.value ? {} : {}, {
        m: noMore.value && list.value.length > 0
      }, noMore.value && list.value.length > 0 ? {} : {}, {
        n: refreshing.value,
        o: common_vendor.o(onRefresh, "c7"),
        p: common_vendor.o(loadMore, "62")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c542e89b"]]);
wx.createPage(MiniProgramPage);
