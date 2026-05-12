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
  __name: "cards",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/social/namecard/my");
        list.value = res || [];
      } catch (e) {
      }
    });
    function callPhone(phone) {
      common_vendor.index.makePhoneCall({ phoneNumber: phone });
    }
    function goFindAlumni() {
      common_vendor.index.navigateTo({ url: "/pages/find/alumni" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: list.value.length
      }, list.value.length ? {
        b: common_vendor.f(list.value, (card, k0, i0) => {
          return common_vendor.e({
            a: card.contactAvatar || "/static/images/default-avatar.png",
            b: common_vendor.t(card.contactName || "未认证"),
            c: card.contactCompany
          }, card.contactCompany ? {
            d: common_vendor.t(card.contactCompany),
            e: common_vendor.t(card.contactPosition ? " · " + card.contactPosition : "")
          } : {}, {
            f: card.contactCollege
          }, card.contactCollege ? {
            g: common_vendor.t(card.contactCollege),
            h: common_vendor.t(card.contactEnrollmentYear ? " · " + card.contactEnrollmentYear + "级" : "")
          } : {}, {
            i: card.contactPhone
          }, card.contactPhone ? {
            j: "ca27bc0c-0-" + i0,
            k: common_vendor.p({
              name: "phone",
              size: "32",
              color: "#1677FF"
            }),
            l: common_vendor.o(($event) => callPhone(card.contactPhone), card.id)
          } : {}, {
            m: card.id
          });
        })
      } : {
        c: common_vendor.p({
          name: "user",
          size: "80",
          color: "#CCCCCC"
        }),
        d: common_vendor.o(goFindAlumni, "02")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ca27bc0c"]]);
wx.createPage(MiniProgramPage);
