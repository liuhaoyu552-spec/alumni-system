"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  const _easycom_u_loading_icon2 = common_vendor.resolveComponent("u-loading-icon");
  (_easycom_u_icon2 + _easycom_u_loading_icon2)();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_u_loading_icon = () => "../../node-modules/uview-plus/components/u-loading-icon/u-loading-icon.js";
if (!Math) {
  (_easycom_u_icon + _easycom_u_loading_icon)();
}
const _sfc_main = {
  __name: "list",
  setup(__props) {
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      fetchNews();
    });
    async function fetchNews() {
      loading.value = true;
      try {
        const res = await api_request.get("/cms/wx/news", { page: page.value, size: 15 });
        if (res && res.records) {
          const records = res.records || [];
          list.value = page.value === 1 ? records : [...list.value, ...records];
          noMore.value = records.length < 15;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function loadMore() {
      if (loading.value || noMore.value)
        return;
      page.value++;
      fetchNews();
    }
    async function onRefresh() {
      refreshing.value = true;
      page.value = 1;
      noMore.value = false;
      await fetchNews();
      refreshing.value = false;
    }
    function formatDate(str) {
      if (!str)
        return "";
      const s = String(str);
      if (s.length >= 10)
        return s.slice(0, 10);
      return s;
    }
    function goNews(item) {
      if (!item || !item.id)
        return;
      if (item.newsType === 1 && item.sourceUrl) {
        common_vendor.index.navigateTo({
          url: `/subpages/news/webview?url=${encodeURIComponent(item.sourceUrl)}&title=${encodeURIComponent(item.title || "")}`
        });
        return;
      }
      common_vendor.index.navigateTo({ url: `/subpages/news/detail?id=${item.id}` });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: list.value.length > 0
      }, list.value.length > 0 ? {
        b: common_vendor.f(list.value, (item, idx, i0) => {
          return common_vendor.e({
            a: item.coverImg
          }, item.coverImg ? {
            b: item.coverImg
          } : {}, {
            c: common_vendor.t(item.title),
            d: item.newsType === 1
          }, item.newsType === 1 ? {} : {}, {
            e: item.summary
          }, item.summary ? {
            f: common_vendor.t(item.summary)
          } : {}, {
            g: "692a7924-0-" + i0,
            h: common_vendor.t(formatDate(item.publishTime || item.createTime)),
            i: "692a7924-1-" + i0,
            j: common_vendor.t(item.viewCount || 0),
            k: idx,
            l: common_vendor.o(($event) => goNews(item), idx)
          });
        }),
        c: common_vendor.p({
          name: "calendar",
          size: "22",
          color: "#C0392B"
        }),
        d: common_vendor.p({
          name: "eye",
          size: "22",
          color: "#999"
        })
      } : {}, {
        e: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {
        f: common_vendor.p({
          name: "newspaper",
          size: "80",
          color: "#DDD"
        })
      } : {}, {
        g: loading.value
      }, loading.value ? {
        h: common_vendor.p({
          mode: "circle",
          size: "36",
          color: "#C0392B"
        })
      } : {}, {
        i: noMore.value && list.value.length > 0
      }, noMore.value && list.value.length > 0 ? {} : {}, {
        j: refreshing.value,
        k: common_vendor.o(onRefresh, "0e"),
        l: common_vendor.o(loadMore, "4b")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-692a7924"]]);
wx.createPage(MiniProgramPage);
