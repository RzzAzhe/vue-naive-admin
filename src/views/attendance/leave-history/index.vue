<template>
  <AppPage>
    <n-card title="请假记录">
      <n-tabs v-model:value="activeTab" type="line">
        <n-tab-pane name="all" tab="全部申请">
          <n-data-table
            :columns="columns"
            :data="allRecords"
            :bordered="false"
            :single-line="false"
            :pagination="pagination"
          />
        </n-tab-pane>

        <n-tab-pane name="pending" tab="待审批">
          <n-data-table
            :columns="columns"
            :data="pendingRecords"
            :bordered="false"
            :single-line="false"
            :pagination="false"
          />
          <n-empty v-if="pendingRecords.length === 0" description="暂无待审批的请假申请" />
        </n-tab-pane>

        <n-tab-pane name="approved" tab="已通过">
          <n-data-table
            :columns="columns"
            :data="approvedRecords"
            :bordered="false"
            :single-line="false"
            :pagination="false"
          />
          <n-empty v-if="approvedRecords.length === 0" description="暂无已通过的请假申请" />
        </n-tab-pane>

        <n-tab-pane name="rejected" tab="已驳回">
          <n-data-table
            :columns="columns"
            :data="rejectedRecords"
            :bordered="false"
            :single-line="false"
            :pagination="false"
          />
          <n-empty v-if="rejectedRecords.length === 0" description="暂无已驳回的请假申请" />
        </n-tab-pane>
      </n-tabs>
    </n-card>
  </AppPage>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { useAttendanceStore } from '@/store'

const attendanceStore = useAttendanceStore()

const activeTab = ref('all')

const leaveTypeMap = {
  annual: '年假',
  sick: '病假',
  personal: '事假',
}

const statusMap = {
  pending: { text: '待审批', color: 'warning' },
  approved: { text: '已通过', color: 'success' },
  rejected: { text: '已驳回', color: 'error' },
}

const columns = [
  {
    title: '请假类型',
    key: 'type',
    width: 100,
    render(row) {
      return leaveTypeMap[row.type] || row.type
    },
  },
  {
    title: '开始日期',
    key: 'startDate',
    width: 120,
  },
  {
    title: '结束日期',
    key: 'endDate',
    width: 120,
  },
  {
    title: '天数',
    key: 'days',
    width: 80,
    render(row) {
      return `${row.days}天`
    },
  },
  {
    title: '请假原因',
    key: 'reason',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    title: '申请时间',
    key: 'createTime',
    width: 180,
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      const status = statusMap[row.status]
      return h(
        'n-tag',
        { type: status.color, size: 'small' },
        { default: () => status.text },
      )
    },
  },
  {
    title: '审批意见',
    key: 'approveReason',
    width: 150,
    ellipsis: {
      tooltip: true,
    },
    render(row) {
      return row.approveReason || '-'
    },
  },
]

const allRecords = computed(() => {
  return attendanceStore.allLeaveRequests.slice().sort((a, b) => b.id - a.id)
})

const pendingRecords = computed(() => {
  return attendanceStore.pendingLeaveRequests.slice().sort((a, b) => b.id - a.id)
})

const approvedRecords = computed(() => {
  return attendanceStore.approvedLeaveRequests.slice().sort((a, b) => b.id - a.id)
})

const rejectedRecords = computed(() => {
  return attendanceStore.rejectedLeaveRequests.slice().sort((a, b) => b.id - a.id)
})

const pagination = {
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
}
</script>
