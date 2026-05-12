"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "org-detail",
  setup(__props) {
    const id = common_vendor.ref("");
    const org = common_vendor.ref(null);
    const members = common_vendor.ref([]);
    const joining = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      var _a, _b, _c;
      const pages = getCurrentPages();
      const page = pages[pages.length - 1];
      id.value = ((_b = (_a = page.$page) == null ? void 0 : _a.options) == null ? void 0 : _b.id) || ((_c = page.options) == null ? void 0 : _c.id);
      if (id.value)
        loadDetail();
    });
    async function loadDetail() {
      try {
        const res = await api_request.get(`/wx/social/orgs/${id.value}`);
        org.value = res.org;
        members.value = res.members || [];
      } catch (e) {
      }
    }
    async function joinOrg() {
      joining.value = true;
      try {
        await api_request.post(`/wx/social/orgs/${id.value}/join`, { reason: "希望加入该组织" });
        common_vendor.index.showToast({ title: "申请已提交", icon: "success" });
      } catch (e) {
      }
      joining.value = false;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: org.value
      }, org.value ? common_vendor.e({
        b: org.value.logo || "/static/images/default-org.png",
        c: common_vendor.t(org.value.orgName),
        d: common_vendor.t(org.value.orgType),
        e: common_vendor.t(org.value.region),
        f: org.value.description
      }, org.value.description ? {
        g: common_vendor.t(org.value.description)
      } : {}, {
        h: common_vendor.t(org.value.memberCount || 0),
        i: common_vendor.t(org.value.activityCount || 0),
        j: common_vendor.t(org.value.articleCount || 0),
        k: common_vendor.f(members.value, (m, k0, i0) => {
          return {
            a: m.avatar || "/static/images/default-avatar.png",
            b: common_vendor.t(m.realName || "校友"),
            c: common_vendor.t(m.role || "成员"),
            d: m.id
          };
        }),
        l: !members.value.length
      }, !members.value.length ? {} : {}, {
        m: common_vendor.o(joinOrg, "54"),
        n: joining.value
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-73272a2e"]]);
wx.createPage(MiniProgramPage);
