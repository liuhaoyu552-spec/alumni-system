"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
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
  __name: "realname",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const faceCaptured = common_vendor.ref(false);
    const faceImage = common_vendor.ref("");
    const faceStatus = common_vendor.ref("");
    const form = common_vendor.reactive({ realName: "", idCard: "" });
    const canSubmit = common_vendor.computed(() => form.realName && form.idCard.length === 18 && faceCaptured.value);
    async function startFaceRecognition() {
      try {
        common_vendor.index.showLoading({ title: "启动人脸识别..." });
        const res = await new Promise((resolve, reject) => {
          common_vendor.wx$1.startFacialRecognitionVerify({
            name: form.realName,
            idCardNumber: form.idCard,
            success: resolve,
            fail: reject
          });
        });
        common_vendor.index.hideLoading();
        if (res.errCode === 0) {
          faceCaptured.value = true;
          faceStatus.value = "ok";
          faceImage.value = res.verifyResult || "";
          common_vendor.index.showToast({ title: "人脸识别通过", icon: "success" });
        } else {
          faceStatus.value = "fail";
          common_vendor.index.showToast({ title: res.errMsg || "人脸识别失败，请重试", icon: "none" });
        }
      } catch (err) {
        common_vendor.index.hideLoading();
        faceStatus.value = "fail";
        common_vendor.index.showToast({ title: "人脸识别失败，请重试", icon: "none" });
        console.error("Face recognition error:", err);
      }
    }
    async function submitAuth() {
      loading.value = true;
      try {
        const res = await api_request.post("/wx/auth/realname", {
          realnameData: JSON.stringify({
            realName: form.realName,
            idCard: form.idCard,
            faceImage: faceImage.value
          })
        });
        if (res.status === "success") {
          common_vendor.index.showToast({ title: "实名认证成功", icon: "success" });
          userStore.fetchUserInfo();
          setTimeout(() => common_vendor.index.navigateBack(), 1500);
        }
      } catch (e) {
        common_vendor.index.showToast({ title: "认证失败", icon: "none" });
      } finally {
        loading.value = false;
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "lock",
          size: "56",
          color: "rgba(255,255,255,0.8)"
        }),
        b: form.realName,
        c: common_vendor.o(($event) => form.realName = $event.detail.value, "d4"),
        d: form.idCard,
        e: common_vendor.o(($event) => form.idCard = $event.detail.value, "dc"),
        f: !faceCaptured.value
      }, !faceCaptured.value ? {
        g: common_vendor.p({
          name: "camera",
          size: "64",
          color: "#999"
        })
      } : {
        h: faceImage.value
      }, {
        i: common_vendor.o(startFaceRecognition, "4c"),
        j: faceStatus.value
      }, faceStatus.value ? common_vendor.e({
        k: common_vendor.t(faceStatus.value === "ok" ? "" : ""),
        l: faceStatus.value === "ok"
      }, faceStatus.value === "ok" ? {
        m: common_vendor.p({
          name: "checkmark-circle-fill",
          size: "24",
          color: "#52C41A"
        })
      } : {
        n: common_vendor.p({
          name: "close-circle-fill",
          size: "24",
          color: "#F5222D"
        })
      }, {
        o: common_vendor.n(faceStatus.value === "ok" ? "status-ok" : "status-fail")
      }) : {}, {
        p: common_vendor.t(loading.value ? "认证中..." : "提交认证"),
        q: common_vendor.o(submitAuth, "16"),
        r: !canSubmit.value,
        s: loading.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1387bc4f"]]);
wx.createPage(MiniProgramPage);
