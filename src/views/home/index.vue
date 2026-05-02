<template>
  <AppPage show-footer>
    <div class="flex">
      <n-card class="min-w-200 w-30%">
        <div class="flex items-center">
          <n-avatar round :size="60" :src="userStore.avatar" class="flex-shrink-0" />
          <div class="ml-20 flex-col">
            <span class="text-20 opacity-80">
              您好，{{ userStore.nickName ?? userStore.username }}
            </span>
            <span class="mt-4 opacity-50">当前角色：{{ userStore.currentRole?.name }}</span>
          </div>
        </div>

        <p class="mt-28 text-14 opacity-60">
          欢迎使用考勤管理系统，请遵守公司考勤制度，准时上下班。
        </p>
        <p class="mt-12 text-right text-12 opacity-40">
          —— 考勤管理系统
        </p>
      </n-card>
      <n-card class="ml-12 w-70%" title="✨ 今日考勤状态">
        <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
          <n-statistic label="今日日期">
            <template #default>
              <span class="text-primary">{{ currentDate }}</span>
            </template>
          </n-statistic>
          <n-statistic label="当前时间">
            <template #default>
              <span class="text-primary">{{ currentTime }}</span>
            </template>
          </n-statistic>
          <n-statistic label="签到状态">
            <template #default>
              <span :class="checkInStatusClass">
                {{ checkInStatusText }}
              </span>
            </template>
          </n-statistic>
          <n-statistic label="签退状态">
            <template #default>
              <span :class="checkOutStatusClass">
                {{ checkOutStatusText }}
              </span>
            </template>
          </n-statistic>
        </div>
      </n-card>
    </div>
    <div class="mt-12 flex">
      <n-card class="w-50%" title="💼 假期余额" segmented>
        <template #header-extra>
          <router-link to="/attendance/leave-balance" class="text-highlight text-14 text-primary hover:underline hover:opacity-80">
            查看详情
          </router-link>
        </template>

        <div class="grid grid-cols-3 gap-4">
          <n-statistic-card title="年假" :value="leaveBalance.annual" suffix="天">
            <template #prefix>
              <n-icon :component="Calendar" class="text-primary" />
            </template>
          </n-statistic-card>
          <n-statistic-card title="病假" :value="leaveBalance.sick" suffix="天">
            <template #prefix>
              <n-icon :component="Heart" class="text-red-500" />
            </template>
          </n-statistic-card>
          <n-statistic-card title="事假" :value="leaveBalance.personal" suffix="天">
            <template #prefix>
              <n-icon :component="Briefcase" class="text-blue-500" />
            </template>
          </n-statistic-card>
        </div>

        <n-divider class="mb-0! mt-12!">
          <p class="text-14 opacity-60">
            假期会随着请假审批通过后自动扣除
          </p>
        </n-divider>
      </n-card>

      <n-card class="ml-12 w-50%" title="📋 待办事项" segmented>
        <template #header-extra>
          <span class="text-highlight opacity-90">需要您处理的事项</span>
        </template>

        <n-list bordered>
          <n-list-item>
            <n-thing>
              <template #header>
                <n-text>今日打卡</n-text>
                <n-tag :type="todayCheckIn ? 'success' : 'warning'" size="small" class="ml-2">
                  {{ todayCheckIn ? '已完成' : '待完成' }}
                </n-tag>
              </template>
              <template #description>
                <n-text depth="3">
                  请在早上9:00前完成签到，下午6:00后完成签退
                </n-text>
              </template>
              <template #action>
                <router-link to="/attendance/check-in">
                  <n-button text type="primary" size="small">
                    去打卡
                  </n-button>
                </router-link>
              </template>
            </n-thing>
          </n-list-item>

          <n-list-item>
            <n-thing>
              <template #header>
                <n-text>请假审批</n-text>
                <n-tag :type="pendingLeaveCount > 0 ? 'error' : 'success'" size="small" class="ml-2">
                  {{ pendingLeaveCount > 0 ? `${pendingLeaveCount} 条待审批` : '暂无待审批' }}
                </n-tag>
              </template>
              <template #description>
                <n-text depth="3">
                  {{ pendingLeaveCount > 0 ? '有员工请假申请等待您的审批' : '所有请假申请已处理完毕' }}
                </n-text>
              </template>
              <template v-if="pendingLeaveCount > 0" #action>
                <router-link to="/attendance/leave-approval">
                  <n-button text type="primary" size="small">
                    去审批
                  </n-button>
                </router-link>
              </template>
            </n-thing>
          </n-list-item>

          <n-list-item>
            <n-thing>
              <template #header>
                <n-text>我的请假</n-text>
                <n-tag :type="myPendingLeaveCount > 0 ? 'warning' : 'info'" size="small" class="ml-2">
                  {{ myPendingLeaveCount > 0 ? `${myPendingLeaveCount} 条审批中` : '正常' }}
                </n-tag>
              </template>
              <template #description>
                <n-text depth="3">
                  {{ myPendingLeaveCount > 0 ? '您有请假申请正在等待审批' : '您暂无待审批的请假申请' }}
                </n-text>
              </template>
              <template #action>
                <router-link to="/attendance/leave-history">
                  <n-button text type="primary" size="small">
                    查看记录
                  </n-button>
                </router-link>
              </template>
            </n-thing>
          </n-list-item>
        </n-list>
      </n-card>
    </div>

    <n-card class="mt-12" title="⚡️ 快捷入口" segmented>
      <div class="grid grid-cols-2 gap-4 md:grid-cols-5">
        <router-link to="/attendance/check-in">
          <n-button type="primary" ghost block size="large" class="h-20">
            <n-icon :component="CheckCircle" class="text-24" />
            <span class="ml-2">打卡管理</span>
          </n-button>
        </router-link>

        <router-link to="/attendance/leave-balance">
          <n-button type="info" ghost block size="large" class="h-20">
            <n-icon :component="CalendarCheck" class="text-24" />
            <span class="ml-2">假期查询</span>
          </n-button>
        </router-link>

        <router-link to="/attendance/leave-request">
          <n-button type="success" ghost block size="large" class="h-20">
            <n-icon :component="Edit" class="text-24" />
            <span class="ml-2">请假申请</span>
          </n-button>
        </router-link>

        <router-link to="/attendance/leave-history">
          <n-button type="warning" ghost block size="large" class="h-20">
            <n-icon :component="FileText" class="text-24" />
            <span class="ml-2">请假记录</span>
          </n-button>
        </router-link>

        <router-link to="/attendance/leave-approval">
          <n-button type="error" ghost block size="large" class="h-20">
            <n-icon :component="CheckSquare" class="text-24" />
            <span class="ml-2">请假审批</span>
          </n-button>
        </router-link>
      </div>
    </n-card>
  </AppPage>
</template>

<script setup>
import {
  Briefcase,
  Calendar,
  CalendarCheck,
  CheckCircle,
  CheckSquare,
  Edit,
  FileText,
  Heart,
} from '@vicons/feather'
import dayjs from 'dayjs'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useAttendanceStore, useUserStore } from '@/store'

const userStore = useUserStore()
const attendanceStore = useAttendanceStore()

const currentTime = ref(dayjs().format('HH:mm:ss'))
const currentDate = ref(dayjs().format('YYYY年MM月DD日'))

let timer = null

function updateTime() {
  currentTime.value = dayjs().format('HH:mm:ss')
  currentDate.value = dayjs().format('YYYY年MM月DD日')
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

const leaveBalance = computed(() => attendanceStore.leaveBalance)
const todayRecord = computed(() => attendanceStore.todayCheckIn)
const pendingLeaveCount = computed(() => attendanceStore.pendingLeaveRequests.length)
const myPendingLeaveCount = computed(() => {
  return attendanceStore.pendingLeaveRequests.length
})

const todayCheckIn = computed(() => {
  return todayRecord.value && todayRecord.value.checkInTime
})

const checkInStatusClass = computed(() => {
  if (!todayRecord.value || !todayRecord.value.checkInTime) {
    return 'text-orange-500'
  }
  if (todayRecord.value.checkInStatus === 'on_time') {
    return 'text-green-500'
  }
  return 'text-red-500'
})

const checkInStatusText = computed(() => {
  if (!todayRecord.value || !todayRecord.value.checkInTime) {
    return '未签到'
  }
  if (todayRecord.value.checkInStatus === 'on_time') {
    return '准时'
  }
  return '迟到'
})

const checkOutStatusClass = computed(() => {
  if (!todayRecord.value || !todayRecord.value.checkOutTime) {
    return 'text-gray-400'
  }
  if (todayRecord.value.checkOutStatus === 'on_time') {
    return 'text-green-500'
  }
  return 'text-orange-500'
})

const checkOutStatusText = computed(() => {
  if (!todayRecord.value || !todayRecord.value.checkOutTime) {
    return '未签退'
  }
  if (todayRecord.value.checkOutStatus === 'on_time') {
    return '正常'
  }
  return '早退'
})
</script>
