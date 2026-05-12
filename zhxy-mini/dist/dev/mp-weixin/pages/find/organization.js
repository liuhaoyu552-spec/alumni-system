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
  __name: "organization",
  setup(__props) {
    const orgType = common_vendor.ref("");
    const region = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const typeOptions = ["地方分会", "院系分会", "行业分会", "兴趣社团"];
    const regionOptions = common_vendor.ref([]);
    async function loadData() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const res = await api_request.get("/wx/social/orgs", { type: orgType.value, region: region.value, page: page.value, size: 20 });
        const data = Array.isArray(res) ? res : res.records || [];
        list.value = page.value === 1 ? data : [...list.value, ...data];
        if (data.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    async function loadRegions() {
      try {
        const res = await api_request.get("/wx/social/org-regions");
        regionOptions.value = (res || []).map((r) => ({ label: r.region, value: r.region }));
      } catch (e) {
      }
    }
    function onTypeChange(e) {
      orgType.value = typeOptions[e.detail.value];
      page.value = 1;
      list.value = [];
      noMore.value = false;
      loadData();
    }
    function onRegionChange(e) {
      var _a;
      region.value = ((_a = regionOptions.value[e.detail.value]) == null ? void 0 : _a.value) || "";
      page.value = 1;
      list.value = [];
      noMore.value = false;
      loadData();
    }
    function goDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/find/org-detail?id=${id}` });
    }
    common_vendor.onMounted(() => {
      loadData();
      loadRegions();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(orgType.value || "全部类型"),
        b: orgType.value ? 1 : "",
        c: typeOptions,
        d: common_vendor.o(onTypeChange, "f6"),
        e: common_vendor.t(region.value || "全部地区"),
        f: region.value ? 1 : "",
        g: regionOptions.value,
        h: common_vendor.o(onRegionChange, "fa"),
        i: common_vendor.f(list.value, (org, k0, i0) => {
          return common_vendor.e({
            a: org.logo || "/static/images/default-org.png",
            b: common_vendor.t(org.orgName),
            c: common_vendor.t(org.region || ""),
            d: common_vendor.t(org.memberCount || 0),
            e: org.description
          }, org.description ? {
            f: common_vendor.t(org.description)
          } : {}, {
            g: "9719078f-0-" + i0,
            h: org.id,
            i: common_vendor.o(($event) => goDetail(org.id), org.id)
          });
        }),
        j: common_vendor.p({
          name: "arrow-right",
          size: "32",
          color: "#CCCCCC"
        }),
        k: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {} : {}, {
        l: loading.value
      }, loading.value ? {} : {}, {
        m: common_vendor.o((...args) => _ctx.loadMore && _ctx.loadMore(...args), "e0")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-9719078f"]]);
wx.createPage(MiniProgramPage);
