import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
  },
  {
    path: '/',
    component: () => import('@/components/layout/MainLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '数据大屏' },
      },
      {
        path: 'alumni',
        name: 'Alumni',
        redirect: '/alumni/database',
        children: [
          {
            path: 'database',
            name: 'AlumniDatabase',
            component: () => import('@/views/alumni/database.vue'),
            meta: { title: '校友数据库' },
          },
          {
            path: 'student-archive',
            name: 'StudentArchive',
            component: () => import('@/views/alumni/student-archive.vue'),
            meta: { title: '学生档案' },
          },
          {
            path: 'teacher-archive',
            name: 'TeacherArchive',
            component: () => import('@/views/alumni/teacher-archive.vue'),
            meta: { title: '教职工档案' },
          },
          {
            path: 'tags',
            name: 'AlumniTags',
            component: () => import('@/views/alumni/tags.vue'),
            meta: { title: '标签管理' },
          },
          {
            path: 'famous',
            name: 'AlumniFamous',
            component: () => import('@/views/alumni/famous.vue'),
            meta: { title: '知名校友' },
          },
          {
            path: 'cards',
            name: 'AlumniCards',
            component: () => import('@/views/alumni/cards.vue'),
            meta: { title: '校友卡管理' },
          },
          {
            path: 'history-dept',
            name: 'HistoryDept',
            component: () => import('@/views/alumni/history-dept.vue'),
            meta: { title: '院系历史沿革' },
          },
          {
            path: 'registered-users',
            name: 'RegisteredUsers',
            component: () => import('@/views/alumni/registered-users.vue'),
            meta: { title: '注册用户管理' },
          },
        ],
      },
      {
        path: 'audit',
        name: 'Audit',
        redirect: '/audit/index',
        children: [
          {
            path: 'index',
            name: 'AuditIndex',
            component: () => import('@/views/audit/index.vue'),
            meta: { title: '审批中心' },
          },
          {
            path: 'visit',
            name: 'AuditVisit',
            component: () => import('@/views/audit/visit.vue'),
            meta: { title: '返校预约' },
          },
          {
            path: 'feedback',
            name: 'AuditFeedback',
            component: () => import('@/views/audit/feedback.vue'),
            meta: { title: '意见反馈' },
          },
        ],
      },
      {
        path: 'content',
        name: 'Content',
        component: () => import('@/views/content/index.vue'),
        meta: { title: '内容管理' },
      },
      {
        path: 'social',
        name: 'Social',
        redirect: '/social/index',
        children: [
          {
            path: 'index',
            name: 'SocialIndex',
            component: () => import('@/views/social/index.vue'),
            meta: { title: '社交审核' },
          },
          {
            path: 'org-manage',
            name: 'OrgManage',
            component: () => import('@/views/social/org-manage.vue'),
            meta: { title: '组织管理' },
          },
          {
            path: 'class-manage',
            name: 'ClassManage',
            component: () => import('@/views/social/class-manage.vue'),
            meta: { title: '班级管理' },
          },
        ],
      },
      {
        path: 'activity',
        name: 'Activity',
        component: () => import('@/views/activity/index.vue'),
        meta: { title: '活动管理' },
      },
      {
        path: 'donation',
        name: 'Donation',
        component: () => import('@/views/donate/index.vue'),
        meta: { title: '捐赠管理' },
      },
      {
        path: 'config',
        name: 'Config',
        redirect: '/config/index',
        children: [
          {
            path: 'index',
            name: 'ConfigIndex',
            component: () => import('@/views/config/index.vue'),
            meta: { title: '基础配置' },
          },
          {
            path: 'message',
            name: 'Message',
            component: () => import('@/views/config/message.vue'),
            meta: { title: '消息管理' },
          },
          {
            path: 'coupon',
            name: 'Coupon',
            component: () => import('@/views/config/coupon.vue'),
            meta: { title: '优惠券管理' },
          },
          {
            path: 'lottery',
            name: 'Lottery',
            component: () => import('@/views/config/lottery.vue'),
            meta: { title: '抽奖管理' },
          },
          {
            path: 'album',
            name: 'Album',
            component: () => import('@/views/config/album.vue'),
            meta: { title: '相册管理' },
          },
        ],
      },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta?.requiresAuth && (!token || isTokenExpired(token))) {
    if (token) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    next('/login');
  } else if (to.path === '/login' && token && !isTokenExpired(token)) {
    next('/dashboard');
  } else {
    next();
  }
});

export default router;
