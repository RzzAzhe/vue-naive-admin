export const basicRoutes = [
  {
    name: 'Login',
    path: '/login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录页',
      layout: 'empty',
    },
  },

  {
    name: 'Home',
    path: '/',
    component: () => import('@/views/home/index.vue'),
    meta: {
      title: '首页',
    },
  },

  {
    name: 'CheckIn',
    path: '/attendance/check-in',
    component: () => import('@/views/attendance/check-in/index.vue'),
    meta: {
      title: '打卡管理',
    },
  },

  {
    name: 'LeaveBalance',
    path: '/attendance/leave-balance',
    component: () => import('@/views/attendance/leave-balance/index.vue'),
    meta: {
      title: '假期查询',
    },
  },

  {
    name: 'LeaveRequest',
    path: '/attendance/leave-request',
    component: () => import('@/views/attendance/leave-request/index.vue'),
    meta: {
      title: '请假申请',
    },
  },

  {
    name: 'LeaveHistory',
    path: '/attendance/leave-history',
    component: () => import('@/views/attendance/leave-history/index.vue'),
    meta: {
      title: '请假记录',
    },
  },

  {
    name: 'LeaveApproval',
    path: '/attendance/leave-approval',
    component: () => import('@/views/attendance/leave-approval/index.vue'),
    meta: {
      title: '请假审批',
    },
  },

  {
    name: '404',
    path: '/404',
    component: () => import('@/views/error-page/404.vue'),
    meta: {
      title: '页面飞走了',
      layout: 'empty',
    },
  },

  {
    name: '403',
    path: '/403',
    component: () => import('@/views/error-page/403.vue'),
    meta: {
      title: '没有权限',
      layout: 'empty',
    },
  },
]
