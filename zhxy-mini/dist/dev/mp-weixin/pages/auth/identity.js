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
  __name: "identity",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const hasPhone = common_vendor.ref(false);
    const hasAuth = common_vendor.ref(false);
    const identityType = common_vendor.ref("student");
    const form = common_vendor.reactive({
      realName: "",
      gender: "",
      idCard: "",
      teacherNo: "",
      educationLevel: "",
      enrollmentYear: "",
      graduationYear: "",
      college: "",
      major: "",
      counselor: "",
      company: "",
      industry: "",
      currentCity: ""
    });
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    const enrollmentYearRange = Array.from({ length: 60 }, (_, i) => String(currentYear - i));
    const graduationYearRange = Array.from({ length: 40 }, (_, i) => String(currentYear - 20 + i));
    const educationLevels = ["本科", "硕士", "博士", "大专", "中专", "其他"];
    const canSubmit = common_vendor.computed(() => {
      if (hasAuth.value)
        return false;
      if (!form.realName || !form.gender || form.idCard.length !== 18)
        return false;
      if (identityType.value === "teacher" && !form.teacherNo)
        return false;
      return true;
    });
    const resultVisible = common_vendor.ref(false);
    const resultStatus = common_vendor.ref("");
    const resultMessage = common_vendor.ref("");
    const resultExtra = common_vendor.ref("");
    const needManualSelect = common_vendor.ref(false);
    const candidates = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      await userStore.loginIfNeeded();
      if (userStore.token) {
        await userStore.fetchUserInfo();
        const info = userStore.userInfo;
        if (info) {
          hasPhone.value = !!info.phone;
          hasAuth.value = info.identityAuthStatus === 1;
          if (hasAuth.value) {
            if (info.realName)
              form.realName = info.realName;
            if (info.gender)
              form.gender = info.gender;
            if (info.idCard)
              form.idCard = info.idCard;
            if (info.teacherNo)
              form.teacherNo = info.teacherNo;
            if (info.college)
              form.college = info.college;
            if (info.major)
              form.major = info.major;
            if (info.company)
              form.company = info.company;
            if (info.industry)
              form.industry = info.industry;
            if (info.currentCity)
              form.currentCity = info.currentCity;
          }
        }
      }
    });
    async function submitIdentityAuth() {
      if (!canSubmit.value)
        return;
      loading.value = true;
      try {
        const identityData = {
          identityType: identityType.value,
          realName: form.realName.trim(),
          gender: form.gender,
          idCard: form.idCard.trim().toUpperCase(),
          educationLevel: form.educationLevel,
          college: form.college.trim(),
          company: form.company.trim(),
          industry: form.industry.trim(),
          currentCity: form.currentCity.trim()
        };
        if (identityType.value === "student") {
          identityData.enrollmentYear = form.enrollmentYear;
          identityData.graduationYear = form.graduationYear;
          identityData.major = form.major.trim();
          identityData.counselor = form.counselor.trim();
        } else {
          identityData.teacherNo = form.teacherNo.trim();
        }
        const res = await api_request.post("/wx/auth/identity", {
          identityData: JSON.stringify(identityData)
        });
        if (res.status === "success") {
          resultStatus.value = "success";
          resultMessage.value = res.message || "认证通过，已为您颁发电子校友卡";
          resultExtra.value = res.cardNo ? "校友卡号：" + res.cardNo : "";
          hasAuth.value = true;
          await userStore.fetchUserInfo();
        } else if (res.status === "multi_match") {
          resultStatus.value = "multi";
          resultMessage.value = "找到多条档案记录，请选择";
          needManualSelect.value = true;
          candidates.value = res.candidates || [];
        } else {
          resultStatus.value = "fail";
          resultMessage.value = res.message || "认证失败，请检查所填信息";
        }
        resultVisible.value = true;
      } catch (e) {
        common_vendor.index.showToast({ title: e.message || "认证失败，请重试", icon: "none" });
      } finally {
        loading.value = false;
      }
    }
    async function selectArchive(candidate) {
      try {
        await api_request.post("/wx/auth/manual-select", {
          archiveId: candidate.id,
          type: identityType.value
        });
        resultStatus.value = "success";
        resultMessage.value = "认证通过，已为您颁发电子校友卡";
        needManualSelect.value = false;
        hasAuth.value = true;
        await userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "操作失败", icon: "none" });
      }
    }
    function goToCard() {
      resultVisible.value = false;
      common_vendor.index.navigateTo({ url: "/pages/alumni-card/index" });
    }
    function goToRegister() {
      common_vendor.index.navigateTo({ url: "/pages/auth/register" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "credit-card",
          size: "48",
          color: "rgba(255,255,255,0.8)"
        }),
        b: !hasPhone.value
      }, !hasPhone.value ? {
        c: common_vendor.p({
          name: "info-circle-fill",
          size: "36",
          color: "#FAAD14"
        }),
        d: common_vendor.o(goToRegister, "97")
      } : common_vendor.e({
        e: common_vendor.p({
          name: "info-circle",
          size: "32",
          color: "#1677FF"
        }),
        f: common_vendor.p({
          name: "star",
          size: "48",
          color: "#1677FF"
        }),
        g: identityType.value === "student" ? 1 : "",
        h: common_vendor.o(($event) => identityType.value = "student", "1b"),
        i: common_vendor.p({
          name: "account-fill",
          size: "48",
          color: "#52C41A"
        }),
        j: identityType.value === "teacher" ? 1 : "",
        k: common_vendor.o(($event) => identityType.value = "teacher", "2e"),
        l: form.realName,
        m: common_vendor.o(($event) => form.realName = $event.detail.value, "8a"),
        n: common_vendor.p({
          name: "man",
          size: "32",
          color: form.gender === "男" ? "#fff" : "#999"
        }),
        o: form.gender === "男" ? 1 : "",
        p: common_vendor.o(($event) => form.gender = "男", "5a"),
        q: common_vendor.p({
          name: "woman",
          size: "32",
          color: form.gender === "女" ? "#fff" : "#999"
        }),
        r: form.gender === "女" ? 1 : "",
        s: common_vendor.o(($event) => form.gender = "女", "a6"),
        t: form.idCard,
        v: common_vendor.o(($event) => form.idCard = $event.detail.value, "0d"),
        w: identityType.value === "student"
      }, identityType.value === "student" ? {
        x: common_vendor.t(form.educationLevel || "请选择学历"),
        y: educationLevels,
        z: common_vendor.o((e) => form.educationLevel = educationLevels[e.detail.value], "8c"),
        A: common_vendor.t(form.enrollmentYear || "请选择"),
        B: common_vendor.unref(enrollmentYearRange),
        C: common_vendor.o((e) => form.enrollmentYear = common_vendor.unref(enrollmentYearRange)[e.detail.value], "e0"),
        D: common_vendor.t(form.graduationYear || "请选择"),
        E: common_vendor.unref(graduationYearRange),
        F: common_vendor.o((e) => form.graduationYear = common_vendor.unref(graduationYearRange)[e.detail.value], "12"),
        G: form.college,
        H: common_vendor.o(($event) => form.college = $event.detail.value, "cc"),
        I: form.major,
        J: common_vendor.o(($event) => form.major = $event.detail.value, "76"),
        K: form.counselor,
        L: common_vendor.o(($event) => form.counselor = $event.detail.value, "9a")
      } : {}, {
        M: identityType.value === "teacher"
      }, identityType.value === "teacher" ? {
        N: form.teacherNo,
        O: common_vendor.o(($event) => form.teacherNo = $event.detail.value, "a6"),
        P: form.college,
        Q: common_vendor.o(($event) => form.college = $event.detail.value, "f2")
      } : {}, {
        R: form.company,
        S: common_vendor.o(($event) => form.company = $event.detail.value, "71"),
        T: form.industry,
        U: common_vendor.o(($event) => form.industry = $event.detail.value, "55"),
        V: form.currentCity,
        W: common_vendor.o(($event) => form.currentCity = $event.detail.value, "08"),
        X: common_vendor.t(loading.value ? "认证中..." : hasAuth.value ? "已认证" : "提交认证，领取校友卡"),
        Y: common_vendor.o(submitIdentityAuth, "68"),
        Z: loading.value,
        aa: !canSubmit.value
      }), {
        ab: resultVisible.value
      }, resultVisible.value ? common_vendor.e({
        ac: resultStatus.value === "success"
      }, resultStatus.value === "success" ? {
        ad: common_vendor.p({
          name: "checkmark-circle-fill",
          size: "80",
          color: "#52C41A"
        })
      } : resultStatus.value === "fail" ? {
        af: common_vendor.p({
          name: "close-circle-fill",
          size: "80",
          color: "#F5222D"
        })
      } : {
        ag: common_vendor.p({
          name: "clock",
          size: "80",
          color: "#FAAD14"
        })
      }, {
        ae: resultStatus.value === "fail",
        ah: common_vendor.t(resultMessage.value),
        ai: resultExtra.value
      }, resultExtra.value ? {
        aj: common_vendor.t(resultExtra.value)
      } : {}, {
        ak: needManualSelect.value
      }, needManualSelect.value ? {
        al: common_vendor.f(candidates.value, (c, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(c.realName || "--"),
            b: common_vendor.t(c.college || c.department),
            c: common_vendor.t(c.major || c.positionTitle),
            d: common_vendor.t(c.graduationYear || ""),
            e: c.className
          }, c.className ? {
            f: common_vendor.t(c.className)
          } : {}, {
            g: c.id,
            h: common_vendor.o(($event) => selectArchive(c), c.id)
          });
        })
      } : {}, {
        am: resultStatus.value === "success"
      }, resultStatus.value === "success" ? {
        an: common_vendor.o(goToCard, "1e")
      } : {
        ao: common_vendor.o(($event) => resultVisible.value = false, "d2")
      }, {
        ap: common_vendor.o(() => {
        }, "c5"),
        aq: common_vendor.o(($event) => resultVisible.value = false, "84")
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cac3b9a"]]);
wx.createPage(MiniProgramPage);
