/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/13 20:54:36
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

export const defaultLayout = 'normal'

export const defaultPrimaryColor = '#316C72'

// 控制 LayoutSetting 组件是否可见
export const layoutSettingVisible = true

export const naiveThemeOverrides = {
  common: {
    primaryColor: '#316C72FF',
    primaryColorHover: '#316C72E3',
    primaryColorPressed: '#2B4C59FF',
    primaryColorSuppl: '#316C72E3',
  },
}

export const basePermissions = [
  {
    code: 'Attendance',
    name: '考勤管理',
    type: 'MENU',
    icon: 'i-fe:calendar',
    order: 1,
    enable: true,
    show: true,
    children: [
      {
        code: 'CheckIn',
        name: '打卡管理',
        type: 'MENU',
        path: '/attendance/check-in',
        icon: 'i-fe:check-circle',
        order: 1,
        enable: true,
        show: true,
      },
      {
        code: 'LeaveBalance',
        name: '假期查询',
        type: 'MENU',
        path: '/attendance/leave-balance',
        icon: 'i-fe:calendar-check',
        order: 2,
        enable: true,
        show: true,
      },
      {
        code: 'LeaveRequest',
        name: '请假申请',
        type: 'MENU',
        path: '/attendance/leave-request',
        icon: 'i-fe:edit',
        order: 3,
        enable: true,
        show: true,
      },
      {
        code: 'LeaveHistory',
        name: '请假记录',
        type: 'MENU',
        path: '/attendance/leave-history',
        icon: 'i-fe:file-text',
        order: 4,
        enable: true,
        show: true,
      },
      {
        code: 'LeaveApproval',
        name: '请假审批',
        type: 'MENU',
        path: '/attendance/leave-approval',
        icon: 'i-fe:check-square',
        order: 5,
        enable: true,
        show: true,
      },
    ],
  },
]
