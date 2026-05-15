"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "login",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const phone = common_vendor.ref("");
    const password = common_vendor.ref("");
    const showPwd = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    async function handleLogin() {
      if (!phone.value || phone.value.length !== 11) {
        return common_vendor.index.showToast({ title: "请输入正确的手机号", icon: "none" });
      }
      if (!password.value || password.value.length < 6) {
        return common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
      }
      submitting.value = true;
      try {
        await userStore.passwordLogin(phone.value, password.value);
        common_vendor.index.showToast({ title: "登录成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.switchTab({ url: "/pages/user/index" });
        }, 800);
      } catch (e) {
      }
      submitting.value = false;
    }
    function goRegister() {
      common_vendor.index.redirectTo({ url: "/pages/auth/register" });
    }
    function goBack() {
      common_vendor.index.redirectTo({ url: "/pages/auth/welcome" });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          name: "arrow-left",
          size: "40",
          color: "#333"
        }),
        b: common_vendor.o(goBack, "1a"),
        c: common_vendor.p({
          name: "phone",
          size: "36",
          color: "#1677FF"
        }),
        d: phone.value,
        e: common_vendor.o(($event) => phone.value = $event.detail.value, "19"),
        f: common_vendor.p({
          name: "lock-fill",
          size: "36",
          color: "#1677FF"
        }),
        g: !showPwd.value,
        h: password.value,
        i: common_vendor.o(($event) => password.value = $event.detail.value, "e1"),
        j: common_vendor.o(($event) => showPwd.value = !showPwd.value, "e0"),
        k: common_vendor.p({
          name: showPwd.value ? "eye" : "eye-off",
          size: "36",
          color: "#BBBBBB"
        }),
        l: common_vendor.o(handleLogin, "2b"),
        m: submitting.value,
        n: common_vendor.o(goRegister, "ed")
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-6c56cc25"]]);
wx.createPage(MiniProgramPage);
