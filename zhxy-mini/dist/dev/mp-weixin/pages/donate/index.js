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
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const rankTab = common_vendor.ref("latest");
    const rankList = common_vendor.ref([]);
    function progressPct(proj) {
      if (!proj.targetAmount || proj.targetAmount === 0)
        return 0;
      return Math.min(100, Math.round((proj.raisedAmount || 0) / proj.targetAmount * 100));
    }
    function formatAmount(v) {
      return Number(v).toLocaleString();
    }
    function goProject(id) {
      common_vendor.index.navigateTo({ url: `/pages/donate/project?id=${id}` });
    }
    async function loadData() {
      loading.value = true;
      try {
        const res = await api_request.get("/donate/wx/projects");
        list.value = res.records || [];
      } catch (e) {
      }
      loading.value = false;
    }
    async function loadHonorRoll() {
      try {
        const res = await api_request.get("/donate/wx/honor-roll", { type: rankTab.value });
        rankList.value = res || [];
      } catch (e) {
      }
    }
    common_vendor.watch(rankTab, loadHonorRoll);
    common_vendor.onMounted(() => {
      loadData();
      loadHonorRoll();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "heart-fill",
          size: "56",
          color: "#FFFFFF"
        }),
        b: common_vendor.f(list.value, (proj, k0, i0) => {
          return common_vendor.e({
            a: proj.posterUrl || "/static/images/default-banner.png",
            b: common_vendor.t(proj.projectName),
            c: proj.description
          }, proj.description ? {
            d: common_vendor.t(proj.description)
          } : {}, {
            e: progressPct(proj) + "%",
            f: common_vendor.t(progressPct(proj)),
            g: common_vendor.t(formatAmount(proj.raisedAmount || 0)),
            h: common_vendor.t(formatAmount(proj.targetAmount || 0)),
            i: "17033eac-1-" + i0,
            j: common_vendor.t(proj.donateCount || 0),
            k: proj.id,
            l: common_vendor.o(($event) => goProject(proj.id), proj.id)
          });
        }),
        c: common_vendor.p({
          name: "account",
          size: "22",
          color: "#999999"
        }),
        d: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {
        e: common_vendor.p({
          description: "暂无捐赠项目"
        })
      } : {}, {
        f: loading.value
      }, loading.value ? {
        g: common_vendor.p({
          type: "skeleton",
          count: 2
        })
      } : {}, {
        h: rankTab.value === "latest" ? 1 : "",
        i: common_vendor.o(($event) => rankTab.value = "latest", "cc"),
        j: rankTab.value === "top" ? 1 : "",
        k: common_vendor.o(($event) => rankTab.value = "top", "31"),
        l: rankList.value.length
      }, rankList.value.length ? {
        m: common_vendor.f(rankList.value, (item, idx, i0) => {
          return common_vendor.e({
            a: common_vendor.t(idx + 1),
            b: idx < 3 ? 1 : "",
            c: common_vendor.t(item.donorName),
            d: item.payTime
          }, item.payTime ? {
            e: common_vendor.t(item.payTime)
          } : {}, {
            f: item.donateCount
          }, item.donateCount ? {
            g: common_vendor.t(item.donateCount)
          } : {}, {
            h: common_vendor.t(formatAmount(item.amount || item.totalAmount)),
            i: idx
          });
        })
      } : {}, {
        n: !rankList.value.length
      }, !rankList.value.length ? {
        o: common_vendor.p({
          description: "暂无捐赠记录"
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-17033eac"]]);
wx.createPage(MiniProgramPage);
