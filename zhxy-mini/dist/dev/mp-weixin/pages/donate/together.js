"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "together",
  setup(__props) {
    const teams = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const showCreate = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    const form = common_vendor.ref({ teamName: "", targetAmount: "" });
    function teamPct(team) {
      if (!team.targetAmount || team.targetAmount === 0)
        return 0;
      return Math.min(100, Math.round((team.raisedAmount || 0) / team.targetAmount * 100));
    }
    async function loadTeams() {
      var _a;
      loading.value = true;
      try {
        const pages = getCurrentPages();
        const id = (_a = pages[pages.length - 1].options) == null ? void 0 : _a.projectId;
        if (!id) {
          loading.value = false;
          return;
        }
        const res = await api_request.get("/donate/wx/togethers", { projectId: id });
        teams.value = res.records || [];
      } catch (e) {
        console.error("Failed to load teams:", e);
      }
      loading.value = false;
    }
    async function createTeam() {
      var _a;
      if (!form.value.teamName || !form.value.teamName.trim()) {
        return common_vendor.index.showToast({ title: "请输入团队名称", icon: "none" });
      }
      if (!form.value.targetAmount || parseFloat(form.value.targetAmount) <= 0) {
        return common_vendor.index.showToast({ title: "请输入有效的目标金额", icon: "none" });
      }
      submitting.value = true;
      try {
        const pages = getCurrentPages();
        const projectId = (_a = pages[pages.length - 1].options) == null ? void 0 : _a.projectId;
        await api_request.post("/donate/wx/together", { projectId, teamName: form.value.teamName, targetAmount: form.value.targetAmount });
        common_vendor.index.showToast({ title: "创建成功", icon: "success" });
        showCreate.value = false;
        form.value.teamName = "";
        form.value.targetAmount = "";
        loadTeams();
      } catch (e) {
        common_vendor.index.showToast({ title: "创建失败，请重试", icon: "none" });
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadTeams);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(teams.value, (team, k0, i0) => {
          return {
            a: common_vendor.t(team.teamName),
            b: common_vendor.t(team.memberCount || 0),
            c: teamPct(team) + "%",
            d: common_vendor.t(teamPct(team)),
            e: common_vendor.t(team.raisedAmount || 0),
            f: common_vendor.t(team.targetAmount || 0),
            g: team.id
          };
        }),
        b: teams.value.length === 0 && !loading.value
      }, teams.value.length === 0 && !loading.value ? {} : {}, {
        c: common_vendor.o(($event) => showCreate.value = true, "6a"),
        d: showCreate.value
      }, showCreate.value ? {
        e: form.value.teamName,
        f: common_vendor.o(($event) => form.value.teamName = $event.detail.value, "bb"),
        g: form.value.targetAmount,
        h: common_vendor.o(($event) => form.value.targetAmount = $event.detail.value, "7b"),
        i: common_vendor.o(createTeam, "90"),
        j: submitting.value,
        k: common_vendor.o(() => {
        }, "ee"),
        l: common_vendor.o(($event) => showCreate.value = false, "ec")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0417ce0b"]]);
wx.createPage(MiniProgramPage);
