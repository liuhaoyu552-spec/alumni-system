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
  __name: "posts",
  setup(__props) {
    const tabs = common_vendor.reactive([
      { key: "all", label: "全部" },
      { key: "published", label: "已发布" },
      { key: "pending", label: "审核中" },
      { key: "rejected", label: "未通过" }
    ]);
    const activeTab = common_vendor.ref("all");
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    const cache = {
      all: { list: [], page: 1, noMore: false },
      published: { list: [], page: 1, noMore: false },
      pending: { list: [], page: 1, noMore: false },
      rejected: { list: [], page: 1, noMore: false }
    };
    common_vendor.onMounted(() => fetchPosts());
    function getStatusParam() {
      if (activeTab.value === "published")
        return 1;
      if (activeTab.value === "pending")
        return 0;
      if (activeTab.value === "rejected")
        return 2;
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
        fetchPosts();
      }
    }
    async function fetchPosts() {
      loading.value = true;
      try {
        const params = { page: page.value, size: 10 };
        const status = getStatusParam();
        if (status !== void 0)
          params.status = status;
        const res = await api_request.get("/wx/social/posts/my", params);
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
      fetchPosts();
    }
    async function onRefresh() {
      refreshing.value = true;
      page.value = 1;
      noMore.value = false;
      await fetchPosts();
      refreshing.value = false;
    }
    function imageList(item) {
      if (!item.images)
        return [];
      const raw = item.images.trim();
      if (raw.startsWith("[")) {
        try {
          return JSON.parse(raw);
        } catch {
          return [];
        }
      }
      return raw.split(",").map((s) => s.trim()).filter(Boolean);
    }
    function previewImage(current, urls) {
      common_vendor.index.previewImage({ current, urls });
    }
    function statusLabel(status) {
      if (status === 1)
        return "已发布";
      if (status === 0)
        return "审核中";
      if (status === 2)
        return "未通过";
      return "未知";
    }
    function statusClass(status) {
      if (status === 1)
        return "published";
      if (status === 0)
        return "pending";
      return "rejected";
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
        c: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.content),
            b: imageList(item).length > 0
          }, imageList(item).length > 0 ? {
            c: common_vendor.f(imageList(item), (img, idx, i1) => {
              return {
                a: idx,
                b: img,
                c: common_vendor.o(($event) => previewImage(img, imageList(item)), idx)
              };
            })
          } : {}, {
            d: common_vendor.t(statusLabel(item.status)),
            e: common_vendor.n(statusClass(item.status)),
            f: common_vendor.t(formatDate(item.createTime)),
            g: item.id
          });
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
        o: common_vendor.o(onRefresh, "0e"),
        p: common_vendor.o(loadMore, "59")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-5ef90db4"]]);
wx.createPage(MiniProgramPage);
