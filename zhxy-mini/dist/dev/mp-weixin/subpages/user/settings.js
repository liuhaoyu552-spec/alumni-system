"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
const _sfc_main = {
  __name: "settings",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const { userInfo } = common_vendor.storeToRefs(userStore);
    const showPwdModal = common_vendor.ref(false);
    const showPhoneModal = common_vendor.ref(false);
    const showNicknameModal = common_vendor.ref(false);
    const changingPwd = common_vendor.ref(false);
    const bindingPhone = common_vendor.ref(false);
    const changingNickname = common_vendor.ref(false);
    const pwdForm = common_vendor.reactive({ oldPassword: "", newPassword: "", confirmPassword: "" });
    const phoneForm = common_vendor.reactive({ phone: "" });
    const nicknameForm = common_vendor.reactive({ nickname: "" });
    common_vendor.onMounted(async () => {
      await userStore.fetchUserInfo();
    });
    async function submitChangePassword() {
      if (!pwdForm.oldPassword || !pwdForm.newPassword) {
        return common_vendor.index.showToast({ title: "请填写密码", icon: "none" });
      }
      if (pwdForm.newPassword.length < 6) {
        return common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
      }
      if (pwdForm.newPassword !== pwdForm.confirmPassword) {
        return common_vendor.index.showToast({ title: "两次密码不一致", icon: "none" });
      }
      changingPwd.value = true;
      try {
        await api_request.post("/wx/user/change-password", {
          oldPassword: pwdForm.oldPassword,
          newPassword: pwdForm.newPassword
        });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showPwdModal.value = false;
        pwdForm.oldPassword = "";
        pwdForm.newPassword = "";
        pwdForm.confirmPassword = "";
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      changingPwd.value = false;
    }
    function openNicknameModal() {
      nicknameForm.nickname = userInfo.value && userInfo.value.nickname || "";
      showNicknameModal.value = true;
    }
    async function submitNickname() {
      if (!nicknameForm.nickname || !nicknameForm.nickname.trim()) {
        return common_vendor.index.showToast({ title: "请输入昵称", icon: "none" });
      }
      changingNickname.value = true;
      try {
        await api_request.post("/wx/user/update-profile", { nickname: nicknameForm.nickname.trim() });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showNicknameModal.value = false;
        nicknameForm.nickname = "";
        await userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      changingNickname.value = false;
    }
    async function submitBindPhone() {
      if (!phoneForm.phone || phoneForm.phone.length !== 11) {
        return common_vendor.index.showToast({ title: "请输入正确手机号", icon: "none" });
      }
      bindingPhone.value = true;
      try {
        await api_request.post("/wx/user/bind-phone", { phone: phoneForm.phone });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showPhoneModal.value = false;
        phoneForm.phone = "";
        userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      bindingPhone.value = false;
    }
    async function handleLogout() {
      userStore.logout();
      common_vendor.index.switchTab({ url: "/pages/index/index" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: userInfo.value.avatar || "/static/images/default-avatar.png",
        b: common_vendor.t(userInfo.value.nickname || "-"),
        c: common_vendor.o(openNicknameModal, "aa"),
        d: common_vendor.t(userInfo.value.phone || "-"),
        e: common_vendor.o(($event) => showPwdModal.value = true, "ac"),
        f: common_vendor.o(($event) => showPhoneModal.value = true, "22"),
        g: common_vendor.o(handleLogout, "47"),
        h: showPwdModal.value
      }, showPwdModal.value ? {
        i: pwdForm.oldPassword,
        j: common_vendor.o(($event) => pwdForm.oldPassword = $event.detail.value, "81"),
        k: pwdForm.newPassword,
        l: common_vendor.o(($event) => pwdForm.newPassword = $event.detail.value, "3e"),
        m: pwdForm.confirmPassword,
        n: common_vendor.o(($event) => pwdForm.confirmPassword = $event.detail.value, "75"),
        o: common_vendor.o(submitChangePassword, "c5"),
        p: changingPwd.value,
        q: common_vendor.o(() => {
        }, "7c"),
        r: common_vendor.o(($event) => showPwdModal.value = false, "01")
      } : {}, {
        s: showNicknameModal.value
      }, showNicknameModal.value ? {
        t: nicknameForm.nickname,
        v: common_vendor.o(($event) => nicknameForm.nickname = $event.detail.value, "46"),
        w: common_vendor.o(submitNickname, "a6"),
        x: changingNickname.value,
        y: common_vendor.o(() => {
        }, "35"),
        z: common_vendor.o(($event) => showNicknameModal.value = false, "5e")
      } : {}, {
        A: showPhoneModal.value
      }, showPhoneModal.value ? {
        B: phoneForm.phone,
        C: common_vendor.o(($event) => phoneForm.phone = $event.detail.value, "93"),
        D: common_vendor.o(submitBindPhone, "83"),
        E: bindingPhone.value,
        F: common_vendor.o(() => {
        }, "94"),
        G: common_vendor.o(($event) => showPhoneModal.value = false, "ba")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-afd54304"]]);
wx.createPage(MiniProgramPage);
