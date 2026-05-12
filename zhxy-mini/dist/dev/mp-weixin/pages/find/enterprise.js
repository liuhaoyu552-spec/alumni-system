"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "enterprise",
  setup(__props) {
    const industry = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const showApply = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    const form = common_vendor.ref({ enterpriseName: "", industry: "", scale: "", address: "", contactName: "", contactPhone: "", description: "" });
    const industryOptions = ["IT/互联网", "金融", "教育", "制造业", "房地产", "医疗", "文化传媒", "其他"];
    async function loadData() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const res = await api_request.get("/wx/social/enterprises", { page: page.value, size: 20, industry: industry.value });
        const records = res.records || [];
        list.value = page.value === 1 ? records : [...list.value, ...records];
        if (records.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function onIndustryChange(e) {
      industry.value = industryOptions[e.detail.value];
      page.value = 1;
      list.value = [];
      noMore.value = false;
      loadData();
    }
    function loadMore() {
      loadData();
    }
    async function applyEnterprise() {
      if (!form.value.enterpriseName || !form.value.enterpriseName.trim()) {
        return common_vendor.index.showToast({ title: "请输入企业名称", icon: "none" });
      }
      if (!form.value.industry || !form.value.industry.trim()) {
        return common_vendor.index.showToast({ title: "请输入所属行业", icon: "none" });
      }
      if (!form.value.contactName || !form.value.contactName.trim()) {
        return common_vendor.index.showToast({ title: "请输入联系人", icon: "none" });
      }
      if (!form.value.contactPhone || !/^1[3-9]\d{9}$/.test(form.value.contactPhone.trim())) {
        return common_vendor.index.showToast({ title: "请输入有效的联系电话", icon: "none" });
      }
      submitting.value = true;
      try {
        await api_request.post("/wx/social/enterprises", form.value);
        common_vendor.index.showToast({ title: "申请已提交", icon: "success" });
        showApply.value = false;
      } catch (e) {
        common_vendor.index.showToast({ title: "提交失败，请重试", icon: "none" });
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadData);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(industry.value || "全部行业"),
        b: industry.value ? 1 : "",
        c: industryOptions,
        d: common_vendor.o(onIndustryChange, "60"),
        e: common_vendor.f(list.value, (ent, k0, i0) => {
          return common_vendor.e({
            a: ent.logo || "/static/images/default-org.png",
            b: common_vendor.t(ent.enterpriseName),
            c: common_vendor.t(ent.industry),
            d: common_vendor.t(ent.scale || ""),
            e: ent.address
          }, ent.address ? {
            f: common_vendor.t(ent.address)
          } : {}, {
            g: ent.description
          }, ent.description ? {
            h: common_vendor.t(ent.description)
          } : {}, {
            i: ent.id
          });
        }),
        f: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {} : {}, {
        g: loading.value
      }, loading.value ? {} : {}, {
        h: common_vendor.o(loadMore, "0b"),
        i: common_vendor.o(($event) => showApply.value = true, "4a"),
        j: showApply.value
      }, showApply.value ? {
        k: form.value.enterpriseName,
        l: common_vendor.o(($event) => form.value.enterpriseName = $event.detail.value, "fe"),
        m: form.value.industry,
        n: common_vendor.o(($event) => form.value.industry = $event.detail.value, "01"),
        o: form.value.scale,
        p: common_vendor.o(($event) => form.value.scale = $event.detail.value, "83"),
        q: form.value.address,
        r: common_vendor.o(($event) => form.value.address = $event.detail.value, "a3"),
        s: form.value.contactName,
        t: common_vendor.o(($event) => form.value.contactName = $event.detail.value, "23"),
        v: form.value.contactPhone,
        w: common_vendor.o(($event) => form.value.contactPhone = $event.detail.value, "3d"),
        x: form.value.description,
        y: common_vendor.o(($event) => form.value.description = $event.detail.value, "0d"),
        z: common_vendor.o(applyEnterprise, "49"),
        A: submitting.value,
        B: common_vendor.o(() => {
        }, "a0"),
        C: common_vendor.o(($event) => showApply.value = false, "45")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-7123b796"]]);
wx.createPage(MiniProgramPage);
