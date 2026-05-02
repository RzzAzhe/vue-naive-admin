<template>
  <AppPage>
    <n-card title="今日打卡" class="mb-12">
      <div class="flex flex-col items-center justify-center py-8">
        <div class="mb-4 text-48 text-primary font-bold">
          {{ currentTime }}
        </div>
        <div class="mb-8 text-18 opacity-70">
          {{ currentDate }}
        </div>

        <div class="flex gap-6">
          <n-button
            type="primary"
            size="large"
            :disabled="!canCheckIn"
            class="w-32"
            @click="handleCheckIn"
          >
            签到
          </n-button>
          <n-button
            type="info"
            size="large"
            :disabled="!canCheckOut"
            class="w-32"
            @click="handleCheckOut"
          >
            签退
          </n-button>
        </div>

        <div class="mt-8 text-center">
          <div v-if="todayRecord" class="grid grid-cols-2 gap-4">
            <n-statistic label="签到时间">
              <template #default>
                <span :class="getCheckInStatusClass(todayRecord.checkInStatus)">
                  {{ todayRecord.checkInTime || '--:--' }}
                </span>
              </template>
            </n-statistic>
            <n-statistic label="签退时间">
              <template #default>
                <span :class="getCheckOutStatusClass(todayRecord.checkOutStatus)">
                  {{ todayRecord.checkOutTime || '--:--' }}
                </span>
              </template>
            </n-statistic>
          </div>
          <div v-else class="text-16 opacity-60">
            今日尚未打卡
          </div>
        </div>
      </div>
    </n-card>

    <n-card title="打卡规则说明" class="mb-12">
      <n-alert type="info" :bordered="false">
        <template #icon>
          <n-icon :component="Info" />
        </template>
        <ul class="list-disc pl-6">
          <li class="mb-2">
            <span class="font-semibold">签到时间：</span>
            早上 9:00 之前为<span class="text-green-600 font-semibold">准时</span>，
            9:00 之后为<span class="text-red-600 font-semibold">迟到</span>
          </li>
          <li>
            <span class="font-semibold">签退时间：</span>
            下午 6:00 之后为<span class="text-green-600 font-semibold">正常</span>，
            6:00 之前为<span class="text-orange-600 font-semibold">早退</span>
          </li>
        </ul>
      </n-alert>
    </n-card>

    <n-card title="本月打卡记录">
      <n-data-table
        :columns="columns"
        :data="monthlyRecords"
        :bordered="false"
        :single-line="false"
      />
    </n-card>
  </AppPage>
</template>

<script setup>
import { Info } from '@vicons/feather'
import dayjs from 'dayjs'
import { useMessage } from 'naive-ui'
import { computed, h, onMounted, onUnmounted, ref } from 'vue'
import { useAttendanceStore } from '@/store'

const message = useMessage()
const attendanceStore = useAttendanceStore()

const currentTime = ref(dayjs().format('HH:mm:ss'))
const currentDate = ref(dayjs().format('YYYY年MM月DD日 dddd'))

let timer = null

function updateTime() {
  currentTime.value = dayjs().format('HH:mm:ss')
  currentDate.value = dayjs().format('YYYY年MM月DD日 dddd')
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

const todayRecord = computed(() => attendanceStore.todayCheckIn)

const canCheckIn = computed(() => {
  return !todayRecord.value || !todayRecord.value.checkInTime
})

const canCheckOut = computed(() => {
  return todayRecord.value && todayRecord.value.checkInTime && !todayRecord.value.checkOutTime
})

const columns = [
  {
    title: '日期',
    key: 'date',
    width: 120,
  },
  {
    title: '签到时间',
    key: 'checkInTime',
    width: 120,
    render(row) {
      return row.checkInTime
        ? h('span', {
            class: getCheckInStatusClass(row.checkInStatus),
          }, row.checkInTime)
        : '--:--'
    },
  },
  {
    title: '签到状态',
    key: 'checkInStatus',
    width: 100,
    render(row) {
      const statusMap = {
        on_time: { text: '准时', class: 'text-green-600' },
        late: { text: '迟到', class: 'text-red-600' },
      }
      const status = statusMap[row.checkInStatus]
      return status ? h('span', { class: status.class }, status.text) : '-'
    },
  },
  {
    title: '签退时间',
    key: 'checkOutTime',
    width: 120,
    render(row) {
      return row.checkOutTime
        ? h('span', {
            class: getCheckOutStatusClass(row.checkOutStatus),
          }, row.checkOutTime)
        : '--:--'
    },
  },
  {
    title: '签退状态',
    key: 'checkOutStatus',
    width: 100,
    render(row) {
      if (!row.checkOutTime)
        return '-'
      const statusMap = {
        on_time: { text: '正常', class: 'text-green-600' },
        early_leave: { text: '早退', class: 'text-orange-600' },
      }
      const status = statusMap[row.checkOutStatus]
      return status ? h('span', { class: status.class }, status.text) : '-'
    },
  },
]

const monthlyRecords = computed(() => {
  const now = dayjs()
  const year = now.year()
  const month = now.month() + 1
  return attendanceStore.getCheckInRecordsByMonth(year, month)
})

function getCheckInStatusClass(status) {
  if (status === 'on_time')
    return 'text-green-600'
  if (status === 'late')
    return 'text-red-600'
  return ''
}

function getCheckOutStatusClass(status) {
  if (status === 'on_time')
    return 'text-green-600'
  if (status === 'early_leave')
    return 'text-orange-600'
  return ''
}

function handleCheckIn() {
  const result = attendanceStore.punchIn()
  if (result.success) {
    message.success(result.message)
  }
  else {
    message.warning(result.message)
  }
}

function handleCheckOut() {
  const result = attendanceStore.punchOut()
  if (result.success) {
    message.success(result.message)
  }
  else {
    message.warning(result.message)
  }
}
</script>
